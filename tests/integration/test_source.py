"""Check the tracked payload and version rules without credentials or network."""
import io
from pathlib import Path
import subprocess
import tarfile
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[2]


def git(directory, *args):
    return subprocess.check_output(["git", "-c", f"safe.directory={directory}", "-C", directory, *args])


class SourcePackage(unittest.TestCase):
    def test_source_archive(self):
        raw = git(ROOT, "archive", "--format=tar", "HEAD")
        with tarfile.open(fileobj=io.BytesIO(raw)) as archive:
            names = set(archive.getnames())
            required = {
                "install.sh", "open-chief.mjs", "test.sh", "tests/profiles.mjs",
                "coordinators/_shared.md", "coordinators/chief.md",
                "coordinators/leads/orchestrator-lead.md",
            }
            required.update(f"agents/{p.name}" for p in (ROOT / "agents").glob("*.md"))
            self.assertFalse(required - names)
            for entry in archive:
                self.assertTrue(entry.isdir() or entry.isfile(), entry.name)
                self.assertNotIn(Path(entry.name).name, {"auth.json", ".env", "settings.json"})
                if entry.name in required:
                    self.assertEqual(archive.extractfile(entry).read(), (ROOT / entry.name).read_bytes())

    def test_semver(self):
        with tempfile.TemporaryDirectory() as repo:
            git(repo, "init", "-q", "-b", "main")
            git(repo, "config", "user.name", "Fixture")
            git(repo, "config", "user.email", "test@example.invalid")
            for subject, version in [
                ("feat(team): initial", "1.0.0"),
                ("fix(team): correct delegation", "1.0.1"),
                ("perf(team): reduce context", "1.0.2"),
                ("feat(team): support another role", "1.1.0"),
                ("feat(team)!: replace the contract", "2.0.0"),
            ]:
                git(repo, "commit", "-q", "--allow-empty", "-m", subject)
                actual = subprocess.check_output(
                    ["git-cliff", "--config", ROOT / "cliff.toml", "--bumped-version"], cwd=repo, text=True
                )
                self.assertEqual(actual.strip(), version)
                git(repo, "tag", "-a", version, "-m", f"Release {version}")
