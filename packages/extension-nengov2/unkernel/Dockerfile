# Package list for a host that can run arm64 containers.
# build-image.sh is the build that runs here: it starts from the published
# Debian disk, because this container cannot register qemu-user binfmt.
# /usr/bin/kwbox and /usr/lib/kw/ are supplied by the kernel base and must not be in this image.

FROM --platform=linux/arm64 debian:bookworm-slim

ARG DEBIAN_FRONTEND=noninteractive

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    ca-certificates \
    python3 \
    python3-numpy \
    python3-pip \
  && rm -rf /var/lib/apt/lists/* /var/cache/apt/srcpkgcache.bin /var/cache/apt/pkgcache.bin \
  && pip3 install --no-cache-dir --no-deps --break-system-packages nengo nengo-gui \
  && python3 -c "import pathlib, urllib.request, nengo_gui; \
path = pathlib.Path(nengo_gui.__file__).parent / '_vendor' / 'cookies.py'; \
urllib.request.urlretrieve('https://raw.githubusercontent.com/nengo/nengo-gui/master/nengo_gui/_vendor/cookies.py', str(path))"

COPY kw-init /usr/local/sbin/kw-init
COPY nengo-start.py /opt/nengo/nengo-start.py
RUN chmod 755 /usr/local/sbin/kw-init /opt/nengo/nengo-start.py \
  && printf '%s\n' nengo > /usr/lib/kw-distro \
  && printf '%s\n' nengo-1 > /usr/lib/kw-image
