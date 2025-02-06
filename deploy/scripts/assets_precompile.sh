#!/usr/bin/env bash
set -e

# Berglas needs to initialize in order for secrets to be available.
# The first berglas exec call will populate environment variables with expected
# secret values
/bin/berglas exec -- true

echo "Asset compilation starting"

cd /webapp

# /bin/berglas exec -- yarn run k8s-build

echo "Asset compilation completed successfully…"