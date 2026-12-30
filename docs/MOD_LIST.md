# 模组清单

仓库当前已有一批 `.pw.toml` 下载元数据；下表只更新本阶段直接使用的模组，不能把元数据存在等同于整包已运行验证。**所有客户端/独立服务端/多人结论仍需按测试计划执行。**

## 候选矩阵

| 候选 | 计划职责 | Minecraft / loader / 版本 | 依赖与潜在冲突 | 文件来源 | 状态 |
| --- | --- | --- | --- | --- | --- |
| KubeJS | 配方、事件与项目逻辑 | 1.21.1 NeoForge；`kubejs-neoforge-2101.7.2-build.381.jar` | Rhino/脚本 API；当前 T0 脚本尚未运行验证 | [CurseForge 文件](https://www.curseforge.com/minecraft/mc-mods/kubejs/files/9396059) | 已加入元数据；T0 实现待测 |
| LootJS: KubeJS Addon | 1.21.1 奖励箱战利品替换 | 1.21.1 NeoForge；`lootjs-neoforge-1.21.1-3.7.0.jar` | KubeJS 服务端附属；用于把箱子中的原始装备转换为 Neo Tinkers 装备 | [CurseForge 文件](https://www.curseforge.com/minecraft/mc-mods/lootjs/files/8009262) | 已加入元数据；运行待测 |
| FTB Quests | 任务与引导 | 1.21.1 NeoForge；`ftb-quests-neoforge-2101.1.42.jar` | FTB Library、Teams；任务进度由世界保存 | [CurseForge 文件](https://www.curseforge.com/minecraft/mc-mods/ftb-quests-forge/files/10412788) | 已加入元数据；T0 SNBT 待测 |
| Neo Tinkers' | Era 0–1 工具和冶金 | 1.21.1 NeoForge；`NeoTinkers-1.21.1-3.12.1-v41-exp.jar` | 材料/配方需按真实注册表继续核验 | [CurseForge 文件](https://www.curseforge.com/minecraft/mc-mods/neo-tinkers/files/10422696) | 已加入元数据；金属脚本待测 |
| Immersive Engineering | Era 2 钢铁与基础电力 | 同上 | 矿物统一、配方与能量接口待查 | 待记录官方文件页 | 候选 |
| Mekanism | Era 3/6 化工与物质工程 | 同上 | 化学品、矿物处理与跨模组材料待查 | 待记录官方文件页 | 候选 |
| Mekanism Generators | 发电 | 同上 | 与 Mekanism 核心版本对应关系待查 | 待记录官方文件页 | 候选 |
| Applied Energistics 2 | Era 4 数字存储与自动合成 | 同上 | 附属、配方与自动合成事件兼容待查 | 待记录官方文件页 | 候选 |
| Industrial Foregoing | Era 4 资源自动化 | 同上 | 必需库、世界资源与实体农场平衡待查 | 待记录官方文件页 | 候选 |
| Spice of Life: Carrot Edition | 食物多样性生命奖励 | 1.21.1 NeoForge；`solcarrot-1.21.1-1.16.6.jar` | 服务端 `solcarrot-server.toml`；默认配置已写入 | [CurseForge 文件](https://www.curseforge.com/minecraft/mc-mods/spice-of-life-carrot-edition/files/7374098) | 已加入元数据；T0 配置待测 |
| Farmer's Delight | 农业与料理 | 1.21.1 NeoForge；`FarmersDelight-1.21.1-1.3.4.jar` | 食物标签与多样性去重规则待测 | [CurseForge 文件](https://www.curseforge.com/minecraft/mc-mods/farmers-delight/files/8765184) | 已加入元数据；待测 |
| Farmer's Delight 附属 | 食谱扩展 | 每个附属独立核验；尚未选择 | 不继承主模组兼容性结论 | 尚未选择 | 待选型 |
| Stellaris | Era 4–5 出发、天体探索与返航 | 1.21.1 NeoForge；`stellaris-1.21-neoforge-1.4.25.jar` | Architectury、Potentials、内嵌 Sky Aesthetics；双端 | [CurseForge 文件](https://www.curseforge.com/minecraft/mc-mods/stellaris/files/8402909) | 已入分发清单并核固定包数据；起服、返航及多人待测，见[外星入侵](ALIEN_INVASION.md) |
| 外星敌人与防御模组/自定义实现 | 首次接触与基地防御 | 尚未选择 | 刷怪控制、领地保护、实体性能待查 | 尚未选择 | 待选型 |
| Avaritia 或兼容实现 | Era 7 完整 Infinity Armor | 1.21.1 NeoForge 待核验；版本待定 | 材料、奇点、四件护甲和许可待查 | 待记录官方文件页 | **核心阻塞，优先核验** |

## 排除与非必需项

Create 及所有 Create addons 禁止加入。Modern Industrialization 不能成为主线必要前置，本次不加入候选安装列表。不能因为某个附属或整合方案依赖 Create 就例外引入它。

## 每次核验必须记录

复制以下字段到该模组的记录中，再用真实证据填充；不知道的字段保留“待验证”：

- 项目名 / 作者 / 官方项目 URL：待验证。
- 具体文件名、版本号、下载文件页、项目 ID / 文件 ID：待验证。
- 支持的 Minecraft 版本和 loader：待验证。
- 最低 NeoForge 版本、Java 要求、必需依赖及对应版本：待验证。
- `client` / `server` / `both`、可选性与服务端是否必装：待验证。
- 许可、分发限制、自动下载可用性：待验证。
- 已知冲突与其他候选集成风险：待验证。
- 核验日期、核验者、证据链接：待填写。
- 元数据是否加入 / 客户端测试 / 独立服务端测试 / 两人联机：分别记录。

发现核心候选无目标版本时，记录阻塞和可评估方案。不要擅自降 Minecraft 版本、更换 loader 或把非同等替代方案写成已批准。
