// Offline qualification of exported evidence, not an authorization service.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const sha = value => typeof value === "string" && /^[0-9a-f]{40}$/.test(value);
const number = value => Number.isSafeInteger(value) && value > 0;
const requireThat = (ok, message) => { if (!ok) throw Error(message); };

export function verify({ issues, release }) {
  requireThat(Array.isArray(issues) && issues.length, "Missing issue records");
  const ids = new Set(), branches = new Set(), prs = new Set(), accepted = new Set();
  function register(record) {
    const { issue, branch, pr, head, target, approval } = record;
    requireThat(typeof branch === "string" && branch && branch !== target &&
      typeof target === "string" && target && number(pr) && sha(head), `Invalid mapping #${issue}`);
    requireThat(!branches.has(branch) && !prs.has(pr), `Consolidated delivery #${issue}`);
    branches.add(branch);
    prs.add(pr);
    requireThat(approval?.pr === pr && approval.head === head && approval.target === target,
      `Missing or stale approval #${issue}`);
    requireThat(sha(record.merged) && record.accepted === true, `Unaccepted #${issue}`);
    for (const key of ["review", "qa", "security", "docs"]) {
      requireThat(record.evidence?.[key] === head, `Missing ${key} on final head #${issue}`);
    }
    requireThat(record.evidence.ci === head ||
      (record.evidence.ci === "not-applicable" && record.requiredChecks === 0), `CI #${issue}`);
    const cleanup = record.cleanup;
    if (cleanup?.removed) {
      requireThat(cleanup.head === head && cleanup.clean === true && cleanup.protected === false &&
        cleanup.active === false && cleanup.integrated === true &&
        cleanup.remoteAbsent === true && cleanup.localAbsent === true &&
        cleanup.worktreeAbsent === true, `Unsafe cleanup #${issue}`);
    } else {
      requireThat(typeof cleanup?.retainedReason === "string" && cleanup.retainedReason.trim(),
        `Unexplained retained branch #${issue}`);
    }
  }
  for (const record of issues) {
    const { issue, state } = record;
    requireThat(number(issue) && !ids.has(issue), `Duplicate or invalid issue #${issue}`);
    ids.add(issue);
    if (state === "blocked" || state === "deferred") {
      requireThat(record.open === true && !record.cleanup?.removed, `Premature closure #${issue}`);
      continue;
    }
    if (state === "not_planned") {
      requireThat(record.abandoned === true && record.open === false && record.comment,
        `Unverified abandonment #${issue}`);
      continue;
    }
    requireThat(state === "completed" && record.open === false, `Unknown outcome #${issue}`);
    for (const dependency of record.requires ?? []) {
      requireThat(accepted.has(dependency), `Dependency #${dependency} must be accepted before #${issue}`);
    }
    register(record);
    accepted.add(issue);
  }
  if (release) {
    requireThat(number(release.issue) && !ids.has(release.issue), "Missing independent release issue");
    register(release);
    requireThat(release.metadataOnly === true && release.published === release.merged &&
      release.tag && release.includes?.length && release.includes.every(id => accepted.has(id)),
    "Unqualified release");
  }
  return { accepted: [...accepted], branches: [...branches], prs: [...prs] };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(verify(JSON.parse(readFileSync(process.argv[2], "utf8")))));
}
