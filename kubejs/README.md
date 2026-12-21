# KubeJS 工作区

当前脚本按 Minecraft 1.21.1 + NeoForge + KubeJS 2101.7.2 编写，匠魂目标为 Neo Tinkers'。

## 已实现的金属兼容

- `server_scripts/terra_ascension_metals.js` 从注册表、`c:` 和旧 `forge:` 矿辞中自动发现金属项目，不依赖每个可选模组一定存在。
- 统一矿石、原材料、锭、粒、存储块、粉末、板材和齿轮的材料标签；同一材料的不同模组物品会进入同一矿辞。
- 为普通金属和合金生成 Neo Tinkers 熔炼配方。矿石使用 `tconstruct:ore_melting`，锭和加工件使用 `tconstruct:melting`。
- `data/tconstruct/tinkering/materials/stats/` 为常见金属覆盖基于现实合金强度、密度和加工难度的工具耐久、速度、攻击和手柄倍率。
- 钢、青铜、黄铜、电银、康铜、因瓦、暗钢等二级材料的原矿不会作为正常生存资源：JEI/EMI/REI 中隐藏，生存尝试挖掘时替换为对应石材。已生成的旧区块不会自动重写，管理员仍可在创造模式处理。
- Neo Tinkers 没有提供熔融流体的已发现合金会获得 `kubejs:molten_<metal>` 作为熔炼目标；这些流体只用于兼容熔炼，不自动伪造新的 Tinkers 材料或世界生成。

调整二级矿石策略时，编辑 `TA_SECONDARY_ORE_METALS`；调整合金温度和时间时，编辑 `TA_METALS`。这些脚本需要完整重启才能注册新流体；配方和矿辞修改可使用 `/reload`。

- `startup_scripts/`：启动期内容；变更通常需要完全重启，实际行为按版本核实。
- `server_scripts/`：服务端配方和玩法逻辑，独立服务端必须可运行。
- `client_scripts/`：客户端表现，不承担服务端权威判定。
- `assets/`：项目资源，按实际资源系统命名空间组织。
- `data/`：数据包内容，格式和加载方式按目标版本核验。

不要把文档中的概念标识当成已存在的 registry ID。禁止加入示例假配方或每次登录重复设置生命上限的未测脚本。
