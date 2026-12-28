#!/usr/bin/env bash
# Require actual child sessions, not just names in a valid profile.
set -euo pipefail
cd "$(dirname "$0")/.."
image=${PI_IMAGE:-$(podman inspect agentic --format '{{.Image}}')}
cid=$(podman run -d --rm --pull=never --network=none --cap-drop=ALL \
    --security-opt=no-new-privileges -v "$PWD/tests/team-probe.mjs:/opt/pi/team-probe.mjs:ro,z" "$image")
trap 'podman rm -f "$cid" >/dev/null' EXIT
bash install.sh "$cid" >/dev/null
podman exec -i "$cid" node --input-type=module <<'JS'
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
const root = process.env.HOME + "/.pi/agent";
const settings = JSON.parse(readFileSync(root + "/settings.json"));
settings.defaultProvider = "fixture";
settings.defaultModel = "lead";
settings.extensions = ["/opt/pi/team-probe.mjs"];
writeFileSync(root + "/settings.json", JSON.stringify(settings));
mkdirSync(process.env.HOME + "/.local/share/pi-team", {recursive: true});
for (const name of readdirSync(root + "/agents")) {
  const path = root + "/agents/" + name;
  writeFileSync(path, readFileSync(path, "utf8").replace(/^model: .+$/m,
    `model: fixture/${name.slice(0, -3)}\nextensions: [/opt/pi/team-probe.mjs]`));
}
JS
herdr() { podman exec "$cid" herdr "$@"; }
podman exec "$cid" git init -q -b main /workspace/project
podman exec "$cid" git -C /workspace/project -c user.name=test -c user.email=test@example.invalid commit -qm initial --allow-empty
ws=$(herdr workspace create --cwd /workspace/project | jq -er .result.workspace.workspace_id)
chief=$(herdr workspace create --cwd /home/pi/.local/share/pi-team --env "PROBE_WORKSPACE=$ws" |
    jq -er .result.root_pane.pane_id)
herdr agent start chief-probe --kind pi --pane "$chief" -- --offline --model fixture/chief >/dev/null
herdr pane run "$chief" /chief
herdr pane wait-output "$chief" --match 'chief ·' --timeout 10000 >/dev/null
herdr agent prompt chief-probe 'Test delegation' >/dev/null
if ! podman exec "$cid" timeout 85 sh -c '
    until test -s /tmp/probe.jsonl && test "$(cut -d, -f1 /tmp/probe.jsonl | sort -u | wc -l)" -ge 8; do sleep .5; done
'; then
    herdr pane read "$chief" --lines 15 >&2
    herdr agent list | jq -r --arg ws "$ws" '
      .result.agents[] | select(.workspace_id == $ws) | .pane_id
    ' | while read -r pane; do herdr pane read "$pane" --lines 15 >&2 || true; done
    exit 1
fi
podman exec "$cid" cat /tmp/probe.jsonl | jq -es '
  unique_by(.role) | map(.role) as $roles |
  if $roles != ["architect","chief","developer","lead","quality-engineer","security-engineer","tech-leader","technical-writer"]
  then error("Unexpected roster: \($roles)") else . end |
  all(.[]; . as $row |
    ((.tools | index("delegate_agent")) != null) ==
    (["lead","architect","tech-leader"] | contains([$row.role]))) and
  any(.[]; .role == "lead" and (.tools | contains(["message_chief","list_agents"])))'
