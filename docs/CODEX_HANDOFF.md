# 给下一位开发者与 Codex 的接手指南

这份文件用于跨账号、跨电脑、跨聊天会话交接。无需前一个人的聊天记录即可开始。

## 先读什么

1. [README](../README.md)：项目目标与当前阶段。
2. [AGENTS.md](../AGENTS.md)：必须遵守的规则。
3. [ROADMAP](ROADMAP.md)：阶段与验收条件。
4. [COMPATIBILITY](COMPATIBILITY.md) 与 [MOD_LIST](MOD_LIST.md)：哪些有证据，哪些只是候选。
5. [DEVELOPMENT](DEVELOPMENT.md) 与 [CONTRIBUTING](../CONTRIBUTING.md)：环境与协作。
6. 当前任务涉及的具体设计文档。

## 当前事实

- 项目：Terra Ascension；口号：From Five Hearts to Infinity.
- 固定平台：Minecraft 1.21.1、NeoForge、Java 21。
- 已准备：文档、目录说明、协作模板、仓库检查和 Packwiz 空元数据。
- 未实现：所有游戏机制、任务、配方、模组安装和自定义 NeoForge 模组。
- 未完成核验：全部候选模组文件及依赖；客户端、独立服务端与两人联机。
- NeoForge 21.1.172 只是有官方证据的起点，不是完整模组集的兼容性结论。
- Packwiz CLI 未安装/未运行，暂无真实导出产物；具体记录见 [VALIDATION](VALIDATION.md)。
- 许可证、太空模组、外星实现、终局实现、食物奖励阶梯与怪物曲线未决定。
- 初始化分支为 `chore/project-initialization`；发布状态见 [VALIDATION](VALIDATION.md)。初始化 PR 合并后才从 `main` 建立 `dev`。

## 复制给朋友的 Codex

```text
你正在参与 Terra Ascension 项目。请先读取 AGENTS.md、README.md、
docs/CODEX_HANDOFF.md、docs/ROADMAP.md、docs/COMPATIBILITY.md 和 docs/MOD_LIST.md，
再执行 git status --short --branch，确认工作目录和已有改动。

当前只是初始化后的项目骨架，不要假设任何玩法已经实现。
平台固定为 Minecraft 1.21.1 + NeoForge + Java 21。
不加入 Create 或附属，不以 Modern Industrialization 为必经路线，
不主动降低原版挖掘速度，不虚构模组版本、物品 ID、API 或配方。

本次任务：先做 M2 核心兼容性调查，优先 Tinkers' Construct、
Spice of Life: Carrot Edition 或兼容实现、Avaritia 或兼容实现、KubeJS、FTB Quests。
查找官方项目/文件来源，逐项记录 1.21.1 NeoForge 支持、确切版本、
依赖、最低 loader、端侧、许可、冲突和证据日期。
无法核实时标记阻塞；不要下载完整整合包或提前写玩法脚本。

使用单独分支，不覆盖别人的改动。更新相关文档与 CHANGELOG.md，
运行仓库检查，报告已完成、未验证和下一步。PR 交由另一位贡献者审查，不自动合并。
```

如果接到不同任务，替换提示词里的“本次任务”，保留阅读顺序和固定约束。对方 Codex 需要能访问本地克隆，或在其 GitHub 连接中授权此仓库。

## 两人如何避免互相覆盖

先约定任务负责人和文件范围；每人独立分支与目录。可把核心模组版本调查和太空方案调查分给不同人，避免同时改同一份 Packwiz 索引。共享文件冲突通过小范围合并解决，随后重建索引。

## 每次交接留下什么

在 PR 或任务记录写下：任务目标、分支/提交、改动文件、实际执行的检查、未执行原因、未决问题和可继续的下一步。完成状态有变化时更新本文件，不把未经验证的计划改写成事实。
