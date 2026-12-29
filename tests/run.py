"""Portable source contract for the catalog's offline test runner."""
import unittest
from pathlib import Path

import yaml


ROOT = Path(__file__).resolve().parents[1]
READ = {"read", "ls", "find", "grep"}
WRITE = READ | {"edit", "write"}
ALL = WRITE | {"bash"}
SPECIALISTS = {
    "architect": READ,
    "developer": ALL,
    "quality-engineer": ALL,
    "security-engineer": READ,
    "tech-leader": ALL,
    "technical-writer": WRITE,
}


def profile(path):
    source = (ROOT / path).read_text()
    start, header, body = source.split("---\n", 2)
    if start or not body.strip():
        raise ValueError(f"invalid profile: {path}")
    return yaml.safe_load(header)


class TeamContract(unittest.TestCase):
    def test_coordinators(self):
        chief = profile("coordinators/chief.md")
        lead = profile("coordinators/leads/orchestrator-lead.md")
        shared = profile("coordinators/_shared.md")
        self.assertEqual(chief["tools"], [])
        self.assertEqual(chief["agents"], [])
        self.assertEqual(lead["name"], "orchestrator-lead")
        self.assertCountEqual(lead["agents"], SPECIALISTS.keys())
        self.assertTrue({"list_agents", "delegate_agent", "message_chief"} <= set(lead["tools"]))
        self.assertFalse({"edit", "write"} & set(lead["tools"]))
        for definition in (chief, lead, shared):
            self.assertEqual(definition["bodyMode"], "append")

    def test_specialists(self):
        paths = sorted((ROOT / "agents").iterdir())
        self.assertCountEqual([p.name for p in paths], [f"{name}.md" for name in SPECIALISTS])
        leads = {"architect", "tech-leader"}
        for path in paths:
            with self.subTest(role=path.stem):
                role = profile(path)
                self.assertEqual(role["name"], path.stem)
                self.assertCountEqual(role["tools"], SPECIALISTS[path.stem])
                children = set(SPECIALISTS) - leads if path.stem in leads else set()
                self.assertCountEqual(role["agents"], children)
                self.assertTrue(role["noExtensions"])
                self.assertFalse(role["inheritAncestorContext"])
                self.assertFalse(role["inheritGlobalContext"])
                self.assertTrue(role["inheritProjectContext"])
                self.assertRegex(role["model"], r"^openai/gpt-[\w.-]+$")
                self.assertIn(role["thinking"], {"medium", "high", "xhigh"})


if __name__ == "__main__":
    unittest.main(verbosity=2)
