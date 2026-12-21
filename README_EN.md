# Terra Ascension

> **From Five Hearts to Infinity.**
>
> Logo placeholder: original project artwork will be added later.

[简体中文](README.md) · [Codex handoff](docs/CODEX_HANDOFF.md) · [Development](docs/DEVELOPMENT.md)

Terra Ascension is a long-term survival and industrial progression Minecraft modpack project, developed by two contributors using GitHub and OpenAI Codex.

**Repository initialization only: this is not yet a playable modpack. No releases, downloads, gameplay scripts or compatibility guarantees are provided.** The primary documentation is in Simplified Chinese.

## Planned experience

Begin with five hearts, develop Tinkers' Construct tools and metallurgy, gain maximum health through food diversity, and build an automated industrial civilization. Mining speed must not be intentionally reduced. Early ordinary monsters should remain manageable, with bounded world-age scaling and milestone-driven threats later on.

Space exploration enters the automation era. Discovering alien technology triggers a persistent server-wide first-contact event; elapsed days alone must never start an alien invasion. The final objective is crafting all four Infinity Armor pieces from Avaritia or a verified compatible implementation.

Create and all Create addons are excluded. Modern Industrialization must not be mandatory.

## Progression

| Era | Focus |
| --- | --- |
| 0 — Primitive Survival | Food, shelter and Tinkers' Construct tools |
| 1 — Metallurgy | Copper, bronze, iron, alloys and smelting |
| 2 — Industrial Revolution | Immersive Engineering, steel and basic power |
| 3 — Electrification | Mekanism, chemistry, industrial farming and fictional defenses |
| 4 — Automation | AE2, Industrial Foregoing, automated crafting and space access |
| 5 — First Contact | Alien technology discovery and world-wide invasion state |
| 6 — Matter Engineering | Antimatter, neutronium, singularities and alien materials |
| 7 — Infinity | Craft the complete Infinity Armor set |

All mod choices are candidates until dependency and runtime checks are recorded.

## Baseline

- Minecraft **1.21.1**, **NeoForge**, **Java 21**.
- NeoForge **21.1.172** is an initial metadata pin, verified against [official metadata](https://maven.neoforged.net/releases/net/neoforged/neoforge/21.1.172/neoforge-21.1.172-moddev-config.json). Core mods may require a newer version; runtime compatibility remains untested.
- KubeJS and FTB Quests are planned; versions are unresolved.
- Packwiz metadata lives at the repository root. Third-party mod JARs are not committed.
- Windows and macOS contributors share Git-based workflows; dedicated-server testing is required before gameplay claims.
- Python 3.11+ runs the repository checks, independently of Java.

## Contributing

Read [AGENTS.md](AGENTS.md), [CONTRIBUTING.md](CONTRIBUTING.md) and the [handoff guide](docs/CODEX_HANDOFF.md). Before the initialization PR is merged, check out `chore/project-initialization`; afterward use the documented `dev` → feature branch → PR workflow.

The [roadmap](docs/ROADMAP.md) starts with compatibility verification, followed by survival, food and health, monster scaling, industry, automation, space, invasions, the Infinity endgame, multiplayer optimization and release.

## Screenshots

Placeholder. Actual in-game screenshots will be added after the first playable prototype.

## License

The project license has not been selected. There is no `LICENSE` yet. Third-party mods and assets retain their own licenses.
