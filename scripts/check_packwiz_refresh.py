"""Check Packwiz reproducibility in an isolated copy of Git-visible pack files."""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import tempfile
import tomllib
from pathlib import Path

from validate import PACK_ROOTS, ROOT, repository_files

MANIFESTS = ("pack.toml", "index.toml")
REQUIRED = (*MANIFESTS, ".packwizignore")


def find_packwiz(explicit: Path | None) -> Path:
    if explicit is not None:
        return explicit.expanduser().resolve(strict=True)

    binary = ROOT / "tools/bin" / ("packwiz.exe" if os.name == "nt" else "packwiz")
    if binary.is_file():
        return binary

    installed = shutil.which("packwiz")
    if installed is None:
        raise FileNotFoundError("Packwiz not found. Use --packwiz, tools/bin, or PATH.")
    return Path(installed).resolve()


def copy_snapshot(destination: Path) -> None:
    for name in repository_files():
        if name not in REQUIRED and name.split("/", 1)[0] not in PACK_ROOTS:
            continue
        source = ROOT / name
        if source.is_symlink() or not source.resolve().is_relative_to(ROOT):
            raise ValueError(f"Cannot copy a symlink or external file into the pack snapshot: {name}")
        target = destination / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)


def describe_mod_metadata(snapshot: Path, entries: list[dict]) -> None:
    mods = []
    for entry in entries:
        if not entry.get("metafile"):
            continue
        name = entry["file"]
        with (snapshot / name).open("rb") as metadata:
            mods.append((name, tomllib.load(metadata)))

    for side in ("client", "server"):
        selected = [(name, metadata) for name, metadata in mods if metadata["side"] in (side, "both")]
        print(f"{side}: {len(selected)} mods")
        for provider in ("curseforge", "modrinth"):
            missing = [name for name, metadata in selected if provider not in metadata.get("update", {})]
            if not missing:
                continue
            detail = f" ({', '.join(missing)})" if len(missing) <= 5 else ""
            print(f"  {provider}: {len(missing)} without platform metadata{detail}")


def check_refresh(binary: Path) -> int:
    cache = ROOT / "tools/cache"
    cache.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="packwiz-check-", dir=cache) as directory:
        snapshot = Path(directory)
        copy_snapshot(snapshot)
        subprocess.run(
            [str(binary), "--config", str(snapshot / ".local-packwiz.toml"),
             "--cache", str(snapshot / ".cache"), "refresh"],
            cwd=snapshot,
            check=True,
        )
        stale = [name for name in MANIFESTS if (ROOT / name).read_bytes() != (snapshot / name).read_bytes()]
        if stale:
            print("FAIL: Packwiz would change " + ", ".join(stale))
            print("Review the working copy and run packwiz refresh from the repository root.")
            return 1
        with (snapshot / "index.toml").open("rb") as index:
            entries = tomllib.load(index)["files"]
        print(f"PASS: clean snapshot reproduces both manifests ({len(entries)} indexed files).")
        describe_mod_metadata(snapshot, entries)
        return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--packwiz", type=Path, help="Path to the locally available Packwiz executable")
    args = parser.parse_args()
    try:
        return check_refresh(find_packwiz(args.packwiz))
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
        print(f"FAIL: {error}")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
