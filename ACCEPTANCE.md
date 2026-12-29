# Direct delivery qualification

The operator runs the live exercise **after phase 7.5**. No fixture result
constitutes a live review, human approval or permission to write to a forge.

## Before the exercise

Run `node --test tests/delivery.test.mjs` offline. The fixtures cover three
features, ordered integration, changed revisions, a blocked item, cancellation,
cleanup and an optional release. `node tests/delivery.mjs evidence.json`
checks one repository's exported record in the same format as the fixture.
It validates consistency only; compare each claim with its source.

## Live exercise

1. Select an authorized project. Record the repository, target and versions
   of the runtime, guest, team and clients. Capture release rules before coding.
   Have the Chief track three approved issues: A and B affect the same file,
   B depends on A, and C is independent. Record one Lead and one branch per
   issue. Never combine the three implementations.
2. Block B temporarily. Deliver C while B remains open. Record every actual
   specialist, session, review and test result per head. Check the three PRs
   have distinct issue references, branches and owners of active work.
3. Disconnect the client during an assignment. Reconnect from the other
   interface. Verify a single owner and no duplicate assignment, PR or
   comment. Separately test a service restart with no active writes; check
   branch tips, uncommitted fixture edits and persistent worktrees.
4. Integrate A after approval. Reconcile B with the new target, invalidate
   any stale approval, and repeat affected checks. Record full head SHA,
   target and explicit approval separately for each PR. Verify real CI status.
5. Verify target revisions and per-criterion acceptance. If the project
   supports a release PR, use a separate metadata-only issue and PR. Otherwise
   verify each applicable integration trigger. Check tags, workflow and notes.
6. Observe automatic cleanup on a clean merged branch. Verify a dirty or
   advanced branch is retained with a reason. Check that deferred work is
   open and explicit abandonment is documented as `not_planned`.
7. Record failures and evidence links. Never store tokens or private payloads
   in the record. The Chief reports final state; the operator decides whether
   the workflow is qualified.
