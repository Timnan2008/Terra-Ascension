"""Offline repository checks. Requires Python 3.11+ and Git; no third-party packages."""

from __future__ import annotations

import hashlib
import json
import re
import subprocess
import sys
import tomllib
import unicodedata
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
PACK_ROOTS = {"config", "defaultconfigs", "kubejs", "resourcepacks", "mods"}
TEXT_SUFFIXES = {".md", ".toml", ".py", ".yml", ".yaml", ".json", ".js"}
TEXT_NAMES = {".gitignore", ".gitattributes", ".packwizignore", ".editorconfig"}
EXCLUDED_DIRS = {"logs", ".cache", "exported", "probe"}
EXCLUDED_PACK_SUFFIXES = (
    ".log", ".tmp", ".bak", ".backup", ".orig", ".rej", ".swp", "~",
    ".jar", ".jar.disabled", ".pre_performance_backup",
)
DOWNLOAD_HEX_LENGTHS = {"md5": 32, "sha1": 40, "sha256": 64, "sha512": 128}
ERRORS: list[str] = []


def check(condition: bool, message: str) -> None:
    if not condition:
        ERRORS.append(message)


def repository_files() -> list[str]:
    result = subprocess.run(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
        cwd=ROOT,
        check=True,
        capture_output=True,
    )
    return sorted(set(result.stdout.decode("utf-8").strip("\0").split("\0")) - {""})


def in_pack(name: str) -> bool:
    """Project distribution policy; official packwiz refresh still owns the index."""
    path = PurePosixPath(name)
    return (
        bool(path.parts)
        and path.parts[0] in PACK_ROOTS
        and path.name not in {"README.md", ".gitkeep", ".DS_Store", "Thumbs.db"}
        and not EXCLUDED_DIRS.intersection(path.parts)
        and not name.endswith(EXCLUDED_PACK_SUFFIXES)
        and not (
            path.parts[:2] == ("config", "inventoryprofilesnext")
            and (
                path.name == "villager-trading-config-v2.json"
                or path.name.endswith("-villager-trading-config-v2.json")
            )
        )
    )


def check_markdown(path: Path, content: str) -> None:
    fence: str | None = None
    for number, line in enumerate(content.splitlines(), 1):
        marker = re.match(r"^\s*(`{3,}|~{3,})", line)
        if marker:
            current = marker.group(1)
            if fence is None:
                fence = current
            elif current[0] == fence[0] and len(current) >= len(fence):
                fence = None
            continue
        if fence is not None:
            continue
        for target in re.findall(r"\[[^\]]*\]\(([^)]+)\)", line):
            target = target.strip().strip("<>")
            parsed = urlsplit(target)
            if parsed.scheme or parsed.netloc or not parsed.path:
                continue
            linked = (path.parent / unquote(parsed.path)).resolve()
            check(linked.is_relative_to(ROOT), f"{path.relative_to(ROOT)}:{number}: link leaves repository")
            check(linked.exists(), f"{path.relative_to(ROOT)}:{number}: missing link target {target}")
    check(fence is None, f"{path.relative_to(ROOT)}: unclosed Markdown fence")


def valid_download_hash(hash_format: object, value: object) -> bool:
    if not isinstance(hash_format, str) or not isinstance(value, str):
        return False
    if hash_format == "murmur2":
        if not re.fullmatch(r"[0-9]+", value):
            return False
        digits = value.lstrip("0")
        return len(digits) < 10 or len(digits) == 10 and digits <= "4294967295"
    length = DOWNLOAD_HEX_LENGTHS.get(hash_format)
    return length is not None and len(value) == length and re.fullmatch(r"[0-9a-fA-F]+", value) is not None


def check_download_metadata(name: str, metadata: dict) -> None:
    download = metadata.get("download")
    if not isinstance(download, dict) or not download:
        ERRORS.append(f"Missing download metadata: {name}")
        return
    hash_format = download.get("hash-format")
    check(valid_download_hash(hash_format, download.get("hash")),
          f"Invalid download hash or hash-format: {name} ({hash_format!r})")

    updates = metadata.get("update", {})
    if not isinstance(updates, dict):
        ERRORS.append(f"Expected an update metadata table: {name}")
        return
    mode = download.get("mode")
    for provider in ("curseforge", "modrinth"):
        # URL downloads may also declare a platform updater. A platform-specific
        # mode requires the corresponding table even when no update table exists.
        if provider not in updates and mode != f"metadata:{provider}":
            continue
        platform = updates.get(provider)
        if not isinstance(platform, dict):
            ERRORS.append(f"Expected an update.{provider} table: {name}")
            continue
        if provider == "curseforge":
            for field in ("project-id", "file-id"):
                value = platform.get(field)
                check(type(value) is int and 0 < value <= 0xFFFFFFFF,
                      f"Expected a positive 32-bit integer for update.{provider}.{field}: {name}")
        else:
            for field in ("mod-id", "version"):
                value = platform.get(field)
                check(isinstance(value, str) and bool(value.strip()),
                      f"Expected a nonempty string for update.{provider}.{field}: {name}")


