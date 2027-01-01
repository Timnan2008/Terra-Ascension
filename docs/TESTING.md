# 验证与测试计划

## 文档和元数据

运行 `python scripts/validate.py`（macOS 通常为 `python3`）与 `git diff --check`。检查包含 UTF-8 / LF、Markdown 相对文件链接与围栏、TOML 解析、Packwiz 版本约束、索引内容和哈希、禁止提交的运行文件。检查器不联网验证外链，也不替代完整 Markdown 渲染或 Packwiz CLI。

分发内容变化后还需 `packwiz refresh`；审查索引只能包含必要游戏文件。在独立测试目录中验证导出，确认 README、开发工具和运行数据没有混入产物。

## 游戏功能

| 测试层 | 必测内容 |
| --- | --- |
| 最小客户端 | 固定版本启动、加载资源、无缺少依赖 |
| 独立服务端 | 无图形客户端环境启动、所有服务端依赖可用 |
| 两人连接 | 加入、退出、重连、同时操作、晚加入 |
| 持久化 | 死亡、区块卸载、世界保存、重启、备份恢复 |
| 时代流程 | 从上一个时代合法进入下一个时代，检查软锁和绕过 |
| 属性与战斗 | 初始生命、奖励不叠加、怪物伤害与上限 |
| 世界事件 | 全服幂等、维度/时间限制、管理员恢复 |
| 性能 | 实体数量、工厂负载、内存与 TPS，记录硬件和规模 |
| 升级回归 | 旧存档配置与数据迁移、可回滚性 |

## T0 首轮验收清单

以下是本次已实现内容的实际验收入口；当前均待在固定 Minecraft 实例中执行：

1. 确认生效的 SOL Carrot 服务端配置使用 `baseHearts = 5`，再新建世界，确认玩家初始最大生命为 10 HP / 五颗心。
2. 在完成下方配置迁移的旧测试世界中，用已有食物里程碑的玩家首次登录并重连。生命属性基值应为 20 HP，实际生命上限由 SOL Carrot 按五颗心起点和已达成的里程碑计算。检查只有旧脚本已标记且基值仍为 10 HP 的玩家触发一次性修复；其他玩家无生命属性写入。
3. 分别吃同一种食物两次和五种不同食物，确认重复食物不重复奖励，达到里程碑后永久增加 1 颗心。
4. 死亡、重连和独立服务端重启后确认食物进度与生命上限不丢失；两名玩家的进度不能互相覆盖。
5. 用至少三个不同种子新建世界，检查世界出生点群系及 Cold Sweat 温度：必须落在脚本固定白名单中的常温陆地群系，不能是雪地、冰原、冻原、海洋、沙漠或高温群系；检查出生点外的寒冷和炎热群系仍按种子存在。记录 `[Terra Ascension][spawn-debug]`、`T0 temperate spawn selected` 日志和耗时，若回退原版出生点则记录原因。
6. 用一个已经记录 `terraAscensionT0SpawnInitialized`、但出生点在雪地的旧测试存档重新进入，确认日志出现 `MIGRATE existing spawn`，出生点被迁移到固定白名单群系；已经在合格群系的旧存档不应重复移动。
7. 在主世界分别生成/召唤僵尸、骷髅、蜘蛛和装备变体：僵尸/骷髅系最大生命应为 10 HP，蜘蛛应为 9 HP，并单独记录实际伤害和装备附加伤害。
8. 等待自然刷怪并用命令验证主世界不出现苦力怕；检查旧区块加载时已有苦力怕是否被阻断。
9. 卸载/重载区块并重启服务端，确认怪物属性没有重复修改。
10. 执行 `/ftbquests reload`，确认 T0 章节、中文/英文标题、依赖线、任务提交和个人奖励均可用。
11. 用新玩家测试开局木材。15 个同类原木、16 块木板和分开的混合树种都不应完成任务。将 16 个同类非橡木原木放入同一格后应解锁，领取火把后原木仍在背包。按铜任务的 JEI 提示装配匠魂镐，实挖并熔炼到 4 个铜锭。

### T0 旧世界生命配置迁移

