# Core qualification profiles

These are opt-in laboratory sources for issue #9. `install.sh` continues
to deploy the historical Herdr team. Use a disposable Core home with no
credentials and a synthetic repository. Never overlay a production home.
Run `bash tests/core-profiles.sh` with the `agentic-runtime` Core lab image
to check definition resolution and launch flags. This does not exercise OAuth,
tool execution, Manager recovery or end-to-end delegation.

Managed profiles require `guest-tools.mjs` from agentic-runtime #35.
Explicit Pi allowlists can restore built-in tools even when defaults are
disabled. Select only `guest_*` operations so removing the extension leaves
no matching native tool. Test this with `CORE_MISSING_ROUTER=1` in the
isolated Core lab before any rollout.

Herdsman 0.63.0 provisions `delegate_work` under
`<agentDir>/pi-herdsman/worktrees/<assignment-id>`. Gondolin requires
`/workspace/<mission>` and descendants. Block Direct admission until a
trusted placement mechanism is qualified. Never mount the profile in a VM:
it contains provider credentials and unrelated sessions.

The Chief session selects `openai/gpt-6.3-astra:high`. The other five roles
declare their model in frontmatter. Only use the mixed-provider team after
checking the project's data policy and both subscriptions. A Manager sees
project context before it can delegate, so eligibility must be checked before
launch. Keep the historical OpenAI team available for rollback.

## Forge ownership

| Step | Direct | Sortie |
| --- | --- | --- |
| Requirements, criteria, route | Chief | Chief |
| Ticket and dependencies | Manager | Manager, then one handoff |
| Dispatch | Manager | Sortie after claim |
| Branch and checkout | One per issue | Reuse the claimed assignment |
| Delivery | Managed Lead and specialists | Same team |
| Push, PR and CI | Managed Lead | Lead via Sortie publisher |
| Merge and cleanup | Authorized automation | Authorized automation |
| Check closure and release | Manager | Manager |
| Functional test | Human after merge | Human after merge |

The same team implements both routes. Sortie owns scheduling and coordinates
one assignment after `sortie-ready`; the existing ACP worker cannot yet
dispatch this team. Merge only the independently reviewed revision after
CI and forge requirements pass. Send functional feedback to the Chief for
a linked iteration. Keep the historical team's approval contract unchanged.

The optional lab settings in `delegation.json` enable fresh delegation to
Sol High after a confirmed Neon failure. Merge them into a disposable
Herdsman configuration only. Overrides are global across controllers, so
the allowlist alone cannot limit this capability to the Developer. The
Lead must confirm termination and reconcile work before assigning a retry.
There is no automatic timeout monitor in these files.

`forge_issue` and `validate_change` are reserved tool names. Missing tools
must block the corresponding writes or independent execution. Require CI
evidence for the Reviewer. Do not grant a general shell as a substitute.
The Developer's shell remains write-capable; role instructions alone cannot
enforce exclusive publication by the Lead. Verify credential separation,
worktree placement, tracking and cleanup before production. GitLab writes
and a Pi-based Sortie worker still require separate qualification.
