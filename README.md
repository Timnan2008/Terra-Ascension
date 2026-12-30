# Terra Ascension

> **From Five Hearts to Infinity.**
>
> Logo 预留：确定视觉设计后添加原创项目标识。

[English](README_EN.md) · [Codex 接手指南](docs/CODEX_HANDOFF.md) · [开发指南](docs/DEVELOPMENT.md) · [路线图](docs/ROADMAP.md)

从五颗心的原始求生，到能够制造整套无尽护甲的工业文明。Terra Ascension 是一个以长期生存、冶金、工业自动化和外星科技为主线的 Minecraft 整合包项目，由两位开发者使用 GitHub 与 OpenAI Codex 协作开发。

**当前已加入 T0 生存基础、T1 冶金和 T2 工业第一版的配置、服务端脚本和 FTB Quests 任务章节，但仍不是经过客户端/独立服务端验证的正式发行版，也没有正式下载包。**

## 玩法目标

- 五颗心开局，通过食物多样性永久提升生命上限。
- 以 Tinkers' Construct 为主要工具和冶金系统，禁用大部分原版工具与武器，但不主动降低原版挖掘速度。
- 早期怪物相对温和；世界时间带来有上限的属性成长，科技里程碑解锁新威胁。
- 从 Neo Tinkers 的冶金走向 Immersive Engineering，再进入 Mekanism、数字仓储与自动化，让工业改善生存体验。
- 自动化时代进入太空；发现外星科技后才触发全服首次接触与入侵。
- 以制作 Avaritia 或兼容实现的完整 Infinity Armor 为最终通关目标。

以上均为**计划设计**。不加入 Create 及其附属；Modern Industrialization 不作为强制科技主线。

## 时代概览

| 时代 | 主题 | 目标 |
| --- | --- | --- |
| 0 | 原始生存 | 工具、稳定食物与栖身地 |
| 1 | 冶金 | 铜、青铜、铁、合金与熔炼 |
| 2 | 工业革命 | 钢铁、焦炉、高炉与基础电力 |
| 3 | 电气化 | 化工、电力网络、工业农业与科技防御 |
| 4 | 自动化 | 数字存储、自动合成、太空探索准备 |
| 5 | 首次接触 | 发现外星科技、触发世界事件、建设防御 |
| 6 | 物质工程 | 反物质、中子素、奇点与外星材料 |
| 7 | 无尽 | 制造 Infinity Helmet、Chestplate、Leggings、Boots |

详细门槛和验收标准见 [时代设计](docs/PROGRESSION.md) 与 [科技树](docs/TECH_TREE.md)。

## 技术基线

| 项目 | 当前约定 |
| --- | --- |
| Minecraft | 1.21.1 |
| Mod loader | NeoForge 21.1.268；Minecraft 1.21.1 的固定项目基线 |
| Java | 21 |
| 脚本与任务 | 计划采用 KubeJS、FTB Quests；具体版本与运行兼容性待验证 |
| 模组管理 | 根目录 Packwiz 元数据；不提交第三方模组 JAR |
| 开发环境 | Windows / macOS；文档检查使用 Python 3.11+ |
| 多人支持 | 独立服务端为必测目标，目前尚未运行测试 |

NeoForge 基线来自[官方 21.1.268 元数据](https://maven.neoforged.net/releases/net/neoforged/neoforge/21.1.268/neoforge-21.1.268-moddev-config.json)，其中明确列出 Minecraft 1.21.1；这不代表候选模组都支持该 loader 版本。[依赖核验记录](docs/COMPATIBILITY.md) 区分版本存在、平台兼容与运行测试。

## 开始协作

1. 阅读 [AGENTS.md](AGENTS.md)，了解所有 Codex 会话共同遵守的规则。
2. 按 [DEVELOPMENT.md](docs/DEVELOPMENT.md) 克隆仓库并检查环境。
3. 将 [CODEX_HANDOFF.md](docs/CODEX_HANDOFF.md) 中的提示词交给你的 Codex。
4. 从 [ROADMAP.md](docs/ROADMAP.md) 选择一个任务，在独立分支上工作，通过 PR 审查。

初始化 PR 合并前，请检出 `chore/project-initialization`；合并后从 `dev` 开始日常开发。分支建立顺序见 [贡献规范](CONTRIBUTING.md)。

## 目录导航

| 路径 | 用途 |
| --- | --- |
| `docs/` | 玩法、兼容性、协作、测试和交接文档 |
| `pack.toml` / `index.toml` / `mods/` | Packwiz 版本基线、索引与模组下载元数据 |
| `config/` / `defaultconfigs/` | 将来分发的配置与新世界服务端配置模板 |
| `kubejs/` | KubeJS 脚本、项目资源与数据 |
| `resourcepacks/` | 项目所需且许可允许的资源包 |
| `scripts/` / `tools/` | 仓库验证与开发工具说明 |
| `.github/` | PR、Issue 模板及文档/元数据检查工作流 |

Packwiz 文件放在仓库根目录，以便配置、脚本和索引共享同一分发根路径；不另建空的 `packwiz/` 目录。

## 开发路线

仓库初始化 → 核心模组兼容性核验 → 原始生存与冶金 → 食物与生命 → 怪物成长 → 工业与自动化 → 太空 → 外星入侵 → 无尽终局 → 多人优化 → 发布。每一步都有验收门槛，详见 [路线图](docs/ROADMAP.md)。

## 截图

预留。首次可运行原型完成后添加真实游戏截图，标明版本与场景。

## 贡献与许可

请先阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。项目许可证尚未选择，因此暂不创建 `LICENSE`；公开仓库不意味着已授予开源许可。第三方模组和素材分别遵循原作者许可，正式发布前需完成许可核查。
