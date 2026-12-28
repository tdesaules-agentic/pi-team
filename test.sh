#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
image=${PI_IMAGE:-ghcr.io/tdesaules-agentic/agentic-runtime@sha256:e0dc2917a6ec21da0e33e2d5f5e6ec5ac27009c5349651f2de0af0ace9f1d421}
podman run --rm --pull=never --network=none --read-only --cap-drop=ALL \
    --security-opt=no-new-privileges -e PI_CODING_AGENT_DIR=/team \
    -v "$PWD/agents:/team/agents:ro,z" \
    -v "$PWD/coordinators:/team/coordinators:ro,z" \
    -v "$PWD/tests:/team/tests:ro,z" \
    --entrypoint node "$image" /team/tests/profiles.mjs
