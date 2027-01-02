import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const bundle = "file:///opt/pi/node_modules/pi-herdsman/dist/index.js";
registerHooks({
  load(url, context, next) {
    const result = next(url, context);
    if (url === bundle) result.source += "\nexport { resolveDefinition, agentLaunchArgs };";
    return result;
  },
});
const { resolveDefinition, agentLaunchArgs } = await import(bundle);
for (const [category, name] of [
  ["chief", "chief"], ["manager", "manager"], ["lead", "managed-lead"],
  ["agent", "architect"], ["agent", "developer"], ["agent", "reviewer"],
]) {
  const definition = resolveDefinition(category, name);
  const { frontmatter: role, body } = definition;
  assert.equal(body.split("# Delivery contract").length, category === "agent" ? 1 : 2, name);
  assert.deepEqual(role.agents, category === "lead" ? ["architect", "developer", "reviewer"] : []);
  if (category === "chief") continue;
  const args = agentLaunchArgs(definition, { cwd: "/workspace", bodyPromptPath: "/tmp/fixture.md" });
  for (const arg of ["--no-builtin-tools", "--no-extensions", "/opt/pi/runtime/guest-tools.mjs"]) {
    assert.ok(args.includes(arg), `${name}: missing ${arg}`);
  }
  assert.equal(role.tools.includes("guest_bash"), ["managed-lead", "developer"].includes(name));
  assert.ok(role.tools.includes("guest_read"));
  assert.ok(!role.tools.some(t => ["read", "write", "edit", "bash", "ls", "grep", "find"].includes(t)));
  console.log(`${name}: ${role.model}:${role.thinking}`);
}
