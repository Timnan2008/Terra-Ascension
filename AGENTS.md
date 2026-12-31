# Codex 项目规则

适用于整个仓库。面向使用 OpenAI Codex 的两位贡献者，也适用于其他 AI 编程助手。项目事实写在仓库中，不依赖某个聊天会话的记忆。

## 开始任务前

1. 读取 `README.md`、本文件、`docs/CODEX_HANDOFF.md`、`docs/ROADMAP.md`。
2. 执行 `git status --short --branch`，检查所在分支与现有改动；读取与任务有关的文档。
3. 修改模组、配置、脚本前读取 `docs/MOD_LIST.md`、`docs/COMPATIBILITY.md`、`docs/DEVELOPMENT.md` 和相关玩法文档。
4. 说明本次具体目标和验收方式。信息不足时先完成独立可做的部分，将阻塞写清楚。

## 固定约束

- Minecraft 1.21.1、NeoForge、Java 21。未经项目负责人明确决定，不切换 Minecraft 版本或 loader。
- 不加入 Create 或任何 Create 附属，不让 Modern Industrialization 成为必经路线。
- 不主动降低原版挖掘速度；避免重复劳动成为早期主要难度。
- Tinkers' Construct 为计划中的核心工具体系；若不兼容，应记录阻塞，不擅自用另一体系替换。
- 五颗心开局与食物多样性成长已进入 T0 实现：`defaultconfigs/solcarrot-server.toml` 负责新世界默认值；运行验证和已有存档迁移仍未完成。技术发现触发外星入侵、完整 Infinity Armor 通关仍是未实现的设计约束。
- 支持独立服务端和多人联机。服务端逻辑不可依赖客户端类；世界事件由服务端持久化。
- 文档主要写简体中文；文件名、代码、API、模组名与技术标识保持英文。
- 只做当前任务相关改动。优先可维护、可回滚的小改动。

## T0 实现边界

- 玩家初始生命由 Spice of Life: Carrot Edition 的服务端配置控制，KubeJS 不得在正常成长流程写入玩家最大生命值。唯一例外是旧 T0 脚本已标记且属性基值仍为 10 HP 的玩家的一次性修复，恢复原版 20 HP 基值，避免与食物奖励重复叠加。
- `kubejs/server_scripts/terra_ascension_t0_survival.js` 处理主世界的 T0 重生点选择、固定怪物基线、主世界苦力怕生成阻断和上述旧玩家生命迁移；动态世界年龄成长属于后续阶段。
- 怪物属性修改必须使用实体持久化标记，区块重载、重启和多人场景不得重复应用。
- FTB Quests 定义放在 `config/ftbquests/quests/`，只提交任务定义，不提交世界中的玩家任务进度。

## T1/T2 实现边界

- T1 的 Neo Tinkers 配方脚本只调整已注册配方的时间字段，不改变材料量、温度、产出或工具路线；无法读取时间字段时必须保留原配方并在日志中说明。
- T2 的 Immersive Engineering 机器倍率优先使用模组 1.21.1 服务端配置的真实键；焦炉、高炉和合金炉没有同类官方全局倍率时，才由独立脚本按真实配方类型调整时间。
- `defaultconfigs/immersiveengineering-server.toml` 只作为新世界模板，不覆盖已有世界的 `serverconfig`；迁移必须备份并手动复核。
- T1/T2 FTB Quests 章节必须从前一时代任务链进入，奖励不直接提供下一时代的核心机器或终局材料。

## 模组、API 与配置核验

推荐或添加模组前必须核验：Minecraft 1.21.1、NeoForge、确切文件版本、必需依赖、端侧要求、冲突、来源及许可。使用作者项目页、具体文件页或官方仓库，记录日期和链接到 `docs/MOD_LIST.md` / `docs/COMPATIBILITY.md`。

不要把“项目页面存在”“支持 1.21”“Forge 可用”视为“1.21.1 NeoForge 可用”。不虚构 mod ID、物品 ID、配方、事件名、KubeJS API、配置键或 loader 版本。配置应从指定版本生成的实际配置或官方说明确认；脚本 API 要核对对应版本文档和运行行为。

候选、文件已核验、已加入元数据、客户端已测、独立服务端已测是不同状态。自动依赖解析不能替代人工核对。无法访问来源时标注待验证，不填猜测值。

## 当前阶段与目录边界

仓库初始化阶段不下载完整模组包、不加入未经验证的玩法脚本、假配置或假配方、不创建完整自定义 NeoForge 模组。后续任务只有达到对应里程碑的依赖条件后才能实现玩法。

Packwiz 的唯一入口为根目录 `pack.toml`；`index.toml` 由 `packwiz refresh` 维护。模组使用 `mods/*.pw.toml`，不提交第三方 JAR。配置、KubeJS 脚本和所需资源包应纳入版本控制。修改分发内容后刷新索引并一起提交；不得把本机实例、存档、账号信息、日志或开发工具放入分发索引。

`config/` 与 `defaultconfigs/` 不可盲目覆盖玩家已有世界配置。任务与世界数据持久化路径必须先核验，不能把开发存档直接复制进仓库。

## 两人协作

- 初始化使用 `chore/project-initialization` → `main` PR；后续使用 `feature/*`、`fix/*`、`docs/*`、`chore/*` → `dev`，阶段稳定后 `dev` → `main`。
- 每个任务单独分支/工作树；不同时让两个 Codex 会话修改同一工作目录。
- 不撤销、覆盖或清理他人未提交内容。不强制推送，不自动合并 PR，不改写共享分支历史。
- 提交前检查 diff，使用说明意图的提交消息，更新 `CHANGELOG.md`。机制变化同步更新对应设计文档。
- 无推送权限时保留本地提交，报告分支与发布步骤，不声称已发布。
- 项目许可证待选择；不要擅自添加 MIT、GPL 或其他许可证。

## 验证与交接

- 文档/元数据改动运行 `python scripts/validate.py`（macOS 通常为 `python3`）及 `git diff --check`。
- Packwiz 分发内容改动还需运行 `packwiz refresh`，复核索引内容；CLI 缺失时报告未验证项。
- 涉及玩法必须遵循 `docs/TESTING.md`：记录环境、具体版本、步骤、预期、实际结果及多人情况。
- 不把静态检查通过写成游戏运行正常；没有跑过的客户端、macOS 或服务端测试应明确写“未执行”。
- 结束时报告完成内容、验证结果、阻塞和下一步，并更新 `docs/CODEX_HANDOFF.md` 的状态（仅在状态实际变化时）。
- 新会话不得假设前一个会话的计划已经完成；以 Git 文件、PR 和测试记录为准。
