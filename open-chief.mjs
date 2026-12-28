import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const label = "Chief";
const agentName = "chief";
const cwd = join(process.env.HOME, ".local/share/pi-team");
const herdr = (...args) => {
  const out = execFileSync("herdr", args, { encoding: "utf8", timeout: 35000 });
  return out.trim() ? JSON.parse(out).result : null;
};
const isChief = agent => agent.tokens?.pi_herdsman_role === "chief";

async function open() {
  const agents = herdr("agent", "list").agents;
  const chief = agents.find(isChief);
  if (chief) {
    herdr("agent", "focus", chief.pane_id);
    return;
  }
  const existing = agents.find(a => a.name === agentName || a.cwd === cwd);
  if (existing) {
    herdr("agent", "focus", existing.pane_id);
    console.error("Existing Pi session: use /chief to resume cross-project coordination.");
    return;
  }
  mkdirSync(cwd, { recursive: true, mode: 0o700 });
  const workspace = herdr("workspace", "list").workspaces.find(w => w.label === label);
  let pane;
  if (workspace) {
    herdr("workspace", "focus", workspace.workspace_id);
    const { panes } = herdr("pane", "list", "--workspace", workspace.workspace_id);
    if (panes.length !== 1 || panes[0].cwd !== cwd || panes[0].agent) {
      console.error("Chief workspace occupied; no commands sent.");
      return;
    }
    pane = panes[0];
  } else {
    pane = herdr("workspace", "create", "--cwd", cwd, "--label", label, "--focus").root_pane;
  }
  const { agent } = herdr("agent", "start", agentName, "--kind", "pi", "--pane", pane.pane_id,
    "--", "--continue");
  if (agent.agent !== "pi" || agent.cwd !== cwd || !agent.interactive_ready) {
    throw new Error("Unverified Pi session; no commands sent");
  }
  // Never send slash commands to an existing conversation on reconnect.
  if (!isChief(agent)) {
    herdr("pane", "run", agent.pane_id, "/chief");
    for (let n = 0; n < 40; n++) {
      await delay(200);
      if (isChief(herdr("agent", "get", agent.pane_id).agent)) break;
    }
  }
  const current = herdr("agent", "get", agent.pane_id).agent;
  if (!isChief(current) || current.terminal_id !== agent.terminal_id) {
    throw new Error("Chief activation failed; check the Chief pane");
  }
  if (current.interactive_ready && current.agent_status === "idle") {
    herdr("pane", "run", current.pane_id, `/name ${label}`);
  }
  herdr("tab", "rename", current.tab_id, label);
  herdr("agent", "focus", current.pane_id);
}

await open();
