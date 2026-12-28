import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readdirSync } from "node:fs";

// Exercise the installed Herdsman parser and precedence rules. This test-only
// hook exposes an internal resolver in this process, without editing the image.
const bundle = "file:///opt/pi/node_modules/pi-herdsman/dist/index.js";
registerHooks({
  load(url, context, next) {
    const result = next(url, context);
    if (url === bundle) result.source += "\nexport { resolveDefinition };";
    return result;
  },
});
const { resolveDefinition } = await import(bundle);
const expected = new Map([
  ["architect", "openai/gpt-6.3-astra:xhigh"],
  ["tech-leader", "openai/gpt-6.3-astra:xhigh"],
  ["developer", "openai/gpt-6.2-sol:high"],
  ["quality-engineer", "openai/gpt-6.2-sol:high"],
  ["security-engineer", "openai/gpt-6.3-astra:xhigh"],
  ["technical-writer", "openai/gpt-6.1-terra:medium"],
]);
const lead = resolveDefinition("lead", "orchestrator-lead");
assert.match(lead.body, /Delegate bounded execution work/);
assert.match(lead.body, /You are the product-owner/);
assert.deepEqual(lead.frontmatter.agents, [...expected.keys()]);
assert.deepEqual(readdirSync("/team/agents").sort(), [...expected.keys()].map(n => n + ".md").sort());
for (const [name, model] of expected) {
  const { frontmatter: role, body } = resolveDefinition("agent", name);
  assert.equal(`${role.model}:${role.thinking}`, model, name);
  assert.deepEqual(role.agents, [], name);
  assert.equal(role.noExtensions, true, name);
  assert.equal(role.inheritProjectContext, true, name);
  assert.ok(body.trim(), name);
  const writer = ["developer", "quality-engineer", "technical-writer"].includes(name);
  const shell = ["developer", "quality-engineer", "tech-leader"].includes(name);
  const tools = ["read", "ls", "find", "grep"];
  if (shell) tools.push("bash");
  if (writer) tools.push("edit", "write");
  assert.deepEqual(role.tools, tools, name);
  console.log(`${name}: ${model}`);
}
console.log("Product Owner: native orchestration + six direct specialists");
