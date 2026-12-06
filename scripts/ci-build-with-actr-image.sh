#!/usr/bin/env bash
# Release CI: build the ACT-R and Nengo unkernel disks, then the app (copies them into dist).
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
npm run unkernel:build-image -w @kispace-io/extension-nengov2
npm run build
