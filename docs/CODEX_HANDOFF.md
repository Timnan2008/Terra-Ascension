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

- 试玩反馈修正已加入包配置与资源。FTB 管理快捷入口默认隐藏，现有单机世界的作弊设置独立于客户端配置。背包重叠由 IPN 的两个按钮和 Dark Mode Everywhere 的容器按钮分别处理。Cold Sweat 湿屏关闭，保留角色周围粒子。四个模组的 189 个矿物和合金物品模型使用项目原创贴图。固定 JAR 路径和分发索引已核对，客户端与独立服务端仍需同版本复玩。

- 2027-01-01 后续修正：原版各级工具/盔甲改用明确 ID 保底识别，避免村民和宝箱只有部分材质转换；MekaSuit 四件及其他 Mekanism 防护装备、Mekanism Tools 护甲从禁用与替换路径排除。离线测试已覆盖铁、金、钻石、下界合金四套，真实村民与箱子仍待客户端及专服验收。
- 2027-01-01：箱子在 LootJS 生成、开存储菜单及下一 tick 三处转换原版装备；交易菜单打开期间每 20 tick 复查报价。原版三叉戟、重锤也进入匠魂替换。幼年僵尸及 Mekanism 幼年骷髅/苦力怕延后至世界运行 7 天，默认月相事件包暂从 Packwiz 移除。离线测试通过，真实客户端、专服与两人场景仍待验收；旧箱中玩家存入的原版装备也会被替换。
- 温度修正与护甲提示的常规调试输出已关闭；需要继续排查时，可分别开启服务端 `TA_THERMAL_DEBUG` 和客户端 `TA_THERMAL_TOOLTIP_DEBUG`。异常报错仍保留。
- 2026-12-31 在独立测试服复现 1 条配方事件错误、2 条世界加载错误和匠魂材料重载歧义。装备改为传入 Java 材料列表。已用实际模组验证怪物主手、交易对象、新箱战利品及旧标记玩家的血量恢复。[测试环境与部署步骤](TESTING.md#2026-12-31-独立服版本核对)
- 箱子转换现限于 LootJS 生成新战利品。玩家存入的装备、已生成的旧箱和 Lootr 预置内容保持原样。交易转换仍保留，待独立服验收。
- 首轮微调修复 T0–T2 任务 ID，并以 IE 成形进度检测冲压机和粉碎机。旧测试档可能保存了随机生成的任务 ID，迁移待复核。新档和独立服务端验证仍待执行。
- 项目：Terra Ascension；口号：From Five Hearts to Infinity.
- 本地 `fix/packwiz-index-integrity` 分支修复 `main@a9d20cb` 的 Packwiz 解析问题，重算分发索引及两个装备脚本哈希。仓库静态检查通过，平台导出和游戏实测待执行。
- 固定平台：Minecraft 1.21.1、NeoForge、Java 21。
- 已准备：文档、目录说明、协作模板、仓库检查、Packwiz 元数据和 T0–T2 第一版实现。
- T0 的 SOL Carrot 共享配置和默认模板已对齐为五颗心起点，每个里程碑加一颗心。KubeJS 处理主世界重生点和怪物基线，原始生存由 FTB Quests 任务章节引导。旧世界配置与已受影响玩家的属性基值需按迁移说明核对。[旧世界迁移和验收步骤](TESTING.md#t0-旧世界生命配置迁移)
- 2026-12-23 性能排查：旧装备脚本的 `ItemStack.is(TagKey)` Rhino 重载歧义导致 JEI/创造背包持续报错和超大日志；已改为启动期生成的装备 ID 查询。T0 出生搜索现在使用由测试包地形模组群系 JSON 整理出的固定常温白名单，雪地/冰原等不在名单内；最多对三个候选求地表，并对旧存档不合格出生点执行迁移。运行效果仍需新世界与旧存档实测；配方输出扫描已加入耗时日志。
- 材料命名空间清理：仓库中旧的 `kubejs/data/terra_ascension/tinkering/materials/` 与 `kubejs/data/tconstruct/tinkering/materials/` 有 53 个同名 JSON；已保留完整且数值更新的 `tconstruct:` 材料，删除旧材料数据。原 `terra_ascension` 语言文件改用于新温度升级。已有工具若保存了 `terra_ascension:` 材料 ID，需要单独验证旧存档迁移。
- 2026-12-23 装备数值与温度升级：13 种被覆盖材料按当前 Neo Tinkers JAR、Mekanism 配置、Ender IO 暗钢及 Eternal Starlight 深银/Unrealium 原装备数值补齐下限，强化黑曜石工具头固定 2500。新增两条可共存、可升到 3 级的 T1 护甲升级，附中英文工匠书页和图标。
- 2026-12-23 启动错误修复：日志确认 `ColdSweatEvents.registerModifiers` 不能从 `startup_scripts` 注册；已移入 `server_scripts/terra_ascension_temperature_modifier.js`，并删除实例中的旧 startup 脚本。
- 2026-12-24 交互与温度日志排查：`latest.log` 反复报告装备脚本调用不存在的 `ServerLevel.dimension()`，右键事件异常中断，导致容器和方块交互/放置失败；已改为读取 `level.dimension` 属性，并将转换限定到容器方块且加安全异常处理。日志还记录服务器最多落后 368617 ms（7372 ticks），错误刷屏是可能的加重因素。
- 2026-12-24 奖励箱转换修复：移除右键方块 + `scheduleInTicks` 后备路径，改为监听 `PlayerContainerEvent.Open` 直接转换存储容器槽位并在下一 tick 复查，同时保留 LootJS 掉落生成时替换；覆盖 Lootr、箱子矿车等非方块容器。待进游戏确认日志出现 `Replaced ... original equipment stack(s) in an opened container`。
- 2026-12-25 村民交易转换：监听 `PlayerInteractEvent.EntityInteract` 在交易开始前重建村民/流浪商人的 `MerchantOffer`（`result` 在 1.21.1 为 final），把原版剑/斧/镐/锹/弩/弓/护甲报价替换为对应 Neo Tinkers 装备，保留价格、次数、经验和折扣；同时在 `PlayerContainerEvent.Open` 对交易菜单复查。旧存档已生成村民与游戏内实际交易结果待测试。
- 2026-12-25 装备诊断日志：`terra_ascension_equipment.js` 增加 `[Terra Ascension][debug]` 日志与 `TA_DEBUG` 开关，记录 LootJS 状态、装备识别数量、每件物品的转换/失败原因、容器与村民交易替换明细、以及疑似装备但未被识别列表收录的物品 ID。排查时先在 `latest.log` 中筛选 `[Terra Ascension][debug]`。
- 2026-12-26 箱子原版装备残留修复：KubeJS 7 的 `Ingredient` 无 `getItemIds()`，导致 `TA_TAGGED_EQUIPMENT` 为空，已改用 `getItems()`；容器槽位判断改为 `instanceof` 排除玩家背包/合成/交易容器，并新增每 5 tick 扫描在线玩家 `containerMenu` 的兜底路径；物品查询改用 `BuiltInRegistries.ITEM`，材料列表用 `MaterialVariant` 构造。待重启后确认日志出现 `Menu opened` 与 `Container ... converted`。
- 2026-12-27 服务端日志复盘：上一条中的 `getItems()` 在实际运行的原生 `Ingredient` 上也不存在，装备标签只剩 5 个手动列入的 ID；同时 `MaterialNBT.Builder.add(MaterialVariant)` 被 Rhino 错选为 `MaterialVariantId` 重载，导致箱子、怪物和村民装备生成失败。现改用 `Ingredient.test(ItemStack)` 扫描物品注册表，并直接向材料列表加入 `MaterialId`。脚本语法、Packwiz 刷新及仓库离线静态检查已通过；修复版的客户端/独立服务端运行待测；日志分析见 [测试记录](testing/2026-12-27-equipment-conversion-log-analysis.md)。
- 2026-12-29 装备脚本诊断整理：装备/宝石标签改为一次注册表扫描，`Tag scan` 报告各标签命中数；村民交易日志记录 `eligible`、`converted`、`failed`，无变化交易与疑似漏网 ID 限量输出，材料回退与装备创建异常按原因去重。最新箱子策略仅在 LootJS 生成新战利品时转换，开箱转换与轮询已移除。仍需在原实例重启后验证标签扫描和实际替换。
- 2026-12-25 温度事件诊断：运行日志确认 `temperatureChanged` 实际传入 `trait=world`，而前一版只接受 `body`，所以稳定跳过了每次事件；现改为回拉 WORLD 温度输入，并加入限频事件、trait、装备槽/等级与 setter 回读日志。需重启后查看 `[TA Thermal Debug] APPLIED` 验证实际写回。
- T1 已加入：Neo Tinkers 熔炼/矿石熔炼/浇铸计时脚本与 `terra_ascension_t1` 任务章节。
- T1 金属兼容已扩展：`terra_ascension_equipment.js` 移除原版与模组工具/武器/护甲配方（木石也改走 Tinkers 模板/部件，Avaritia/Re:Avaritia 除外），补充自定义材料的护甲板/盾牌/弓臂属性并提供宝石镶嵌；行星前缀传统金属矿保留原物品，特殊星空资源保留独立宝石物品。
- T2 已加入：Immersive Engineering 官方机器倍率模板、焦炉/高炉/合金炉计时脚本与 `terra_ascension_t2` 任务章节。
- 2026-12-24 IE→Mekanism 阶段门槛：IE 早期电气机器模板改为四分之一处理时间/四倍每刻能耗；新增 `terra_ascension_t3_mekanism_gate.js`，按实际 IE 12.4.2-194 与 Mekanism 10.7.20.86 的物品注册名，将 Mekanism 基础机器和发电机配方锁到 IE 钢制工程组件，钢制外壳配方额外锁到重型工程组件。脚本和现有世界配置仍待游戏内验证。
- 未实现：动态怪物成长、T3 的完整化工/自动化内容及后续时代配方、外星事件和自定义 NeoForge 模组；当前只加入了 IE→Mekanism 的配方门槛与 IE 早期机器速度调整。
- 未完成核验：全部候选模组文件及依赖；客户端、独立服务端与两人联机。
- 装备脚本已完成静态编写，但配方匹配范围、Neo Tinkers 部件注册名、原模组装备属性和实际 JEI/游戏内路径仍待验证。
- NeoForge 21.1.268 是项目固定基线；它有官方元数据，但不是完整模组集的兼容性结论。
- Packwiz CLI 已安装到本机忽略目录 `tools/bin/packwiz.exe`，并用真实 `packwiz refresh` 重建了 `index.toml`；尚未做平台导出，具体记录见 [VALIDATION](VALIDATION.md)。
- 太空探索已固定 Stellaris 1.4.25，天体生态通过静态核对。首次接触和波次接口仍待实现，见[外星入侵](ALIEN_INVASION.md)。项目许可证和终局实现仍未决定；T0 食物奖励阶梯与怪物曲线已有第一版基线，平衡待测。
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
