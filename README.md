# Pi Team

One cross-project Chief, a Lead per project and six specialists for Herdsman.
The Chief supervises ordinary project Leads or
an existing Manager, without running project shell commands directly.
Each `orchestrator-lead` can delegate to all six specialists.
Architect and Tech Leader can each delegate to Developer, Quality Engineer,
Technical Writer and Security Engineer. These four are leaves. The Tech
Leader has all seven mission tools, including shell and file editing.
The coordinator model and thinking level come from Pi, not the Markdown
overlay. All specialist definitions use ChatGPT OAuth via Pi's OpenAI
provider. The subscription must support the configured models.

## Local installation

With the rootless `agentic` container running, execute `bash install.sh`.
It checks the profiles against the running image without network access,
then installs the profiles and [shared workflow](coordinators/_shared.md).
The installer tracks managed hashes in `pi-team-managed.json` inside the
persistent Pi profile. It upgrades unchanged definitions and refuses local
edits before overwriting any profile. Back up and reconcile conflicting
files manually. Run only one installer at a time.
`bash test.sh` checks definitions and the actual Lead launch arguments.
`bash tests/delegation.sh` exercises the running image in a disposable
container without network or credentials. A synthetic Pi provider drives
Chief → Lead → six specialists and checks the callable coordination tools.
It does not evaluate model judgment or use the user's subscription.

From the host, run `hdr` with the chezmoi shortcut. The launcher focuses
the current Chief or opens the `Chief` workspace and starts Pi
with `--continue` in `~/.local/share/pi-team`. This is an ordinary working
directory outside `/workspace`, not a Git checkout or a mission VM. Reopening
the workspace does not send a message to an existing conversation.

The status line reports the native role `chief`. The tab and workspace
identify the Chief. If you have explicitly left Chief mode, select
`/chief` to return. To open Herdr without changing focus, use
`herdr --remote agentic`. To work directly with a project Lead in a pane:

```sh
cd /workspace/chez-moi
pi
```

The installer fills missing defaults for new sessions: `openai/gpt-6.3-astra`
with high reasoning, `orchestrate`, `/workspace` and two delegation levels.
Existing choices
take precedence. For a session already in flexible mode, select
`/lead-orchestrate`. Inspect the definitions with
`/herdsman-definitions`. `/lead-flexible` returns to the ordinary Lead.
For another project, start Pi inside its own mission directory.

## Delivery

Use the [issue template](ISSUE.md) for GitHub or GitLab. An issue is the
backlog record, not an instruction to start both execution routes.

- **Direct:** the Chief frames and accepts the feature. Project Leads
  coordinate design, development, review, QA, security and docs. A Manager
  is optional for multiple concurrent assignments in a Git repository.
- **Sortie:** only on configured trackers, transfer ownership with
  `sortie-ready`. Do not dispatch the direct team for the same issue.
  Sortie still uses its existing worker until the ACP migration.

Keep one issue, branch, reviewed head and PR per delivery. Release strategy
belongs to the project. Only a verified, accepted delivery may trigger
bounded cleanup under the approved policy. Use `not_planned` for explicitly
abandoned issues when closure is requested. Preserve deferred work.

The host controls GitHub access for each mission. GitLab authentication
requires separate provisioning; origin discovery alone grants no rights.
If blocked, the Chief reports the exact missing operation.
Internal review does not satisfy protected-branch approval requirements.
Shell and file restrictions in prompts are working agreements, not OS
permissions. Trusted project definitions can override global profiles.

## Source releases

The `development` workflow checks pushes, lints selected files and tests
the portable team definitions and the Git source archive. The native
Herdsman test above and the [live acceptance procedure](ACCEPTANCE.md) are
separate. No model subscription is required in CI.

After integration, dispatch `release` on `main` without inputs. It uses
git-cliff and the repository App to prepare the changelog and annotated
SemVer tag. Only the tag run publishes a GitHub Release after qualification.
Check the `release` job, tag commit and signed evidence before pinning the
GitHub source archive and its compressed SHA-256 in chezmoi. The evidence
tree digest identifies Git contents, not GitHub's gzip encoding.

Configure `BOT_APP_ID` and `BOT_APP_PRIVATE_KEY` for preparation and weekly
`maintenance`. Branch qualification uses read-only repository permissions.
