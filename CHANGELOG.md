# 更新记录

## Unreleased

### Fixed

- 修复箱子、怪物和村民装备替换未生效：运行日志确认 `Ingredient` 没有 `getItems()`，改为通过 `Ingredient.test(ItemStack)` 枚举注册物品；Neo Tinkers 材料列表直接加入 `MaterialId`，避免 Rhino 把 `MaterialVariant` 错传给 `MaterialVariantId` 重载。
- 清除 `pack.toml` 中遗留的合并冲突标记，恢复 Packwiz 索引刷新。
- 恢复 Advanced AE 量子四件套、AE2 物质炮、IE 左轮/轨道炮、PneumaticCraft 机枪及对应弹药的原始属性/使用与原模组配方；在全局装备限制和配方清理中加入明确物品白名单，并统计保留的配方。
- 恢复原版三叉戟与重锤的属性、攻击/使用和原生配方；将 Farmer's Delight 的燧石、铁、金、钻石、下界合金小刀明确导入 Neo Tinkers 匕首替换路径。
- 恢复原版鞘翅的装备与飞行功能，并从原版装备禁用和掉落替换中排除。
- 恢复原版三叉戟与重锤的属性、攻击/使用和原生配方；将 Farmer's Delight 的燧石、铁、金、钻石、下界合金小刀明确导入 Neo Tinkers 匕首替换路径。
- 奖励箱原版装备转换改为以 `PlayerContainerEvent.Open` 为主：玩家打开存储容器菜单时立即把容器槽位里的原版/模组工具、武器、护甲替换为 Neo Tinkers 装备，并在下一服务器 tick 复查一次，覆盖箱子、木桶、潜影盒、Lootr 和箱子矿车/船；不再依赖右键方块事件和 `scheduleInTicks`，且即使 LootJS 未加载也能生效。
- 村民与流浪商人交易中的原版/模组工具、武器、护甲结果改为对应的 Neo Tinkers 装备（如弩、弓、镐、斧、锹、剑、护甲）：在右键交易前替换实体 `MerchantOffers` 中的报价，并在交易菜单打开时复查，保留原价、最大次数、已用次数、经验与折扣。
- 装备脚本新增 `[Terra Ascension][debug]` 诊断日志（可通过 `TA_DEBUG` 开关）：记录 LootJS 是否加载、已识别装备数量、每个物品的匠魂转换结果与失败原因、容器/交易/掉落替换明细，以及名称像装备但未被识别列表收录的物品，便于按日志定位漏网物品。
- 修复箱子仍出现原版盔甲/工具：KubeJS 7 的 `Ingredient` 没有 `getItemIds()`，导致装备标签列表为空；改用 `getItems()` 读取。存储容器判断改用 `instanceof` 排除玩家背包/合成格/交易容器，并在服务器 tick 中每 5 tick 扫描在线玩家打开的容器菜单作为兜底；同时改用注册表直接查询物品、以 `MaterialVariant` 构造材料列表，并补充菜单打开与扫描失败日志。
- Neo Tinkers 装备生成改用 `MaterialNBT.builder()` 构造材料列表，并缓存转换失败日志（每种物品只警告一次）；补充 `.packwizignore` 白名单写法（`!config/**` 等），使 `packwiz refresh` 能正常生成索引。
- 修复 Cold Sweat 温度升级未生效：运行日志显示温度事件实际 trait 是 `world`，旧代码只接受 `body` 并因此跳过；现改为修正所有热源/冷源汇总后的 WORLD 输入，再将其向 20°C 拉回。冷热分别作用于对应方向，三级分别消除 75%、93.75%、98.44% 的温差。
- Shift 查看 Neo Tinkers 护甲提示时，显示保暖/降温衬层对应的单件体温回拉百分比；升级说明改为体温效果，不再描述未实现的伤害减免。
- 为 Cold Sweat 温度事件添加限频诊断日志，记录事件/实体/trait、装备槽及衬层等级、修正前后温度与事件 setter 回读值；客户端也会记录提示是否读到衬层等级。

- 按已安装 Neo Tinkers 原生材料、Mekanism 配置、Ender IO 暗钢和 Eternal Starlight 深银/Unrealium 原装备数值补齐被覆盖后降低的耐久、速度、攻击、护甲和韧性；强化黑曜石工具头保持 2500，并提高其攻击、盾牌与弓臂数值。流明、信素、灵魂金属、末影锭、日辉金属增加与材料主题对应的现有匠魂词条。

- 删除遗留的 `terra_ascension:` 匠魂材料定义、属性、词条及对应语言键；53 个旧 JSON 均由 `tconstruct:` 同名数据覆盖，避免工匠书出现两套同名材料。
- 修复装备检查在 JEI 与创造背包中触发的 `ItemStack.is(TagKey)` 重载异常，并去掉逐只怪物的正常替换日志。
- T0 出生点改为从种子决定的现有群系分布中筛选温和、可降水的陆地群系，限制地表区块探测次数，避免首次建世界时逐点生成大量区块。
- 记录两次全量配方输出检查的耗时，便于后续定位重载延迟。

