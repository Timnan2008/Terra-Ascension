"""Keep authored Tinkers materials at least as strong as their source gear.

Run this when the pinned Neo Tinkers or Mekanism version changes. The mod JAR
and generated Mekanism config are local inputs; neither is distributed here.
"""

from __future__ import annotations

import io
import json
import tomllib
import zipfile
import argparse
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
STATS = ROOT / "kubejs/data/tconstruct/tinkering/materials/stats"
MEKANISM = ROOT / "config/Mekanism/tools-materials-startup.toml"

# Verified with javap against Ender IO 8.2.15-beta (DarkSteelTiers) and
# Eternal Starlight 0.9.2-hotfix (ESItemTiers, ESArmorMaterials, ESItems).
OTHER_GEAR_FLOORS = {
    "dark_steel": {"tconstruct:head": {"durability": 2000, "mining_speed": 8, "melee_attack": 3}},
    "deepsilver": {
        "tconstruct:head": {"durability": 800, "mining_speed": 12, "melee_attack": 2},
        "tconstruct:plating_boots": {"armor": 2, "durability": 390, "knockback_resistance": 0.2},
        "tconstruct:plating_leggings": {"armor": 5, "durability": 450, "knockback_resistance": 0.2},
        "tconstruct:plating_chestplate": {"armor": 6, "durability": 480, "knockback_resistance": 0.2},
        "tconstruct:plating_helmet": {"armor": 2, "durability": 330, "knockback_resistance": 0.2},
    },
    "unrealium": {
        "tconstruct:head": {"durability": 1200, "mining_speed": 15, "melee_attack": 4},
        "tconstruct:plating_boots": {"armor": 3},
        "tconstruct:plating_leggings": {"armor": 6},
        "tconstruct:plating_chestplate": {"armor": 8},
        "tconstruct:plating_helmet": {"armor": 3},
    },
}

def floor_stats(target: dict, baseline: dict) -> bool:
    changed = False
    for stat, values in baseline.items():
        if stat not in target:
            continue
        for key, value in values.items():
            if not isinstance(value, (int, float)) or isinstance(value, bool):
                continue
            current = target[stat].get(key)
            if current is None or isinstance(current, (int, float)) and current < value:
                target[stat][key] = value
                changed = True
    return changed


def mekanism_floor(name: str, target: dict, config: dict) -> bool:
    if name not in config:
        return False
    source = config[name]
    changed = False
    targets = {
        "ToolDurability": ("tconstruct:head", "durability"),
        "Efficiency": ("tconstruct:head", "mining_speed"),
        "AttackDamage": ("tconstruct:head", "melee_attack"),
        "ShieldDurability": ("tconstruct:plating_shield", "durability"),
        "Toughness": (None, "toughness"),
        "KnockbackResistance": (None, "knockback_resistance"),
    }
    for suffix, (stat, key) in targets.items():
        value = source.get(name + suffix)
        if value is None or (name == "refined_obsidian" and suffix == "ToolDurability"):
            continue
        for section in ([stat] if stat else [s for s in target if s.startswith("tconstruct:plating_") and s != "tconstruct:plating_shield"]):
            if section not in target:
                continue
            if target[section].get(key, float("-inf")) < value:
                target[section][key] = value
                changed = True
    pieces = {
        "Boot": "boots",
        "Legging": "leggings",
        "Chestplate": "chestplate",
        "Helmet": "helmet",
    }
    for prefix, piece in pieces.items():
        section = target.get("tconstruct:plating_" + piece)
        if section is None:
            continue
        for suffix, key in (("Durability", "durability"), ("Armor", "armor")):
            value = source.get(name + prefix + suffix)
            if value is not None and section.get(key, float("-inf")) < value:
                section[key] = value
                changed = True
    return changed


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("neo_tinkers_jar", type=Path)
    args = parser.parse_args()
    config = tomllib.loads(MEKANISM.read_text(encoding="utf-8"))["materials"]
    with zipfile.ZipFile(args.neo_tinkers_jar) as outer:
        inner_path = next(n for n in outer.namelist() if "/mod/" in n and n.endswith(".jar"))
        with zipfile.ZipFile(io.BytesIO(outer.read(inner_path))) as mod:
            mod_names = set(mod.namelist())
            for path in sorted(STATS.glob("*.json")):
                document = json.loads(path.read_text(encoding="utf-8"))
                stats = document["stats"]
                changed = False
                mod_path = "data/tconstruct/tinkering/materials/stats/" + path.name
                if mod_path in mod_names:
                    changed |= floor_stats(stats, json.loads(mod.read(mod_path))["stats"])
                changed |= mekanism_floor(path.stem, stats, config)
                changed |= floor_stats(stats, OTHER_GEAR_FLOORS.get(path.stem, {}))
                if path.stem == "refined_obsidian":
                    # Explicit pack target: 2500, even though Mekanism's config is 4096.
                    if stats["tconstruct:head"]["durability"] != 2500:
                        stats["tconstruct:head"]["durability"] = 2500
                        changed = True
                    if stats["tconstruct:limb"]["durability"] < 2500:
                        stats["tconstruct:limb"]["durability"] = 2500
                        changed = True
                if changed:
                    path.write_bytes((json.dumps(document, ensure_ascii=False, indent=2) + "\n").encode("utf-8"))
                    print(path.name)


if __name__ == "__main__":
    main()
