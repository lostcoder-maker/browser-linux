#!/bin/sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
PROJECT_DIR=$(dirname -- "$SCRIPT_DIR")
PORT=${PORT:-8080}

cd "$PROJECT_DIR"
echo "LostCoder Linux Blog: http://localhost:$PORT"
exec python3 -m http.server "$PORT"
