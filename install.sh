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
import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
const root = join(process.env.HOME, ".pi/agent");
const stage = process.argv[2];
const paths = readdirSync(join(stage, "agents")).map(file => `agents/${file}`);
paths.push("coordinators/_shared.md", "coordinators/leads/orchestrator-lead.md", "coordinators/chief.md", "open-chief.mjs");
const manifest = join(root, "pi-team-managed.json");
// Adopt the last host-managed workflow only when its bytes are unchanged.
const previous = existsSync(manifest) ? JSON.parse(readFileSync(manifest, "utf8")) : {
  "coordinators/_shared.md": "c632d632a8ebaf5f5cb9e91291dbdc057c71dd64f4916289f917d2e611254f8e",
};
const hash = data => createHash("sha256").update(data).digest("hex");
const next = {};
const pending = [];
for (const path of paths) {
  const target = join(root, path);
  const content = readFileSync(join(stage, path));
  next[path] = hash(content);
  const stat = lstatSync(target, { throwIfNoEntry: false });
  if (stat) {
    if (!stat.isFile()) throw Error(`Unexpected profile type: ${target}`);
    const installed = hash(readFileSync(target));
    if (installed === next[path]) continue;
    if (installed !== previous[path]) throw Error(`Conflicting profile: ${target}`);
  }
  pending.push({ target, content });
}
function replace(target, content) {
  mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
  const temp = `${target}.${process.pid}.tmp`;
  writeFileSync(temp, content, { flag: "wx", mode: 0o600 });
  renameSync(temp, target);
}
for (const { target, content } of pending) replace(target, content);
if (JSON.stringify(previous) !== JSON.stringify(next)) replace(manifest, JSON.stringify(next) + "\n");
for (const [file, defaults] of [
  ["settings.json", { defaultProvider: "openai", defaultModel: "gpt-6.3-astra", defaultThinkingLevel: "high" }],
  ["pi-herdsman/config.json", { defaultLeadExecution: "orchestrate", maxAgentDepth: 2, projectsDirectory: "/workspace" }],
]) {
  const target = join(root, file);
  const config = existsSync(target) ? JSON.parse(readFileSync(target, "utf8")) : {};
  const merged = { ...defaults, ...config };
  if (Object.keys(defaults).every(key => config[key] !== undefined)) continue;
  replace(target, JSON.stringify(merged, null, 2) + "\n");
}
console.log(`${pending.length} files installed. Connect from the host with hdr.`);
JS