def json_object(pairs: list[tuple[str, object]]) -> dict[str, object]:
    result: dict[str, object] = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate JSON key {key!r}")
        result[key] = value
    return result


def check_pack(toml_files: dict[str, dict], files: list[str]) -> None:
    pack = toml_files.get("pack.toml")
    index = toml_files.get("index.toml")
    if pack is None or index is None:
        ERRORS.append("pack.toml and index.toml must both parse successfully")
        return
    check(pack.get("name") == "Terra Ascension", "Unexpected pack name")
    check(pack.get("pack-format") == "packwiz:1.1.0", "Unexpected pack format")
    versions = pack.get("versions")
    if not isinstance(versions, dict):
        ERRORS.append("pack.toml versions must be a table")
        return
    check(versions.get("minecraft") == "1.21.1", "Minecraft must remain 1.21.1")
    check(versions.get("neoforge") == "21.1.268", "NeoForge must remain 21.1.268")
    check(not {"forge", "fabric", "quilt"}.intersection(versions), "Do not mix loaders")
    reference = pack.get("index")
    if not isinstance(reference, dict):
        ERRORS.append("pack.toml index must be a table")
        return
    check(reference.get("file") == "index.toml", "Index must stay at repository root")
    check(reference.get("hash-format") == "sha256", "Project index reference must use sha256")
    check(reference.get("hash") == hashlib.sha256((ROOT / "index.toml").read_bytes()).hexdigest(), "Stale pack.toml index hash; run packwiz refresh")
    index_hash_format = index.get("hash-format")
    check(index_hash_format == "sha256", "Project index must use sha256")

    entries = index.get("files", [])
    if not isinstance(entries, list):
        ERRORS.append("index.toml files must be an array")
        return
    known_files = set(files)
    seen: set[str] = set()
    portable_paths: dict[str, str] = {}
    mod_destinations: dict[tuple[str, str], str] = {}
    for entry in entries:
        if not isinstance(entry, dict) or not isinstance(entry.get("file"), str):
            ERRORS.append("Invalid index entry")
            continue
        name = entry["file"]
        relative = PurePosixPath(name)
        safe = (
            bool(relative.parts) and not relative.is_absolute() and ".." not in relative.parts
            and relative.as_posix() == name and "\\" not in name and ":" not in name
            and all(part == part.rstrip(" .") for part in relative.parts)
        )
        check(safe, f"Unsafe index path: {name}")
        if not safe:
            continue
        check(name not in seen, f"Duplicate index path: {name}")
        seen.add(name)
        portable = unicodedata.normalize("NFC", name).casefold()
        previous = portable_paths.setdefault(portable, name)
        check(previous == name, f"Pack paths collide on a case-insensitive filesystem: {previous} and {name}")
        check(in_pack(name), f"Non-distributable file in index: {name}")
        check(name in known_files, f"Indexed file is not tracked or available for Git: {name}")
        path = ROOT / name
        if not path.is_file() or not path.resolve().is_relative_to(ROOT):
            ERRORS.append(f"Missing or external indexed file: {name}")
            continue
        check(entry.get("hash-format", index_hash_format) == "sha256", f"Expected sha256 index entry: {name}")
        check(entry.get("hash") == hashlib.sha256(path.read_bytes()).hexdigest(), f"Stale index hash: {name}")
        check(bool(entry.get("metafile", False)) == name.endswith(".pw.toml"), f"Incorrect metafile flag: {name}")
        if name.endswith(".pw.toml"):
            metadata = toml_files.get(name, {})
            side = metadata.get("side")
            filename = metadata.get("filename")
            valid_side = side in ("client", "server", "both")
            valid_name = (
                isinstance(filename, str) and filename.lower().endswith(".jar")
                and filename == filename.strip(" .") and bool(filename[:-4])
                and not any(char in filename for char in '/\\:*?"<>|')
            )
            check(valid_side, f"Record explicit side: {name}")
            check(bool(metadata.get("name")), f"Missing mod name: {name}")
            check(valid_name, f"Expected a bare JAR filename: {name}")
            if valid_side and valid_name:
                platforms = ("client", "server") if side == "both" else (side,)
                jar = unicodedata.normalize("NFC", filename).casefold()
                for platform in platforms:
                    previous = mod_destinations.setdefault((platform, jar), name)
                    check(previous == name, f"Duplicate {platform} JAR destination: {previous} and {name}")
            check_download_metadata(name, metadata)
    expected = {name for name in files if in_pack(name)}
    check(seen == expected, f"Index/content mismatch: missing={sorted(expected - seen)}, extra={sorted(seen - expected)}")


