#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
podman run --rm --pull=never --network=none --read-only --cap-drop=ALL \
    --security-opt=no-new-privileges -e PI_CODING_AGENT_DIR=/team \
    -v "$PWD/core:/team:ro,z" -v "$PWD/tests:/tests:ro,z" \
    --entrypoint node localhost/agentic-core:lab /tests/core-profiles.mjs