运行 `python3 scripts/validate.py` 检查共享配置和模板的 T0 设置是否一致。运行 `node --test scripts/test_t0_spawn.js` 离线覆盖登录生命、历史标记、重登、怪物属性和出生点。真实世界重开和 SOL Carrot 的食物记录需按上面的清单单独验收。

1. 停服或退出世界，备份旧世界（含玩家数据）和实例里的共享配置。在项目固定的 NeoForge 21.1.268 上，已有的 `<世界>/serverconfig/solcarrot-server.toml` 优先于实例 `config/solcarrot-server.toml`。世界覆盖文件不存在时，加载器使用实例共享文件。若共享文件也不存在，加载器从 `defaultconfigs` 复制模板到实例配置目录。[NeoForge 21.1.268 服务端加载源码](https://maven.neoforged.net/releases/net/neoforged/neoforge/21.1.268/neoforge-21.1.268-sources.jar) · [FML 4.0.45 配置选择源码](https://maven.neoforged.net/releases/net/neoforged/fancymodloader/loader/4.0.45/loader-4.0.45-sources.jar)
2. 仓库的共享配置和模板均为五颗心开局，每个里程碑加一颗心。升级旧实例时，将仓库的 T0 设置合并到实际生效的旧副本，并保留有意设置的个性化配置。改一份世界覆盖文件只影响该世界，改实例共享配置会影响该实例所有没有覆盖文件的世界。保留玩家的食物记录，旧玩家重登时会按新规则重新计算奖励。[共享配置](../config/solcarrot-server.toml) · [默认模板](../defaultconfigs/solcarrot-server.toml)
3. 重开备份副本后，用 `/attribute <玩家> minecraft:generic.max_health base get` 检查属性基值。原版基值为 20 HP，SOL Carrot 在其上施加属性修正量。新版 T0 脚本在旧标记 `terraAscensionT0HealthBaselineApplied` 存在且基值恰好是 10 HP 时，一次性恢复为 20 HP 并补满当前生命，日志会出现 `Restored legacy player health base`。其他基值不会自动修改；如仍异常，核对其他属性来源后再手动迁移。
4. 重登后用 `/attribute <玩家> minecraft:generic.max_health get` 检查实际生命上限，并核对食物记录。排除临时效果和其他模组的生命修正时，零、一、两个里程碑分别对应 10、12、14 HP，满十个里程碑为 30 HP。属性基值应一直是 20 HP。[SOL Carrot 1.16.6 生命计算源码](https://github.com/Cazsius/Spice-of-Life-Carrot-Edition/blob/412fa94a07d93f09378fc0e3393de38eb0099824/src/main/java/com/cazsius/solcarrot/tracking/MaxHealthHandler.java#L23-L80)

### 2026-12-31 独立服版本核对

独立服使用 Minecraft 1.21.1、NeoForge 21.1.268、Java 21、KubeJS 2101.7.2-build.381、Rhino 2101.2.8-build.91、Neo Tinkers v41-exp 和 SOL Carrot 1.16.6。使用本机模组副本和临时世界复现一次 `ServerEvents.recipes` 提前读取 Mantle 配置、两次 `LevelEvents.loaded` 注册键比较空指针，以及传单个 MaterialId 时的重载歧义。用户截图只有报错数，线上报错内容待核对。

完整服原模组目录缺少 LootJS。更新脚本后重载完成，KubeJS 服务端日志没有 ERROR，配方处理报告 0 条失败。实测僵尸和骷髅均为 10 HP，分别手持匠魂剑和长弓。T3 的配方审计仍报告 0 个含 IE 组件的结果，尚未实测合成限制。

在另一个带 LootJS 3.7.0 的独立测试服中，用必出铁剑的 CHEST 表向空箱生成战利品，检测到 `tconstruct:sword`。给僵尸铁剑、骷髅弓并读取主手，分别得到匠魂剑和长弓，生命上限均为 10 HP。用原生 MerchantOffer 测试交易转换，输出为匠魂剑。用 NeoForge 测试玩家模拟有旧标记、基值 10、SOL 修正 -10 的存档，执行登录处理后基值为 20、上限和当前生命均为 10。修正后出生点回调能读取平原群系并完成搜索。未用真人客户端完成交易、重连或多人验收。

1. 停服备份，同步新版 `kubejs/server_scripts/`、装备启动脚本、共享及默认 SOL 配置，服务端和客户端安装 `lootjs-neoforge-1.21.1-3.7.0.jar` 后完整重启。核对世界覆盖文件，见上节。
2. 检查启动日志 `revision=2027-01-01-chest-trade, LootJS=true`。新箱、怪物、村民分别检查 `LootJS chest loot`、`Container:`、`Mob minecraft:`、`eligible=` 和 `converted=`。旧箱在打开时也会转换原版装备。
3. 若登录后上限仍是 1 HP，检查 `[Terra Ascension][health]`。缺失迁移标记时，管理员核实基值为 10 且确由旧脚本造成后，可执行 `/attribute <玩家> minecraft:generic.max_health base set 20` 并重登。基值已经为 20 时应检查其他修正来源。

## T1/T2 首轮验收清单

以下为本轮新增实现的固定验收入口，当前待在同一 Minecraft 1.21.1 + NeoForge 实例中执行：

1. 执行 `/reload`，确认没有 T1/T2 KubeJS 脚本错误，并记录每个脚本实际修改的配方数量。
2. 检查 `tconstruct:melting`、`tconstruct:ore_melting` 和 casting 配方的时间，确认材料量、温度、输出不变。
3. 建造 T1 的焦黑熔炼炉、冶炼炉和 Tinker Station，确保不依赖 T2 的电力设备。
4. 新建世界，确认实际生效的是实例的 `config/immersiveengineering-server.toml`。若同名世界文件已存在，NeoForge 优先使用 `<世界>/serverconfig/` 内的文件。共享文件缺失时才从模板生成共享文件。
5. 检查 IE 焦炉、高炉和合金炉配方，确认时间倍率分别约为 4x、3x、2x。
6. 在相同世界条件和足量供电下，对比两组各加工一件的耗时与耗能。对照组将目标机器两项倍率都设为 1.0。模板组的冲压机与粉碎机应约为四分之一处理时间、单件总耗能近似相同；电弧炉应约为一半时间、单件总耗能近似相同。固定版的键名反接说明见下面的 T3 验收。
7. 执行 `/ftbquests reload`，确认 `terra_ascension_t1` 与 `terra_ascension_t2` 的章节、语言、依赖和任务物品均可加载。
8. 从 T0 最后一项依次完成 T1/T2，确认没有任务奖励直接跳过当前时代的机器或终局材料。
9. 用风车和动能发电机给低压储能块或设备供电，确认两件设备都能用生存材料合成，并记录实际充电或运转。
10. 在生存中用工程师锤分别组装冲压机和粉碎机，确认对应任务解锁，并用真实加工产出核对两台设备都能运行。旧测试档先备份，再检查任务进度和已领取奖励是否需迁移。
11. 在 T2 合金炉任务解锁后，持有 8 块合金炉砖应保持任务未完成。用工程师锤将 2×2×2 实心结构组装成合金炉后，应完成任务。用焦炉或高炉验证不会误触发。用备份副本检查已领取合金炉任务奖励的旧存档仍保留进度；旧存档中已建造但未完成任务的合金炉需重新组装一次。

## T3 IE → Mekanism 首轮验收

1. 在测试包中执行 `/reload`，确认日志出现 `Mekanism IE gate audit`，且没有 `terra_ascension_t3_mekanism_gate.js` 脚本错误。
2. 未制作 IE 钢制工程组件时，确认 Mekanism 基础机器和基础发电机不能合成；完成 IE 钢铁、钢板和工程组件路线后，确认相同配方可以合成。
3. 检查使用 `mekanism:steel_casing` 的目标配方，确认还需要 `immersiveengineering:heavy_engineering`，不能用普通 Mekanism 钢制外壳直接绕过 IE 重型工程组件。
4. 新建世界测试 IE 加速：金属冲压机、粉碎机、挤压机、发酵机、自动工作台、灌装机、搅拌机和锯木机应为四分之一时间、四倍每刻能耗；电弧炉应保持二分之一时间。
5. 对已有世界先备份，再在停服时把模板的九个机器节的两项倍率合并到实际生效的文件。已有世界覆盖时用 `<世界>/serverconfig/immersiveengineering-server.toml`，否则用实例的 `config/immersiveengineering-server.toml`，保留世界自身的其他配置。固定版 12.4.2-194 将 `energyModifier` 用于处理时间、`timeModifier` 用于单件总能耗。八台早期机器依次填 0.25 和 1.0，电弧炉依次填 0.5 和 1.0。升级 IE 前重新核对键的语义。只更新 `defaultconfigs` 不会覆盖已有世界。[固定版配置绑定](https://github.com/BluSunrize/ImmersiveEngineering/blob/583a182549d284a35c813b55ac2a0d1fddcf945a/src/main/java/blusunrize/immersiveengineering/common/config/IEServerConfig.java#L321-L332) · [配方时间和总耗能](https://github.com/BluSunrize/ImmersiveEngineering/blob/583a182549d284a35c813b55ac2a0d1fddcf945a/src/api/java/blusunrize/immersiveengineering/api/crafting/MultiblockRecipe.java#L99-L122)
6. 用 JEI 检查 Mekanism 的工厂升级链仍需先获得基础 Mekanism 机器，不能通过配方替换直接跳到高级工厂。

## Neo Tinkers 装备兼容首轮验收

1. 执行 `/reload`，确认 `terra_ascension_equipment.js` 没有脚本错误，并从日志记录 `Tag scan` 中各装备/宝石标签命中数、移除的配方数和新增宝石镶嵌配方数；若装备标签全部为 0，记录 `Could not load/test item tag` 和 `No equipment tags matched`。
2. 确认原版木质、石质、铁、钻石、下界合金以及 Stellaris/Eternal Starlight/EIO 等模组的工具、武器、护甲原始配方都不再出现；改用 Neo Tinkers 模板/部件路线，Avaritia/Re:Avaritia 配方保持不变。
3. 用铁、钢、暗钢、导电合金、充能合金、振动合金、月球/火星/金星金属、深银和 Unrealium 分别浇铸 Tinkers 工具部件、护甲板、盾牌和弓臂，确认材料可用且属性不为空。
4. 用钻石、绿宝石、紫水晶和模组宝石对可修改工具执行镶嵌，确认使用的是 Tinkers 钻石词条，不能重复添加第二级。
5. 用 JEI 检查 Tinkers 木石模板/部件路线、盔甲架等非装备功能配方仍在；对外太空和地牢模组装备分别记录原始属性与 Tinkers 替代品属性差异。
   同时翻工匠书，确认暗钢、导电合金、强化黑曜石等每种材料只出现一条，并核对强化黑曜石仍使用 `tconstruct:refined_obsidian` 的高强度属性。
6. 分别打开新生成的原版、Lootr、箱子矿车、旧存档箱和模组结构箱，确认原版铁、金、钻石、下界合金四套盔甲及各级工具均转换为对应匠魂类型；铁剑为铁部件、金装备为 Rose Gold、钻石装备与三叉戟为 Slimesteel、下界合金装备与重锤为 Manyullyn。核对耐久、伤害、附魔效果。把带名称、说明、附魔、磨损的原版装备放入普通箱，确认转换后名称、说明、附魔保留，记录磨损变化。Avaritia、MekaSuit 四件及 Mekanism Tools 护甲、玩家背包与交易输入槽应保持原样；重复打开、两人轮流打开和重启后不得重复转换。
7. 召唤携带原始武器或护甲的原版/模组怪物，确认生成后装备已替换、Tinkers 材料属性生效，并确认已替换的 Tinkers 装备不会在区块重载时重复转换。
8. 与武器匠、工具匠、盔甲匠、制箭师等村民以及流浪商人交易，逐级确认铁、金、钻石工具和盔甲报价已替换且实际取得匠魂物品，价格和使用次数正常。保持交易界面打开，通过交易升级或补货产生新报价，等待至少 20 tick 后核对客户端显示和实际结果；关闭重开及旧存档村民也需测试。MekaSuit 与 Mekanism Tools 护甲交易若存在应保留原物品。日志中应出现 `merchant entity ... offers=..., eligible=..., converted=..., failed=...`；若 `eligible>0` 但 `converted=0`，连同错误一起记录。
9. 新世界运行时间低于 168000 tick 时自然刷怪并召唤幼年僵尸、Mekanism 幼年骷髅和幼年苦力怕，确认不出现；成年僵尸和骷髅仍出现。越过门槛后重试，三种幼体均可出现。睡觉及 `/time set` 不应提前解锁。重启独立服后再次核对门槛。
10. 确认客户端和专服均没有安装 Default Lunar Events 附属，运行多个夜晚验证血月不再随机触发。后续外星事件阶段再添加受里程碑控制的月相事件。

## 材料数值与温度升级验收

1. 重启游戏并新建测试世界，确认 KubeJS、Neo Tinkers、Cold Sweat 无数据包或配方加载错误。新材料数据不能只靠 `/reload` 验收。
2. 在工匠书、工匠砧和 JEI 中核对青铜、钢、锇、强化黑曜石、暗钢、深银和 Unrealium 的头部、护甲板与盾牌。强化黑曜石工具头耐久应为 2500、攻击值为 8、盾牌板耐久至少 1680；锇工具头耐久至少 1024，锇头盔护甲值至少 4；暗钢工具头耐久至少 2000；深银工具头至少 800 耐久和 12 挖掘速度，深银护甲板耐久按靴/腿/胸/盔至少 390/450/480/330；Unrealium 工具头速度至少 15。注意最终成品还会受手柄与工具类型影响。
3. 在有两个空升级槽的 Neo Tinkers 胸甲上分别用羊毛＋皮革、黏土球＋皮革安装一级保暖衬层与降温衬层，确认两条升级共存。另用升级槽充足的护甲逐级验证两种衬层，确认最高 3 级且每级占用 1 个升级槽。分别切换简体中文和英文，在《Puny Smelting》和《Encyclopedia》中核对两条说明与图标，并按住 Shift 检查单件装备的 1/2/3 级提示依次为 75%、93.75%、98.44%。
4. 在温度稳定的热、冷环境分别测量。先记录无衬层的 Cold Sweat `WORLD` 温度输入，再逐级穿戴对应衬层，检查 `[TA Thermal Debug] APPLIED` 日志的 `before` 与 `eventReadback`。按 `20 + (输入温度 - 20) × 0.25^总等级` 计算预期。输入 37°C 时，降温 1/2/3 级的理论值约为 24.25/21.06/20.27°C。输入 3°C 时，保暖 1/2/3 级约为 15.75/18.94/19.73°C。按日志的 0.1°C 精度比较，以实际记录的输入计算。
5. 验证保暖衬层只在低于 20°C 时生效，降温衬层只在高于 20°C 时生效。同件共存时按温度方向选用对应升级。同方向升级跨装备相加，例如两件一级降温衬层按总等级 2 计算。脱下后对应修正应消失。体温 HUD 如另行观察，单独记录。检查日志没有 `ColdSweatEvents`、`ModifierId` 或数据组件错误。
6. 在独立服务端双人重复升级与温度效果检查，确认客户端书本资源、服务端配方及温度行为正常。

Windows 和 macOS 的客户端分别验证；两名玩家连接同一真实独立服务端，不以打开到局域网或纯单人测试代替。

## 结果记录格式

每次记录环境（OS、Java、loader、模组版本、提交）、前置状态、操作步骤、预期、实际、通过/失败、日志摘要及未测试范围。必要时在 `docs/testing/` 下新增一份实际报告；现在不创建空目录或伪造报告。

提交日志前去除账号令牌、私人服务器地址和个人路径。真实存档和完整运行目录留在本地，PR 使用可复现步骤与必要摘录。

“静态检查通过”“可以启动”“某功能通过”“全流程通过”是不同结论。没有证据就写未执行，不能用计划中的 CI 替代已经执行的检查。