### Added

- T0 出生点改为固定常温群系白名单：扫描当前测试包的 Biomes O' Plenty、Oh The Biomes We've Gone、Regions Unexplored、Terralith 与原版群系数据后，明确拒绝雪地、冰原、冻原、海洋、沙漠和高温群系；新增 `[Terra Ascension][spawn-debug]` 候选、拒绝、探测、迁移和回退日志。

- IE → Mekanism 阶段门槛：提高 IE 早期电气机器吞吐量（四分之一时间、四倍每刻能耗），并让 Mekanism 基础机器和发电机配方需要 IE 钢制工程组件；使用钢制外壳的目标同时需要 IE 重型工程组件。

- T1 Neo Tinkers 护甲增加可共存、可升到 3 级的保暖和降温升级；Cold Sweat 体温变化事件会把所有已计入 BODY 的热源/冷源结果直接向 20°C 拉回，并补齐中英文工匠书条目及升级图标。

- T0 生存基础：Spice of Life 五颗心起点、食物多样性生命成长默认配置、温和主世界重生点选择、早期怪物固定减血/减伤害与主世界苦力怕阻断。
- T0 修正：僵尸/骷髅系固定为 10 HP、蜘蛛固定为 9 HP；加入旧存档玩家首次登录的 10 HP 一次性基线迁移，并扩写/美化 T0–T2 FTB Quests 说明与任务标题。
- FTB Quests T0 原始生存章节，覆盖木材、工作台、营火、食物多样性、农田、铜锭和 T0 收束。
- 中文与英文项目入口、Codex 项目规则与接手指南。
- 八时代设计、科技树、食物生命、怪物成长、外星入侵和无尽终局规划。
- 候选模组清单、兼容性证据分级与十二阶段路线图。
- Windows / macOS 协作流程、PR 与 Issue 模板、仓库静态验证工作流。
- Minecraft 1.21.1 / NeoForge 21.1.268 的 Packwiz 元数据基线、分发过滤与目录说明。
- Neo Tinkers 金属兼容脚本：扫描所有常见金属矿辞和命名、统一矿辞、补充熔炼配方、为 EIO 等常见合金添加材料属性/词条，并禁用二级合金原矿。
- Neo Tinkers 装备路线：移除原版与模组的工具、武器和护甲配方（木石也改走 Tinkers 模板/部件，Avaritia/Re:Avaritia 除外）；为外太空/EIO 等自定义金属补充护甲板、盾牌和弓臂属性，并将宝石接入钻石镶嵌词条。
- 装备来源转换：加入 LootJS，在奖励箱和怪物生成时把原始工具、武器、盾牌和护甲转换成带对应材料属性的 Neo Tinkers 装备；Avaritia/Re:Avaritia 全部跳过。
- 行星矿与特殊资源兼容：月球/火星/金星/水星的传统金属矿保留原物品，仅统一基础金属矿辞和熔融结果；Eternal Starlight 的星核、星辉钻石、玛拉石和冰晶保留独立物品并加入宝石镶嵌路径。
- T1 冶金第一版：缩短 Neo Tinkers 熔炼、矿石熔炼和浇铸冷却时间，并加入 `terra_ascension_t1` FTB Quests 章节。
- T2 工业革命第一版：加入 Immersive Engineering 官方服务端机器倍率模板、焦炉/高炉/合金炉计时脚本和 `terra_ascension_t2` FTB Quests 章节。

### Status

- T0 配置、脚本和任务定义已写入，但客户端、独立服务端、多人、已有存档迁移和游戏内平衡均未验证。
- T1/T2 配置、脚本和任务定义已写入，但配方加载、物品注册名、多方块和服务端倍率均未在游戏中验证。
- KubeJS 金属兼容脚本已加入，但尚无客户端或独立服务端运行验证。
- KubeJS 装备路线已加入，但配方输出匹配范围、Neo Tinkers 部件属性和各模组原始装备数值仍未在游戏中逐项验证。
- NeoForge 21.1.268 已固定为项目基线；核心模组依赖和运行兼容性仍需核验。
- Packwiz CLI 运行与导出验证状态见 `docs/VALIDATION.md`；静态检查不代表整合包可玩。
- 许可证、最终核心模组版本、太空与外星模组实现待定。
- 修复温和出生点脚本在 NeoForge 1.21.1 的 ResourceKey 空指针；温度效果现已整体改写为 Cold Sweat `temperatureChanged` 事件，不再依赖 TempModifier 注册/挂载。
- 修复实际实例缺少 LootJS jar 时奖励箱仍生成原版装备：增加按玩家打开容器触发的低频转换后备路径，将箱内原版/模组装备替换为 Neo Tinkers 装备。
- 修复右键容器时把 `ServerLevel.dimension` 当作函数调用导致的事件异常；此前异常会中断所有方块右键交互，并持续刷屏拖慢服务器。后备转换现在只检查容器方块，转换失败也不会中断正常交互。
