# 首次接触与外星入侵

状态：Stellaris 已进入分发清单，太空生态完成静态核对。首次接触、地球夜间入侵和联机验收仍待实现。

血月暂时关闭：Default Lunar Events 附属已从 Packwiz 清单移除。后续实现首次接触时，只有服务端保存的外星发现里程碑才可解锁血月；需重新核验该附属的数据格式、随机权重和强制触发接口，再决定是否重新加入。

## 触发与状态

外星入侵必须由重大技术发现触发，例如从太空回收并完成鉴定的外星科技。具体物品和事件要以实际模组为准，不能现在填入猜测的 ID。单纯经过若干天或进入工业时代不满足触发条件。

概念状态（非实现字段）：

1. 未接触：无外星入侵。
2. 已发现：服务端验证发现事实，保存一次性全服里程碑并通知所有人。
3. 活跃威胁：经过可解释的准备窗口后，在地球夜间开放外星敌人生成。
4. 深度接触：高级外星研究解锁更强但受限的事件。

持久化至少需记录世界状态、发现时间、触发者/队伍、事件配置版本以及冷却信息；实际数据结构和 API 在实现前审查。原子化或等价幂等逻辑确保多人同时发现不会触发两次，服务端重启不会清空状态。

## 玩家体验

- 首次触发提供全服说明：发生了什么、何时面临威胁、如何准备防御。
- 外星敌人的战斗属性高于普通怪物，但不能越过可用装备与基地防御能力。
- 地球维度的具体标识需核验；不默认在所有维度生成外星敌人。
- 计划优先保留出生点与新人恢复空间；刷怪位置、方块破坏和领地保护兼容性需单独决定。
- 入侵前已有可获得的科技防御。防御成本使用游戏内能量/材料/消耗品体系。

## 资源闭环

太空探索提供首次发现入口；入侵敌人或后续探索提供进阶材料。首次防御不能依赖只能在高阶入侵中产出的材料，否则形成死亡循环。材料来源至少要有故障恢复方案，避免单个唯一实体死亡后永久卡进度。

## 运行与恢复

限制活动波次、区域密度、总实体数、事件持续时间和冷却。无人在线时的暂停规则、停服恢复与配置升级需定义。管理员撤销事件属于显式维护操作，必须记录原因，不能在普通登录脚本中隐式重置。

## 验收

老世界未发现科技不入侵；多人同时发现只触发一次；重连、重启和晚加入正确同步；夜间/白天与目标维度筛选正确；低装备玩家可恢复；工厂和防御能够承受压力；无玩家在线、服务端重启或超出数量上限时不会积压无限事件。

## 固定版本与能力边界