def check_solcarrot_config(toml_files: dict[str, dict]) -> None:
    shared = toml_files.get("config/solcarrot-server.toml")
    template = toml_files.get("defaultconfigs/solcarrot-server.toml")
    if shared is None or template is None:
        ERRORS.append("SOL Carrot requires a shared server config and a default template")
        return

    for section, expected_settings in template.items():
        actual_settings = shared.get(section)
        if not isinstance(expected_settings, dict) or not isinstance(actual_settings, dict):
            ERRORS.append(f"SOL Carrot section must be a table in both configs: {section}")
            continue

        for key, expected in expected_settings.items():
            actual = actual_settings.get(key)
            check(type(actual) is type(expected) and actual == expected,
                  f"SOL Carrot setting differs between shared config and template: {section}.{key}")

    milestones = template.get("milestones")
    base_hearts = milestones.get("baseHearts") if isinstance(milestones, dict) else None
    check(type(base_hearts) is int and base_hearts == 5, "SOL Carrot T0 must start at five hearts")


def check_ie_machine_config(toml_files: dict[str, dict]) -> None:
    shared = toml_files.get("config/immersiveengineering-server.toml", {}).get("machines")
    template = toml_files.get("defaultconfigs/immersiveengineering-server.toml", {}).get("machines")
    if not isinstance(shared, dict) or not isinstance(template, dict) or not template:
        ERRORS.append("Immersive Engineering requires machine settings in both server configs")
        return
    for name, settings in template.items():
        current = shared.get(name)
        if not isinstance(settings, dict) or not isinstance(current, dict):
            ERRORS.append(f"Immersive Engineering machine must be a table in both configs: {name}")
            continue
        for key in ("energyModifier", "timeModifier"):
            expected = settings.get(key)
            actual = current.get(key)
            check(type(expected) in (int, float) and type(actual) in (int, float) and actual == expected,
                  f"Immersive Engineering setting differs between shared config and template: {name}.{key}")


def main() -> int:
    files = repository_files()
    parsed_toml: dict[str, dict] = {}
    markdown_count = 0
    for name in files:
        path = ROOT / name
        check(not name.endswith((".jar", ".jar.disabled", ".mrpack")), f"Binary mod/export must not be committed: {name}")
        check(not {"saves", "logs", "crash-reports", "node_modules", ".gradle"}.intersection(path.relative_to(ROOT).parts), f"Runtime/build file tracked: {name}")
        if not path.is_file():
            ERRORS.append(f"Tracked file missing: {name}")
            continue
        if path.suffix not in TEXT_SUFFIXES and path.name not in TEXT_NAMES:
            continue
        try:
            raw = path.read_bytes()
            content = raw.decode("utf-8")
            check(not raw.startswith(b"\xef\xbb\xbf"), f"UTF-8 BOM: {name}")
            check(b"\r" not in raw, f"Use LF line endings: {name}")
            check(not raw or raw.endswith(b"\n"), f"Missing final newline: {name}")
            check(all(line == line.rstrip() for line in content.splitlines()), f"Trailing whitespace: {name}")
            if path.suffix == ".md":
                markdown_count += 1
                check_markdown(path, content)
            elif path.suffix == ".toml":
                parsed_toml[name] = tomllib.loads(content)
            elif path.suffix == ".json" and name.startswith(("kubejs/assets/", "kubejs/data/")):
                json.loads(content, object_pairs_hook=json_object)
        except (UnicodeError, tomllib.TOMLDecodeError, ValueError) as exc:
            ERRORS.append(f"{name}: {exc}")
    check_pack(parsed_toml, files)
    check_solcarrot_config(parsed_toml)
    check_ie_machine_config(parsed_toml)
    if ERRORS:
        for error in ERRORS:
            print(f"ERROR: {error}")
        return 1
    print(f"PASS: {len(files)} repository files, {markdown_count} Markdown files, {len(parsed_toml)} TOML files; Packwiz index is consistent.")
    print("Scope: offline static checks only; no Packwiz CLI, YAML schema, external-link or Minecraft runtime validation.")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, subprocess.CalledProcessError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(1)
