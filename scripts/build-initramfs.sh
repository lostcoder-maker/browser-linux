#!/bin/sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
PROJECT_DIR=$(dirname -- "$SCRIPT_DIR")
ROOTFS_DIR="$PROJECT_DIR/rootfs"
OUTPUT="$PROJECT_DIR/linux/initramfs.cpio"
TEMP_OUTPUT="$PROJECT_DIR/linux/initramfs.cpio.tmp"

if [ ! -x "$ROOTFS_DIR/init" ] || [ ! -x "$ROOTFS_DIR/bin/busybox" ]; then
  echo "rootfs is incomplete: expected executable init and bin/busybox" >&2
  exit 1
fi

trap 'rm -f "$TEMP_OUTPUT"' EXIT HUP INT TERM

(
  cd "$ROOTFS_DIR"
  find . -print | LC_ALL=C sort | cpio -o -H newc 2>/dev/null | gzip -9 > "$TEMP_OUTPUT"
)

mv "$TEMP_OUTPUT" "$OUTPUT"
trap - EXIT HUP INT TERM
echo "Built $OUTPUT"
