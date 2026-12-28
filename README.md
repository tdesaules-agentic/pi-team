# Pi Team

One cross-project Product Owner and six specialists for Pi Herdsman 0.62.0.
The Product Owner extends `chief`. It supervises ordinary project Leads or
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
then adds missing definitions to the container's persistent Pi profile.
Conflicting files abort installation. To update an existing definition,
review and back it up before removing it and running the installer again.
`bash test.sh` checks definitions and the actual Lead launch arguments.
`bash tests/delegation.sh` exercises the running image in a disposable
container without network or credentials. A synthetic Pi provider drives
Chief → Lead → six specialists and checks the callable coordination tools.
It does not evaluate model judgment or use the user's subscription.

From the host, run `hdr` with the chezmoi shortcut. The launcher focuses
the current Chief or opens the `product-owner` workspace and starts Pi
with `--continue` in `~/.local/share/pi-team`. This is an ordinary working
directory outside `/workspace`, not a Git checkout or a mission VM. Reopening
the workspace does not send a message to an existing conversation.

The status line reports the native role `chief`. The tab and workspace
identify the Product Owner. If you have explicitly left Chief mode, select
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

- **Direct:** the Product Owner frames and accepts the feature. Project Leads
  coordinate design, development, review, QA, security and docs. A Manager
  is optional for multiple concurrent assignments in a Git repository.
- **Sortie:** only on configured trackers, transfer ownership with
  `sortie-ready`. Do not dispatch the direct team for the same issue.
  Sortie still uses its existing worker until the ACP migration.

The current runtime only exposes scoped GitHub REST reads for `chez-moi`.
Issue writes, GitLab operations, approvals and merges need separate forge
access. Until available, the Product Owner supplies drafts for the user.
Internal review does not satisfy protected-branch approval requirements.
Shell and file restrictions in prompts are working agreements, not OS
permissions. Trusted project definitions can override global profiles.
