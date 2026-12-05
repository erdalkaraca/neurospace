# Package list for a host that can run arm64 containers.
# build-image.sh is the build that runs here: it starts from the published
# Debian disk, because this container cannot register qemu-user binfmt.
# /usr/bin/kwbox and /usr/lib/kw/ are supplied by the kernel base and must not be in this image.

FROM --platform=linux/arm64 debian:bookworm-slim

ARG DEBIAN_FRONTEND=noninteractive
ARG ACTR_CONTAINER_ZIP_URL=http://act-r.psy.cmu.edu/actr7.x/actr7.container.zip

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    ca-certificates \
    wget \
    unzip \
    sbcl \
  && rm -rf /var/lib/apt/lists/* /var/cache/apt/srcpkgcache.bin /var/cache/apt/pkgcache.bin

RUN useradd -m -s /bin/bash user

COPY kw-init /usr/local/sbin/kw-init
RUN chmod 755 /usr/local/sbin/kw-init \
  && printf '%s\n' actr > /usr/lib/kw-distro \
  && printf '%s\n' actr-1 > /usr/lib/kw-image

WORKDIR /opt/actr
RUN wget -q "${ACTR_CONTAINER_ZIP_URL}" -O /tmp/actr7.container.zip \
  && unzip -q /tmp/actr7.container.zip -d /opt/actr \
  && rm -rf \
    /opt/actr/actr7.x/examples/connections/nodejs/html-environment-linux \
    /opt/actr/actr7.x/examples/connections/nodejs/html-environment-macos \
    /opt/actr/actr7.x/examples/connections/nodejs/html-environment-win.exe \
    /opt/actr/actr7.x/environment \
    /opt/actr/actr7.x/docs \
    /opt/actr/actr7.x/tutorial \
  && rm /tmp/actr7.container.zip

COPY neurospace-boot.lisp neurospace.lisp actr-start.sh environment-loader.lisp /opt/actr/
RUN cp environment-loader.lisp actr7.x/tools/environment-loader.lisp \
  && rm -f actr7.x/tools/environment-loader.fasl \
  && chmod 755 /opt/actr/actr-start.sh \
  && mkdir -p /opt/actr/cache \
  && wget -q https://beta.quicklisp.org/quicklisp.lisp -O /tmp/quicklisp.lisp \
  && sbcl --noinform --disable-debugger --load /tmp/quicklisp.lisp \
    --eval '(quicklisp-quickstart:install :path "/opt/quicklisp/")' \
    --eval '(sb-ext:quit)' \
  && rm /tmp/quicklisp.lisp

ENV XDG_CACHE_HOME=/opt/actr/cache
# Compile ACT-R into the image. Reckless quit stops the dispatcher thread the load starts.
RUN sbcl --dynamic-space-size 512 --noinform --disable-debugger \
    --load /opt/actr/neurospace-boot.lisp \
    --eval '(sb-ext:quit :recklessly-p t)'
