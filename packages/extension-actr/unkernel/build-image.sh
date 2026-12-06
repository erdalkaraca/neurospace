#!/usr/bin/env bash
# Build dist/actr.erofs from the unkernel Debian disk.
# This host cannot register qemu-user with binfmt, so arm64 packages run under proot.
set -euo pipefail
cd "$(dirname "$0")"

for cmd in curl sudo python3 tar; do
  command -v "$cmd" >/dev/null || { echo "missing $cmd" >&2; exit 1; }
done
qemu=/usr/bin/qemu-aarch64-static
[[ -x "$qemu" ]] || qemu=/usr/bin/qemu-aarch64
[[ -x "$qemu" ]] || { echo "missing /usr/bin/qemu-aarch64-static" >&2; exit 1; }

repo="$(cd ../../.. && pwd)"
ver="$(node -p "require('${repo}/node_modules/unkernel/package.json').version")"
build="$(pwd)/.build"
root="$build/root"
proot="$build/proot"
mkdir -p "$build" dist

if [[ ! -x "$proot" ]]; then
  curl -fsSL -o "$proot" https://github.com/proot-me/proot/releases/download/v5.5.0/proot
  chmod +x "$proot"
fi

fsck="$(command -v fsck.erofs || true)"
mkfs="$(command -v mkfs.erofs || true)"
if [[ ! -x "$fsck" || ! -x "$mkfs" ]] || ! "$fsck" -V 2>&1 | grep -q zstd; then
  if [[ ! -x "$build/erofs-utils/fsck/fsck.erofs" ]]; then
    rm -rf "$build/erofs-utils"
    git clone --depth 1 https://github.com/erofs/erofs-utils.git "$build/erofs-utils"
    (cd "$build/erofs-utils" && ./autogen.sh && ./configure --enable-multithreading && make -j"$(nproc)")
  fi
  fsck="$build/erofs-utils/fsck/fsck.erofs"
  mkfs="$build/erofs-utils/mkfs/mkfs.erofs"
fi

if [[ ! -f "$build/debian.erofs" ]]; then
  curl -fL --retry 3 -o "$build/debian.erofs" \
    "https://github.com/pithings/unkernel/releases/download/v${ver}/debian.erofs"
fi

sudo rm -rf "$root"
sudo "$fsck" --extract="$root" --preserve "$build/debian.erofs"

guest() {
  sudo -E PROOT_NO_SECCOMP=1 "$proot" -q "$qemu" -S "$root" "$@"
}

if ! guest /usr/bin/sbcl --version >/dev/null 2>&1; then
  guest /usr/bin/env DEBIAN_FRONTEND=noninteractive /usr/bin/apt-get update
  guest /usr/bin/env DEBIAN_FRONTEND=noninteractive /usr/bin/apt-get install -y --no-install-recommends sbcl
fi

# The CMU site often does not answer. The mirror is the ACT-R tree ACT-R 7 loads from.
if ! curl -4 -fL --connect-timeout 15 --retry 2 -o "$build/actr7.container.zip" \
  http://act-r.psy.cmu.edu/actr7.x/actr7.container.zip; then
  curl -fL --retry 3 -o "$build/ACT-R.tar.gz" \
    https://github.com/asmaloney/ACT-R/archive/refs/heads/main.tar.gz
  sudo mkdir -p "$root/opt/actr/actr7.x"
  sudo tar -xzf "$build/ACT-R.tar.gz" -C "$root/opt/actr/actr7.x" --strip-components=1
else
  sudo mkdir -p "$root/opt/actr"
  sudo unzip -q -o "$build/actr7.container.zip" -d "$root/opt/actr"
fi

curl -fL --retry 3 -o "$build/quicklisp.lisp" https://beta.quicklisp.org/quicklisp.lisp
sudo mkdir -p "$root/opt/actr/cache"
sudo cp "$build/quicklisp.lisp" "$root/opt/actr/quicklisp.lisp"
guest /usr/bin/env HOME=/root /usr/bin/sbcl --noinform --disable-debugger \
  --load /opt/actr/quicklisp.lisp \
  --eval '(quicklisp-quickstart:install :path "/opt/quicklisp/")' \
  --eval '(sb-ext:quit)'
sudo rm -f "$root/opt/actr/quicklisp.lisp"

# SBCL 2.5 drops nicknames that defpackage does not repeat, which removes CL-USER.
sudo python3 - "$root/opt/actr/actr7.x/load-act-r.lisp" <<'PY'
import pathlib, sys
path = pathlib.Path(sys.argv[1])
text = path.read_text()
old = '''#+(and :sbcl (not :win32))
  (eval `(defpackage ,(package-name *package*) (:shadow "RESET" )))
#+(and :sbcl :win32) 
  (eval `(defpackage ,(package-name *package*) (:shadow "RESET" "DIRECTORY")))
'''
new = '''#+(and :sbcl (not :win32))
  (eval `(defpackage ,(package-name *package*) (:shadow "RESET")
                     (:nicknames ,@(package-nicknames *package*))))
#+(and :sbcl :win32)
  (eval `(defpackage ,(package-name *package*) (:shadow "RESET" "DIRECTORY")
                     (:nicknames ,@(package-nicknames *package*))))
'''
if old not in text:
    raise SystemExit('ACT-R loader did not match the SBCL nickname patch')
path.write_text(text.replace(old, new, 1))
PY

sudo cp neurospace-boot.lisp neurospace.lisp actr-start.sh "$root/opt/actr/"
sudo cp environment-loader.lisp "$root/opt/actr/actr7.x/tools/environment-loader.lisp"
sudo rm -f "$root/opt/actr/actr7.x/tools/environment-loader.fasl"
sudo chmod 755 "$root/opt/actr/actr-start.sh" "$root/usr/local/sbin/kw-init"
printf '%s\n' actr | sudo tee "$root/usr/lib/kw-distro" >/dev/null
printf '%s\n' actr-1 | sudo tee "$root/usr/lib/kw-image" >/dev/null

guest /usr/bin/env HOME=/root XDG_CACHE_HOME=/opt/actr/cache \
  /usr/bin/sbcl --dynamic-space-size 2048 --noinform --disable-debugger \
  --load /opt/actr/neurospace-boot.lisp \
  --eval '(sb-ext:quit :recklessly-p t)'

sudo rm -f "$root/root/act-r-port-num.txt" "$root/root/act-r-address.txt" "$root/root/.sbclrc"
sudo rm -rf \
  "$root/opt/actr/actr7.x/examples/connections/nodejs/html-environment-linux" \
  "$root/opt/actr/actr7.x/examples/connections/nodejs/html-environment-macos" \
  "$root/opt/actr/actr7.x/examples/connections/nodejs/html-environment-win.exe" \
  "$root/opt/actr/actr7.x/environment" \
  "$root/opt/actr/actr7.x/docs" \
  "$root/opt/actr/actr7.x/tutorial"
sudo find "$root/var/lib/apt/lists" "$root/var/cache/apt/archives" -mindepth 1 -delete
sudo rm -f "$root/var/cache/apt/srcpkgcache.bin" "$root/var/cache/apt/pkgcache.bin"

sudo "$mkfs" -zzstd,level=9 -L kwroot dist/actr.erofs "$root"
sudo chown "$(id -u):$(id -g)" dist/actr.erofs
echo "Wrote $(pwd)/dist/actr.erofs"
