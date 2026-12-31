#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
# renovate: depName=ghcr.io/tdesaules-agentic/agentic-runtime
runtime=0.1.1@sha256:3c7004c90be4f6dcf69f0a5b44dcd9b572e4a9c1e2412622f4c77fcc5f7a2bbe
image=${PI_IMAGE:-ghcr.io/tdesaules-agentic/agentic-runtime@${runtime#*@}}
podman run --rm --pull=never --network=none --read-only --cap-drop=ALL \
    --security-opt=no-new-privileges -e PI_CODING_AGENT_DIR=/team \
    -v "$PWD/agents:/team/agents:ro,z" \
    -v "$PWD/coordinators:/team/coordinators:ro,z" \
    -v "$PWD/tests:/team/tests:ro,z" \
    --entrypoint node "$image" /team/tests/profiles.mjs
