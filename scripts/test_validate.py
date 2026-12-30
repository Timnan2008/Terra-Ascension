"""Regression tests for malformed distribution metadata."""

import copy
import json
import tomllib
import unittest

import validate


class ValidatePackTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.files = validate.repository_files()
        cls.baseline = {
            name: tomllib.loads((validate.ROOT / name).read_text(encoding="utf-8"))
            for name in cls.files if name.endswith(".toml")
        }

    def setUp(self):
        validate.ERRORS.clear()
        self.parsed = copy.deepcopy(self.baseline)

    def assert_rejected(self, diagnostic):
        validate.check_pack(self.parsed, self.files)
        self.assertTrue(any(diagnostic in error for error in validate.ERRORS), validate.ERRORS)

    def test_invalid_versions_table(self):
        self.parsed["pack.toml"]["versions"] = []
        self.assert_rejected("versions must be a table")

    def test_missing_index_hash_format(self):
        del self.parsed["index.toml"]["hash-format"]
        self.assert_rejected("Project index must use sha256")

    def test_noncanonical_index_path(self):
        self.parsed["index.toml"]["files"].append({"file": "config//sample.json"})
        self.assert_rejected("Unsafe index path")

    def test_case_collision_in_index(self):
        entries = self.parsed["index.toml"]["files"]
        entries.append({"file": entries[0]["file"].upper()})
        self.assert_rejected("case-insensitive filesystem")

    def client_mod_metadata(self):
        return [
            meta for name, meta in self.parsed.items()
            if name.endswith(".pw.toml") and meta.get("side") in ("client", "both")
        ]

    def test_jar_filename_cannot_use_path(self):
        self.client_mod_metadata()[0]["filename"] = "../mod.jar"
        self.assert_rejected("Expected a bare JAR filename")

    def test_duplicate_client_jar(self):
        first, second = self.client_mod_metadata()[:2]
        first["filename"] = second["filename"]
        self.assert_rejected("Duplicate client JAR destination")

    def test_backups_are_excluded_from_distribution(self):
        for suffix in (".bak", ".backup", ".orig", ".rej", ".swp", "~"):
            with self.subTest(suffix=suffix):
                self.assertFalse(validate.in_pack("config/example.toml" + suffix))
        self.assertTrue(validate.in_pack("config/example.toml"))

    def test_ie_machine_multipliers_match_the_template(self):
        validate.check_ie_machine_config(self.parsed)
        self.assertEqual(validate.ERRORS, [])

    def test_ie_machine_mismatch_in_shared_config_is_rejected(self):
        machines = self.parsed["config/immersiveengineering-server.toml"]["machines"]
        machines["metal_press"]["energyModifier"] = 1.0
        validate.check_ie_machine_config(self.parsed)
        self.assertTrue(any("metal_press.energyModifier" in error for error in validate.ERRORS))

    def test_duplicate_resource_json_key(self):
        with self.assertRaisesRegex(ValueError, "duplicate JSON key"):
            json.loads('{"key":1,"key":2}', object_pairs_hook=validate.json_object)


if __name__ == "__main__":
    unittest.main()
