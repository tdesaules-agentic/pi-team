// Deterministic Pi provider for tests/delegation.sh only. No external API.
import { createAssistantMessageEventStream } from "@earendil-works/pi-ai";
import { appendFileSync } from "node:fs";

const roles = ["architect", "tech-leader", "developer", "quality-engineer", "security-engineer", "technical-writer"];

export default function teamProbe(pi) {
  let turn = 0;
  const cost = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  pi.registerProvider("fixture", {
    baseUrl: "http://localhost.invalid", apiKey: "fixture", api: "team-test",
    models: ["chief", "lead", ...roles].map(id => ({
      id, name: id, reasoning: false, input: ["text"], cost,
      contextWindow: 100000, maxTokens: 1000,
    })),
    streamSimple(model) {
      const stream = createAssistantMessageEventStream();
      const tools = pi.getActiveTools().sort();
      appendFileSync("/tmp/probe.jsonl", JSON.stringify({ role: model.id, tools }) + "\n");
      let call;
      if (model.id === "chief" && turn === 0) {
        call = ["start_coordinator", {
          workspace: process.env.PROBE_WORKSPACE, role: "lead",
          definition: "orchestrator-lead", message: "Dispatch the test team",
        }];
      } else if (model.id === "lead" && turn < roles.length && tools.includes("delegate_agent")) {
        call = ["delegate_agent", { definition: roles[turn], task: "Report readiness without editing." }];
      }
      turn++;
      const content = call
        ? { type: "toolCall", id: `test${turn}`, name: call[0], arguments: call[1] }
        : { type: "text", text: `Ready: ${model.id}` };
      const message = {
        role: "assistant", content: [content], stopReason: call ? "toolUse" : "stop",
        api: model.api, provider: model.provider, model: model.id, timestamp: Date.now(),
        usage: { ...cost, totalTokens: 0, cost: { ...cost, total: 0 } },
      };
      stream.push({ type: "start", partial: message });
      stream.push({ type: "done", message, reason: message.stopReason });
      stream.end();
      return stream;
    },
  });
}
