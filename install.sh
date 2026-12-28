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
podman cp open-chief.mjs "$container:$stage/open-chief.mjs"
podman exec -i "$container" node --input-type=module - "$stage" <<'JS'
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
const root = join(process.env.HOME, ".pi/agent");
const stage = process.argv[2];
const paths = readdirSync(join(stage, "agents")).map(file => `agents/${file}`);
paths.push("coordinators/leads/orchestrator-lead.md", "coordinators/chief.md", "open-chief.mjs");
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
for (const [file, defaults] of [
  ["settings.json", { defaultProvider: "openai", defaultModel: "gpt-6.3-astra", defaultThinkingLevel: "high" }],
  ["pi-herdsman/config.json", { defaultLeadExecution: "orchestrate", maxAgentDepth: 2, projectsDirectory: "/workspace" }],
]) {
  const target = join(root, file);
  const config = existsSync(target) ? JSON.parse(readFileSync(target, "utf8")) : {};
  const merged = { ...defaults, ...config };
  if (Object.keys(defaults).every(key => config[key] !== undefined)) continue;
  mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
  const temp = `${target}.${process.pid}.tmp`;
  writeFileSync(temp, JSON.stringify(merged, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  renameSync(temp, target);
}
console.log(`${pending.length} files installed. Connect from the host with hdr.`);
JS
