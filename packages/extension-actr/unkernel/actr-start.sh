#!/bin/sh
set -eu
export XDG_CACHE_HOME=/opt/actr/cache
exec /usr/bin/sbcl --dynamic-space-size 512 --noinform --disable-debugger \
  --load /opt/actr/neurospace-boot.lisp \
  --load /opt/actr/neurospace.lisp
