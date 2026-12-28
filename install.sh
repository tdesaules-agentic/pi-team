#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
container=${1:-agentic}
PI_IMAGE=$(podman inspect --type container --format '{{.Image}}' "$container")
export PI_IMAGE
bash test.sh

# Copy definitions only, never the host's Pi home, auth or workspace.
stage=$(podman exec "$container" mktemp -d /tmp/pi-team.XXXXXXXX)
trap 'podman exec "$container" rm -rf "$stage"' EXIT
podman cp agents "$container:$stage/agents"
podman cp coordinators "$container:$stage/coordinators"
podman exec -i "$container" node --input-type=module - "$stage" <<'JS'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
const root = join(process.env.HOME, ".pi/agent");
const stage = process.argv[2];
const paths = readdirSync(join(stage, "agents")).map(file => `agents/${file}`);
paths.push("coordinators/leads/orchestrator-lead.md");
const pending = [];
for (const path of paths) {
  const target = join(root, path);
  const content = readFileSync(join(stage, path));
  if (!existsSync(target)) pending.push({ target, content });
  else if (!readFileSync(target).equals(content)) throw Error(`Conflicting profile: ${target}`);
}
for (const { target, content } of pending) {
  mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
  writeFileSync(target, content, { flag: "wx", mode: 0o600 });
}
console.log(`${pending.length} profiles installed. Select /lead-orchestrate in a fresh Pi session.`);
JS
