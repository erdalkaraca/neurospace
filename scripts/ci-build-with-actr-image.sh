#!/usr/bin/env bash
# Release CI: build the ACT-R and Nengo unkernel disks, then the app (copies them into dist).
set -euo pipefail

sudo apt-get update
# Ubuntu 26.04 makes qemu-user-static a virtual package and ships the static
# emulator as qemu-user, named /usr/bin/qemu-aarch64.
qemu_pkg=qemu-user-static
if ! apt-cache show qemu-user-static 2>/dev/null | grep -q '^Package: qemu-user-static$'; then
  qemu_pkg=qemu-user
fi
sudo apt-get install -y \
  "$qemu_pkg" \
  build-essential \
  autoconf \
  automake \
  libtool \
  pkg-config \
  libzstd-dev \
  uuid-dev \
  liblz4-dev \
  zlib1g-dev

npm run unkernel:build-image -w @kispace-io/extension-actr
npm run unkernel:build-image -w @kispace-io/extension-nengov2
npm run build
