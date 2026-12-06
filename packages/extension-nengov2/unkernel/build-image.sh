#!/usr/bin/env bash
# Build dist/nengo.erofs from the unkernel Debian disk.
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

guest /usr/bin/env DEBIAN_FRONTEND=noninteractive /usr/bin/apt-get update
guest /usr/bin/env DEBIAN_FRONTEND=noninteractive /usr/bin/apt-get install -y --no-install-recommends \
  ca-certificates python3 python3-numpy python3-pip
sudo find "$root/var/lib/apt/lists" "$root/var/cache/apt/archives" -mindepth 1 -delete
sudo rm -f "$root/var/cache/apt/srcpkgcache.bin" "$root/var/cache/apt/pkgcache.bin"

guest /usr/bin/pip3 install --no-cache-dir --no-deps --break-system-packages nengo nengo-gui
curl -fsSL -o "$build/cookies.py" \
  https://raw.githubusercontent.com/nengo/nengo-gui/master/nengo_gui/_vendor/cookies.py
cookies="$(guest /usr/bin/python3 -c 'import nengo_gui, pathlib; print("COOKIES", pathlib.Path(nengo_gui.__file__).parent / "_vendor" / "cookies.py")' | awk '/^COOKIES / { print $2 }')"
sudo cp "$build/cookies.py" "$root$cookies"
# Trixie numpy depends on numpy-dev, so purging that package removes numpy too.
guest /usr/bin/apt-mark manual python3-numpy
guest /usr/bin/env DEBIAN_FRONTEND=noninteractive /usr/bin/apt-get purge -y \
  python3-pip python3-wheel python3-packaging
guest /usr/bin/env DEBIAN_FRONTEND=noninteractive /usr/bin/apt-get autoremove -y
guest /usr/bin/python3 -c 'import numpy, nengo, nengo_gui'
sudo find "$root/var/lib/apt/lists" "$root/var/cache/apt/archives" -mindepth 1 -delete
sudo rm -rf "$root/root/.cache" "$root/usr/share/doc" "$root/usr/share/man"

sudo mkdir -p "$root/opt/nengo"
sudo cp nengo-start.py "$root/opt/nengo/nengo-start.py"
sudo chmod 755 "$root/opt/nengo/nengo-start.py"

sudo "$mkfs" -zzstd,level=9 -L kwroot dist/nengo.erofs "$root"
sudo chown "$(id -u):$(id -g)" dist/nengo.erofs
