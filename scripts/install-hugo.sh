#!/bin/sh
# Installs the pinned Hugo (extended) into .bin/hugo, checksum-checked.
# The one place the Hugo version is written down: bump it here, run
# `node scripts/verify.mjs`, look at the site, push.
set -eu
V=0.172.0
dir="$(cd "$(dirname "$0")/.." && pwd)/.bin"
if [ -x "$dir/hugo" ] && "$dir/hugo" version | grep -q "v$V-"; then exit 0; fi
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
file="hugo_extended_${V}_linux-amd64.tar.gz"
base="https://github.com/gohugoio/hugo/releases/download/v$V"
curl -fsSL -o "$tmp/$file" "$base/$file"
curl -fsSL "$base/hugo_${V}_checksums.txt" | grep " $file\$" | (cd "$tmp" && sha256sum -c - >/dev/null)
mkdir -p "$dir"
tar -xzf "$tmp/$file" -C "$tmp" hugo
mv "$tmp/hugo" "$dir/hugo"
echo "hugo $V -> .bin/hugo"
