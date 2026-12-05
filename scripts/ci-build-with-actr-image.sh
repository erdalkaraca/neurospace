#!/usr/bin/env bash
# Release CI: build the ACT-R unkernel disk, then the app (copies it into dist).
set -euo pipefail

sudo apt-get update
sudo apt-get install -y \
  qemu-user-static \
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
npm run build
