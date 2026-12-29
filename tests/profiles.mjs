import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readdirSync, readFileSync } from "node:fs";

// Exercise the installed Herdsman parser and precedence rules. This test-only
// hook exposes an internal resolver in this process, without editing the image.
const bundle = "file:///opt/pi/node_modules/pi-herdsman/dist/index.js";
registerHooks({
  load(url, context, next) {
    const result = next(url, context);
    if (url === bundle) result.source += "\nexport { resolveDefinition, agentDefinitionDelegationEnabled, agentLaunchArgs };";
    return result;
  },
});
const { resolveDefinition, agentDefinitionDelegationEnabled, agentLaunchArgs } = await import(bundle);
const expected = new Map([
  ["architect", "openai/gpt-6.3-astra:xhigh"],
  ["tech-leader", "openai/gpt-6.3-astra:xhigh"],
  ["developer", "openai/gpt-6.2-sol:high"],
  ["quality-engineer", "openai/gpt-6.2-sol:high"],
  ["security-engineer", "openai/gpt-6.3-astra:xhigh"],
  ["technical-writer", "openai/gpt-6.1-terra:medium"],
]);
const lead = resolveDefinition("lead", "orchestrator-lead");
const children = ["developer", "quality-engineer", "technical-writer", "security-engineer"];
assert.match(lead.body, /Delegate bounded execution work/);
const chief = resolveDefinition("chief", "chief");
const shared = readFileSync("/team/coordinators/_shared.md", "utf8").split("\n---\n")[1].trim();
assert.ok(shared.length > 0);
for (const role of [chief, lead]) {
  assert.equal(role.body.split(shared).length, 2, "shared workflow must resolve exactly once");
}
assert.match(chief.body, /You are the Chief/);
assert.deepEqual(chief.frontmatter.agents, []);
assert.deepEqual(chief.frontmatter.tools, []);
assert.match(lead.body, /# Lead/);
assert.doesNotMatch(lead.body, /You are the Chief/);
assert.deepEqual(lead.frontmatter.agents, [...expected.keys()]);
// Reproduce Chief's ordinary Lead launch, not an interactive /lead switch.
const args = agentLaunchArgs(lead, {
  cwd: "/workspace/project", nativeCoordinatorDefaults: true, omitBodyPrompt: true,
});
assert.ok(args.includes("--tools"));
const tools = args[args.indexOf("--tools") + 1].split(",");
for (const name of ["list_agents", "delegate_agent", "resume_agent", "message_chief"]) {
  assert.ok(tools.includes(name), `Chief-launched Lead cannot use ${name}`);
}
assert.ok(!tools.includes("edit") && !tools.includes("write"));
assert.deepEqual(readdirSync("/team/agents").sort(), [...expected.keys()].map(n => n + ".md").sort());
for (const [name, model] of expected) {
  const definition = resolveDefinition("agent", name);
  const { frontmatter: role, body } = definition;
  assert.equal(`${role.model}:${role.thinking}`, model, name);
  const delegates = name === "architect" || name === "tech-leader";
  assert.deepEqual(role.agents, delegates ? children : [], name);
  assert.equal(agentDefinitionDelegationEnabled(definition), delegates, name);
  assert.equal(role.noExtensions, true, name);
  assert.equal(role.inheritProjectContext, true, name);
  assert.ok(body.trim(), name);
  const writer = ["developer", "quality-engineer", "technical-writer", "tech-leader"].includes(name);
  const shell = ["developer", "quality-engineer", "tech-leader"].includes(name);
  const tools = ["read", "ls", "find", "grep"];
  if (shell) tools.push("bash");
  if (writer) tools.push("edit", "write");
  assert.deepEqual(role.tools, tools, name);
  console.log(`${name}: ${model}`);
}
console.log("Chief → Lead → six specialists");
