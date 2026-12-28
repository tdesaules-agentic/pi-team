# Pi Team

One Product Owner and six specialists for Pi Herdsman 0.59.2. The Product
Owner extends `orchestrator-lead` and can delegate to all six specialists.
Architect and Tech Leader can each delegate to Developer, Quality Engineer,
Technical Writer and Security Engineer. These four are leaves. The Tech
Leader has all seven mission tools, including shell and file editing.
Its model and thinking level come from the Pi session, not the Markdown
overlay. All specialist definitions use ChatGPT OAuth via Pi's OpenAI
provider. The subscription must support the configured models.

## Local installation

With the rootless `agentic` container running, execute `bash install.sh`.
It checks the profiles against the running image without network access,
then adds missing definitions to the container's persistent Pi profile.
Conflicting files abort installation. To update an existing definition,
review and back it up before removing it and running the installer again.
`bash test.sh` checks definitions without installing them.

From the host, connect with `hdr --remote agentic`. In a new pane:

```sh
cd /workspace/chez-moi
pi
```

The installer fills missing defaults for new sessions: `openai/gpt-6.3-astra`
with high reasoning, `orchestrate` and two delegation levels. Existing choices
take precedence. For a session already in flexible mode, select
`/lead-orchestrate`. Inspect the definitions with
`/herdsman-definitions`. `/lead-flexible` returns to the ordinary Lead.
For another project, start Pi inside its own mission directory.

## Delivery

Use the [issue template](ISSUE.md) for GitHub or GitLab. An issue is the
backlog record, not an instruction to start both execution routes.

- **Direct:** the Product Owner coordinates architecture and technical
  design, development, review, QA, security, docs and final acceptance.
- **Sortie:** only on configured trackers, transfer ownership with
  `sortie-ready`. Do not dispatch the direct team for the same issue.
  Sortie still uses its existing worker until the ACP migration.

The current runtime only exposes scoped GitHub REST reads for `chez-moi`.
Issue writes, GitLab operations, approvals and merges need separate forge
access. Until available, the Product Owner supplies drafts for the user.
Internal review does not satisfy protected-branch approval requirements.
Shell and file restrictions in prompts are working agreements, not OS
permissions. Trusted project definitions can override global profiles.
