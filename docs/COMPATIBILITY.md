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
| NeoForge 21.1.268 | [官方制品目录](https://maven.neoforged.net/releases/net/neoforged/neoforge/21.1.268/)存在；[moddev 元数据](https://maven.neoforged.net/releases/net/neoforged/neoforge/21.1.268/neoforge-21.1.268-moddev-config.json)同时指定 21.1.268 与 Minecraft 1.21.1 | 项目固定基线；仍需逐个模组和客户端/独立服务端验证 |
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
- 全部核心模组的最低 loader 要求；若高于 21.1.268，必须先记录阻塞，不能擅自改变项目基线。

## T0 实现依赖记录

本阶段实际使用的 Packwiz 元数据已固定以下文件：

| 模组 | 固定文件 | 用途 | 当前证据状态 |
| --- | --- | --- | --- |
| KubeJS | `kubejs-neoforge-2101.7.2-build.381.jar` | 主世界重生点、怪物属性、苦力怕生成阻断 | 文件元数据已加入；脚本运行未执行 |
| FTB Quests | `ftb-quests-neoforge-2101.1.42.jar` | T0 引导任务 | 文件元数据已加入；SNBT 加载未执行 |
| FTB Library / Teams | `2101.1.41` / `2101.1.12` | FTB Quests 运行依赖和队伍存储 | 文件元数据已加入；多人未执行 |
| Spice of Life: Carrot Edition | `solcarrot-1.21.1-1.16.6.jar` | 五颗心起点、食物多样性永久增血 | 文件元数据已加入；服务端配置未执行 |
| Cold Sweat | `ColdSweat-2.4.5.jar` | 温度系统 | 文件元数据已加入；重生点温度实测未执行 |

KubeJS 1.21.1 文档支持 `EntityEvents.checkSpawn`、`EntityEvents.spawned`、`setMaxHealth`、`setAttributeBaseValue`、`LevelEvents.loaded` 和 `setDefaultSpawnPos`；这些 API 已按当前脚本版本写入，但没有在本地 Minecraft 实例中运行，因此仍不能标记为已验证。

## T1/T2 实现依赖记录

| 模组/技术 | 本轮用途 | 证据与边界 |
| --- | --- | --- |
| Neo Tinkers' | T1 熔炼、矿石熔炼和浇铸时间调整 | 当前 `.pw.toml` 固定 1.21.1 NeoForge 文件；配方字段参考 Tinkers 官方 JSON 文档和 KubeJS 1.21.1 配方 API；脚本未运行 |
| Neo Tinkers' 装备数据 | 金属部件、护甲板、盾牌、弓臂和宝石镶嵌 | 使用 Neo Tinkers 的 Tinkers 3 数据格式；`plating_boots` 等注册名、配方输出匹配和原模组装备属性仍需游戏内验证 |
| Neo Tinkers' 材料平衡 | 被覆盖的原生材料及 Mekanism 青铜、锇、钢、强化黑曜石，Ender IO 暗钢，Eternal Starlight 深银和 Unrealium | `scripts/rebalance_tinkers_materials.py` 对照本地 Neo Tinkers JAR、Mekanism 生成配置及其余两模组 JAR 的装备数值，保持耐久、速度、攻击、护甲、韧性等不低于原值；强化黑曜石工具头按整合包目标固定 2500；流明、信素、灵魂金属、末影锭、日辉金属使用已注册的主题词条；游戏内最终成品数值待测 |
| Neo Tinkers' + Cold Sweat | T1 保暖与降温护甲升级 | `terra_ascension:cold_insulation`、`terra_ascension:heat_insulation` 各占 1 个升级槽，可同件共存并升到 3 级；KubeJS 监听 Cold Sweat 2.4.5 `temperatureChanged` 的 `world` trait，回拉热源/冷源汇总后的环境温度输入；抗热和抗冷分别作用于高于/低于 20°C 的温度，等级 1/2/3 分别消除 75%/93.75%/98.44% 温差；Shift 提示显示该件装备自身对应的回拉比例，多个装备的等级仍会在实际效果中累积 |
| LootJS | 奖励箱装备替换 | 使用 LootJS 3.7.0 的战利品生成回调，并在存储菜单打开和下一 tick 复查。旧箱和玩家存入的原版装备也会转换，且仅复制名称、说明、附魔等非工具属性；磨损值与匠魂成品的数值对应仍需游戏核对。玩家背包和交易输入槽不应被修改。 |
| 村民 / 流浪商人 | 交易物品替换 | 监听 `PlayerInteractEvent.EntityInteract` 与 `PlayerContainerEvent.Open`，交易界面打开期间每秒复查新报价，重建原版装备的 `MerchantOffer`；价格、次数、经验和折扣保留。报价改变时发送 `ClientboundMerchantOffersPacket` 同步当前界面；实际 trade cycle 仍待游戏验收。 |
| 原版装备与 Mekanism 护甲 | 替换范围 | 原版木、石、铁、金、钻石、下界合金工具及皮革、锁链、铁、金、钻石、下界合金盔甲用明确 ID 保底识别，不依赖启动扫描或装备标签。[MekaSuit 四件](https://wiki.aidancbrady.com/wiki/Mekasuit)（[注册 ID 例](https://www.mcmod.cn/item/345798.html?jump=345801)）、Mekanism 防护/潜水装备及 Mekanism Tools 护甲保留原生属性和配方，不参与箱子或交易转换；固定版本运行待测。 |
| KubeJS Ingredient / Neo Tinkers 材料列表 | 装备标签和替换物品构造 | 2026-12-27 独立服务端日志确认当前 `Ingredient` 没有 `getItems()`，且 `MaterialNBT.Builder.add(MaterialVariant)` 在 Rhino 中误选重载；脚本现用 `Ingredient.test(ItemStack)` 和 `Builder.add(MaterialId)`，修复版仍待游戏内验证 |
| Immersive Engineering | T2 焦炉、高炉、合金炉和电力多方块 | 1.21.1 分支源码确认 `immersiveengineering:coke_oven`、`blast_furnace`、`alloy` 配方类型及 `machines.*` 服务端倍率键；脚本/配置未运行 |
| Immersive Petroleum | T2 石油路线的模组元数据前置 | 当前 `.pw.toml` 固定 1.21.1 文件；本轮未修改其配方，石油加工仍待后续阶段验证 |
| KubeJS + Immersive Engineering | T2 炉子配方计时 | 固定版 IE 三个炉子序列化器都读取数值 `time`，缺省为 200 刻。脚本用 KubeJS 的 JSON 合并接口只更新这一字段，兼容无专用配方 schema 的情况。实际加载与计时仍待实机验收。 |

模组细目见 [MOD_LIST.md](MOD_LIST.md)。未完成以上核验前，不开始编写依赖这些模组的实际配方或属性脚本。

## 分发端侧

以下锁定文件纳入客户端清单，专服清单排除。整包和独立服运行仍待实测。

- [Sodium](https://www.curseforge.com/minecraft/mc-mods/sodium/files/10139633)
- [Iris](https://www.curseforge.com/minecraft/mc-mods/irisshaders/files/8242804)
- [Dynamic FPS](https://www.curseforge.com/minecraft/mc-mods/dynamic-fps/files/7546938)
- [Entity Culling](https://www.curseforge.com/minecraft/mc-mods/entityculling/files/10144400)
