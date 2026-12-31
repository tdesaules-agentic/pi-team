import test from "node:test";
import assert from "node:assert/strict";
import { verify } from "./delivery.mjs";

function delivery(issue) {
  const head = String(issue).repeat(40);
  const pr = 100 + issue;
  return { issue, pr, head, branch: `feat/${issue}-sample`, target: "main",
    approval: { pr, head, target: "main" }, merged: "b".repeat(40),
    evidence: { review: head, qa: head, security: head, docs: head, ci: head },
    accepted: true, state: "completed", open: false,
    cleanup: { head, clean: true, integrated: true, protected: false, active: false,
      removed: true, remoteAbsent: true, localAbsent: true, worktreeAbsent: true },
  };
}

function example() {
  return { issues: [delivery(1), { issue: 4, state: "blocked", open: true },
    delivery(2), { ...delivery(3), requires: [1] },
    { issue: 5, state: "not_planned", open: false, abandoned: true, comment: "decision" }],
    release: { ...delivery(6), branch: "release/6-version", tag: "1.0.0",
      metadataOnly: true, published: "b".repeat(40), includes: [1, 2, 3] } };
}

test("three independent PRs survive handoff, with optional metadata release", () => {
  const data = JSON.parse(JSON.stringify(example()));
  assert.deepEqual(verify(data).prs, [101, 102, 103, 106]);
  delete data.release;
  assert.deepEqual(verify(data).accepted, [1, 2, 3]);
});

for (const [name, change] of Object.entries({
  sharedBranch: d => { d.issues[2].branch = d.issues[0].branch; },
  sharedPR: d => { d.issues[2].pr = 101; },
  staleApproval: d => { d.issues[3].approval.head = "f".repeat(40); },
  rebase: d => { d.issues[3].evidence.qa = "a".repeat(40); },
  order: d => { d.issues.reverse(); },
  incomplete: d => { d.issues[1].open = false; },
  abandonment: d => { d.issues[4].abandoned = false; },
  publication: d => { d.release.includes.push(4); },
  implementation: d => { d.release.metadataOnly = false; },
  dirty: d => { d.issues[0].cleanup.clean = false; },
  active: d => { d.issues[0].cleanup.active = true; },
  advanced: d => { d.issues[0].cleanup.head = "e".repeat(40); },
})) {
  test(`reject ${name}`, () => {
    const data = example();
    change(data);
    assert.throws(() => verify(data));
  });
}
