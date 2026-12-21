# 兼容性与技术证据

核查日期：2026-12-21。本文件记录初始化时实际看到的证据，不保证未来版本行为不变。

## 证据分级

1. 候选：来自设计需求，未核实文件。
2. 文件已核验：具体文件明确标记 1.21.1 与 NeoForge，并查明依赖。
3. 已加入元数据：真实 `.pw.toml` 已固定版本、下载来源和校验值。
4. 客户端已测：具体环境中启动及功能验证成功。
5. 独立服务端已测：无客户端环境也可启动和运行。
6. 双人场景已测：实际验证持久化、同步、加入退出等行为。

这些状态不能跳跃推断；官方标记只能支持文件平台结论，不能证明整个整合包无冲突。

## 已核验的初始化技术

| 项目 | 证据与结论 | 边界 |
| --- | --- | --- |
| NeoForge 21.1.172 | [官方制品目录](https://maven.neoforged.net/releases/net/neoforged/neoforge/21.1.172/)存在；[moddev 元数据](https://maven.neoforged.net/releases/net/neoforged/neoforge/21.1.172/neoforge-21.1.172-moddev-config.json)同时指定 21.1.172 与 Minecraft 1.21.1 | 仅选为初始化起点，不宣称最新或适配所有候选；未下载运行 |
| Java 21 | [NeoForge 用户指南](https://docs.neoforged.net/user/docs/)列出 1.20.5 及之后版本使用 Java 21 的要求 | 仍需各开发者确认实际游戏进程使用的 Java |
| Packwiz NeoForge 入口 | [init 命令](https://packwiz.infra.link/reference/commands/packwiz/init/)提供 `--modloader` 和 `--neoforge-version` | 证明支持配置 NeoForge，不证明所有导出/启动器路径已测试 |
| Packwiz 元数据 | [pack.toml](https://packwiz.infra.link/reference/pack-format/pack-toml/)与[index.toml](https://packwiz.infra.link/reference/pack-format/index-toml/)说明清单、版本、文件索引和哈希字段 | 当前空索引只代表没有分发内容 |
| Packwiz 模组来源 | [添加模组指南](https://packwiz.infra.link/tutorials/creating/adding-mods/)支持平台文件来源与 `.pw.toml` | 依赖选择、下载权限、许可和游戏兼容仍需核验 |

选择 Packwiz 的理由：版本和来源可以用小型文本文件协作审查；配置与脚本也能参与索引；可准备平台导出。结论是**适合本项目作为元数据管理方案**，正式客户端/服务端发布流程仍需验证。

## 下一轮必须解决的阻塞

- Tinkers' Construct 是否存在合适的 1.21.1 NeoForge 文件及依赖；这是原始生存设计前置。
- KubeJS、FTB Quests 与所需库的确切版本、存储行为和 API。
- 食物成长实现能否支持五颗心起点、永久奖励及多人隔离。
- 太空模组是否覆盖出发、返航、维度与多人恢复；外星事件是否能受服务端控制。
- Avaritia 实现是否完整提供四件 Infinity Armor、中子素/奇点等目标内容。
- 全部核心模组的最低 loader 要求；若高于 21.1.172，应在同一 1.21.1 系列中核验并提升基线。

模组细目见 [MOD_LIST.md](MOD_LIST.md)。未完成以上核验前，不开始编写依赖这些模组的实际配方或属性脚本。
