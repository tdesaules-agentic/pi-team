# Core qualification profiles

These are opt-in laboratory sources for issue #9. `install.sh` continues
to deploy the historical Herdr team. Use a disposable Core home with no
credentials and a synthetic repository. Never overlay a production home.
Run `bash tests/core-profiles.sh` with the `agentic-runtime` Core lab image
to check definition resolution and launch flags. This does not exercise OAuth,
tool execution, Manager recovery or end-to-end delegation.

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
| Branch and checkout | Manager via `delegate_work` | Worker |
| Delivery | Managed Lead with Architect, Developer and Reviewer | Worker |
| Push, PR, CI and corrections | Managed Lead | Worker under Sortie policy |
| Merge approval | Human via Chief | Human via Chief |
| Merge and cleanup | Authorized Lead or operator | Sortie policy |
| Check closure and release | Manager | Manager |

Approval applies to the reviewed head and target only. The Manager verifies
the outcome and reports to the Chief. Use an authorized operator if the
Lead has already settled or the worker cannot perform cleanup.

`forge_issue` and `validate_change` are reserved tool names. Missing tools
must block the corresponding writes or independent execution. Require CI
evidence for the Reviewer. Do not grant a general shell as a substitute.
The Developer's shell remains write-capable; role instructions alone cannot
enforce exclusive publication by the Lead. Verify credential separation,
worktree placement, tracking and cleanup before production. GitLab writes
and a Pi-based Sortie worker still require separate qualification.
