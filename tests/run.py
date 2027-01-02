"""Portable source contract for the catalog's offline test runner."""
import json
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
    def test_core_candidate(self):
        chief = profile("core/coordinators/chief.md")
        manager = profile("core/coordinators/managers/manager.md")
        lead = profile("core/coordinators/leads/managed-lead.md")
        self.assertEqual((manager["model"], manager["thinking"]),
                         ("google-ai-ultra/gemini-4-neon", "high"))
        for name, model in (("developer", "neon"), ("reviewer", "carbon"),
                            ("architect", "carbon")):
            role = profile(f"core/agents/{name}.md")
            self.assertEqual((role["model"], role["thinking"]),
                             (f"google-ai-ultra/gemini-4-{model}", "high"))
        self.assertEqual(json.loads((ROOT / "core/delegation.json").read_text()), {
            "allowAgentModelOverrides": True,
            "allowedAgentModels": ["openai/gpt-6.2-sol"],
        })
        self.assertNotIn("model", chief)
        self.assertEqual(chief["tools"], [])
        self.assertEqual(manager["agents"], [])
        guest_read = {f"guest_{name}" for name in READ}
        self.assertCountEqual(manager["tools"], guest_read | {"forge_issue"})
        self.assertFalse({"guest_edit", "guest_write"}.intersection(lead["tools"]))
        roles = {"architect": guest_read, "developer": {f"guest_{name}" for name in ALL},
                 "reviewer": guest_read | {"validate_change"}}
        self.assertCountEqual(lead["agents"], roles)
        self.assertCountEqual((ROOT / "core/agents").glob("*.md"),
                              [ROOT / f"core/agents/{name}.md" for name in roles])
        for definition in (chief, manager, lead, profile("core/coordinators/_shared.md")):
            self.assertEqual(definition["bodyMode"], "append")
        for name, tools in roles.items():
            role = profile(f"core/agents/{name}.md")
            self.assertEqual(role["agents"], [])
            self.assertCountEqual(role["tools"], tools)
            self.assertFalse(role["inheritAncestorContext"])
            self.assertFalse(role["inheritGlobalContext"])
            self.assertTrue(role["noSkills"])
        for role in [manager, lead, *(profile(f"core/agents/{n}.md") for n in roles)]:
            self.assertTrue(role["noBuiltinTools"])
            self.assertTrue(role["noExtensions"])
            self.assertFalse(ALL.intersection(role["tools"]))
            self.assertEqual(role["extensions"], ["/opt/pi/runtime/guest-tools.mjs"])
            if role["model"] == "google-ai-ultra/gemini-4-carbon":
                self.assertIn(role["thinking"], {"low", "medium", "high"})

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