| 层 | 已核实的能力 | Terra 侧结论 |
| --- | --- | --- |
| 固定包 | 1.21.1 NeoForge，Stellaris `1.4.25`，CurseForge 文件 `8402909`，双端。对同版发布文件作内存读取，SHA-1 与仓库锁定值 `d1d5801d054b7ba0b22ce2b35d8d4ec5a5e43401` 一致。包内要求 Architectury ≥ 13.0.6、Potentials ≥ 0.7.0，分别已有 13.0.12 和 0.7.1 元数据。Sky Aesthetics 2.0.13-beta 由 Jar-in-Jar 提供。 | 继续采用现有分发条目，Neoforge 21.1.268 下的起服、返航和依赖装载仍待实测。见[固定文件](https://www.curseforge.com/minecraft/mc-mods/stellaris/files/8402909)、[同包哈希元数据](https://api.modrinth.com/v2/version/5BraaKfR)及[现有锁定](../mods/stellaris.pw.toml)。 |
| 天体探索 | 包内有 `stellaris:moon`、`stellaris:mars`、`stellaris:venus` 等维度。月球登陆进度的条件是进入月球维度；公开代码的 `LAUNCH_BUTTON` 是发射入口。 | 火箭发射与天体维度由 Stellaris 承载。进入维度或点击发射可作探索遥测，首次接触仍需服务器确认实际样本已回收并研究。见[月球进度](https://github.com/st0x0ef/stellaris/blob/b5f723ce1de6dadfa1f35599a31f89a2758aa609/common/src/main/resources/data/stellaris/advancement/moon_land.json)及[发射事件](https://github.com/st0x0ef/stellaris/blob/b5f723ce1de6dadfa1f35599a31f89a2758aa609/common/src/main/java/com/st0x0ef/stellaris/common/events/custom/PlanetSelectionServerEvents.java)。 |
| 现有数据 | 本包的 `add_moon_ores.json` 与固定 JAR 的五项月球矿物配置一致，五个 placed feature 均存在；`add_overworld_ores.json` 用 `neoforge:none` 覆盖上游主世界钢矿特征。 | 这两处只涉及矿物。维持覆盖，留给独立服验证新旧区块差异。见[月球规则](../kubejs/data/stellaris/neoforge/biome_modifier/add_moon_ores.json)和[主世界规则](../kubejs/data/stellaris/neoforge/biome_modifier/add_overworld_ores.json)。 |
| 太空生物 | 固定 JAR 的月球荒漠、月球洞穴自然生成 `stellaris:alien_zombie`、`stellaris:star_crawler`，两类火星群系生成 `stellaris:martian_raptor`，两类金星群系生成 `stellaris:mogler`。代码中的 `stellaris:alien` 继承村民行为，有交易并回避 Alien Zombie。 | 保留原生天体生态与 NPC 对话。注册实体可作受控验证对象，已有类型统计只来自固定包中检查过的群系及相应版本源码。见[实体注册](https://github.com/st0x0ef/stellaris/blob/b5f723ce1de6dadfa1f35599a31f89a2758aa609/common/src/main/java/com/st0x0ef/stellaris/common/registry/EntityRegistry.java)和[Alien 行为](https://github.com/st0x0ef/stellaris/blob/b5f723ce1de6dadfa1f35599a31f89a2758aa609/common/src/main/java/com/st0x0ef/stellaris/common/entities/mobs/alien/Alien.java)。 |

在基线 `0743271` 的任务、配置和脚本中未找到以 `FOREIGN` 或 `ALIEN` 命名的注册或开关。这里建议用 **FOREIGN** 表示可复用的天体原生生态，用 **ALIEN** 表示 Terra 编排的地球入侵，均为设计工作名。截图中的候选需另核作者、固定文件和许可，当前不作为依赖。

**选型建议**用 Stellaris 承载太空探索与自然遭遇。用 Terra 控制首次发现、夜间波次与奖励资格。首个联机验证可用 `alien_zombie` 作为有主动目标的实体探针。其源码包含近战、冰弹及主动锁定玩家和 Alien，故需同时测试投射物、保护区和生命支持交互。Star Crawler 只有受击反击目标，并拒绝普通箭和光灵箭伤害，不能用于验证主动袭击与普通远程防御。现已读的固定包数据和对应 1.4.25 源码没有提供 Terra 所需的首次发现事务和地球波次管理。见 [Alien Zombie](https://github.com/st0x0ef/stellaris/blob/b5f723ce1de6dadfa1f35599a31f89a2758aa609/common/src/main/java/com/st0x0ef/stellaris/common/entities/mobs/AlienZombie.java) 与 [Star Crawler](https://github.com/st0x0ef/stellaris/blob/b5f723ce1de6dadfa1f35599a31f89a2758aa609/common/src/main/java/com/st0x0ef/stellaris/common/entities/mobs/StarCrawler.java)。

包内 NeoForge 元数据和作者平台均声明 CC BY-NC-SA 4.0。设计采用独立依赖与运行时注册键，不将上游模型、贴图或源码嵌入 Terra 附属。若后续拟分发上游资产的衍生版，发布负责人需单独核实署名、非商业和相同方式共享条件及目标平台的分发要求。本文不为 Terra 项目选定许可证。见[作者许可](https://www.curseforge.com/minecraft/mc-mods/stellaris/license)与[许可条款](https://creativecommons.org/licenses/by-nc-sa/4.0/)。

## 交模组岗的最小接口

下列描述输入输出，未分配物品、事件或实体注册名。首版可用现有注册实体验证波次。只有实测证明缺少安全的目标选择、攻击行为或客户端状态表达时，才为入侵专用实体编写原创 AI 和模型，放在同一独立 NeoForge 附属内。无需改 Stellaris 自然生成或 T0 怪物规则。

1. **发现入口**由服务端研究动作提交已验证的样本来源、研究完成记录和玩家或队伍。先绑定一个能反复获取的样本来源，持有任意月矿、执行客户端命令、维度切换、登录或过天均不推进状态。对同一成功研究记录重放只返回现有状态，研究物品消耗与事件奖励各自具备可恢复去重键。
2. **世界状态**用主世界 `SavedData` 保存状态、发现版本与来源、波次序号、准备与冷却剩余量、已领取标记及活动实体 UUID。服务器线程内验证与提交，每次修改标记脏。登录查询当前快照，不重新触发发现。重启按存档续算；硬中断测试核对最后保存的状态及研究记录，允许恢复提示，避免重复波次和奖励。见 [NeoForge 1.21.1 SavedData](https://docs.neoforged.net/docs/1.21.1/datastorage/saveddata/)。
3. **生成与保护**只在服务器解析通过的地球维度、夜间、有适格玩家和已加载区块时尝试。原型只跑一波、最多 4 只；跳过无效站点，不强加载区块。出生保护、阵营领地和安全距离同时用于生成与追击判定，附属首版禁方块破坏。仓库已有 FTB Chunks，领地判断先验证对应接口；无法判定权限时跳过位置。活动成员按事件和 UUID 去重；失效成员重进区块时只清理本事件归属，不能清掉同类型原生生物。夜尽、和平难度、无人或停服时无补刷队列。见[领地配置](../config/ftbchunks-world.snbt)及[NeoForge 1.21.1 群系修改说明](https://docs.neoforged.net/docs/1.21.1/worldgen/biomemodifier/)。
4. **客户端和美术交接**复用原生实体时，服务端维护事件归属，客户端显示当前事件提示即可。若以后需要原创单位，模型岗交经批准的碰撞尺寸、转身与步态、待机/预警/接触/收招，以及按统一坐标标出的投射起点。生物只用同步的攻击阶段和接触刻驱动表现，伤害与登录状态由服务器决定。客户端渲染注册与独立服逻辑分端。见[NeoForge 1.21.1 实体同步](https://docs.neoforged.net/docs/1.21.1/networking/entities/)。

## 进入实作的验收条件

| 场景 | 通过条件 |
| --- | --- |
| 太空提供样本 | 固定版专服两人出发、登陆、回收样本再返航。断线/死亡后路线可恢复。月球自然怪与贸易 NPC 维持原有用途。 |
| 首次发现与重启 | 旧世界推进天数和普通登陆均为负例。两人同刻研究触发同一发现版本。分别在发现确认、准备、波次中保存重启，晚加入读取相同状态。重复提交或已领状态最多结算一次。 |
| 地球安全和性能 | 与地球夜间正例同条件复查白天、非地球、和平、无人、出生保护及声明领地。检查投射物越界、目标重选、上限满、波次结束与卸载重载，统计活动 UUID、失败原因、扫描规模及服务器 tick 时间。 |
| 后续生态与美术 | 在同载体比较原模组实体与事件体，核自然生成、寻敌、掉落和客户端可读性。若新增原创单位，同一攻击须对齐预警、服务器命中、发射点和收招，两端录制并检查不同视角；首轮奖励可经探索补获。 |

本轮只完成选型和固定包静态核对。首个样本、目标地球维度、领取接口及 FTB Chunks 权限查询均需在获准的隔离实例确认后接入。
