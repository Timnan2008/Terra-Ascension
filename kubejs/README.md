# KubeJS 工作区

当前脚本按 Minecraft 1.21.1 + NeoForge + KubeJS 2101.7.2 编写，匠魂目标为 Neo Tinkers'。

## 已实现的金属兼容

- `server_scripts/terra_ascension_metals.js` 从所有常见 `c:`/`forge:` 金属矿辞和物品命名中自动发现金属项目，不依赖每个可选模组一定存在；显式名单只负责给常见金属更合适的温度、时间和属性。
- 统一矿石、原材料、锭、粒、存储块、粉末、板材和齿轮的材料标签；同一材料的不同模组物品会进入同一矿辞。
- 为普通金属和合金生成 Neo Tinkers 熔炼配方。矿石使用 `tconstruct:ore_melting`，锭和加工件使用 `tconstruct:melting`。
- `data/tconstruct/tinkering/materials/stats/` 为 Neo Tinkers 已有材料覆盖基于现实合金强度、密度和加工难度的工具耐久、速度、攻击和手柄倍率；`data/terra_ascension/tinkering/materials/` 为 EIO 常见合金等没有原生材料的金属补充材料定义、属性和词条。
- `conductive_alloy` 使用 `tconstruct:conductive`，`energetic_alloy` 使用 `tconstruct:conducting`；这里不重复制造铁铜合金配方，只让 EIO 已产出的合金锭能进入匠魂材料体系。
- 月球、火星、金星和水星前缀的传统金属矿保留原模组物品，只把物品加入对应基础金属矿辞并熔成对应的统一金属；不会把 `venus_iron_ore` 之类替换成原版铁矿。Eternal Starlight 的星核、星辉钻石、玛拉石和冰晶等特殊资源则保留独立物品，加入宝石矿辞并走 Tinkers 镶嵌属性。
- 钢、青铜、黄铜、电银、康铜、因瓦、暗钢等二级材料的原矿不会作为正常生存资源：JEI/EMI/REI 中隐藏，生存尝试挖掘时替换为对应石材。已生成的旧区块不会自动重写，管理员仍可在创造模式处理。
- Neo Tinkers 没有提供熔融流体的已发现金属会获得 `kubejs:molten_<metal>` 作为熔炼目标；常见 EIO/科技合金同时会注册真正的 Neo Tinkers 材料，其他新发现的金属至少可被熔炼，不自动伪造合金炉配方或世界生成。
- `server_scripts/terra_ascension_equipment.js` 会移除原版与模组的工具、武器和护甲配方，包括木质和石质；木石路线改由 Tinkers 模板/部件直接制作。Avaritia/Re:Avaritia 保留；自定义 EIO、外太空和其他科技金属补充 Tinkers 护甲板、盾牌和弓臂属性，宝石统一作为 Tinkers 钻石镶嵌材料。LootJS 负责把奖励箱和新生成怪物的原始装备转成带材料属性的 Tinkers 装备。

调整二级矿石策略时，编辑 `TA_SECONDARY_ORE_METALS`；调整合金温度和时间时，编辑 `TA_METALS`。这些脚本需要完整重启才能注册新流体；配方和矿辞修改可使用 `/reload`。

- `startup_scripts/`：启动期内容；变更通常需要完全重启，实际行为按版本核实。
- `server_scripts/`：服务端配方和玩法逻辑，独立服务端必须可运行。
- `client_scripts/`：客户端表现，不承担服务端权威判定。
- `assets/`：项目资源，按实际资源系统命名空间组织。
- `data/`：数据包内容，格式和加载方式按目标版本核验。

不要把文档中的概念标识当成已存在的 registry ID。禁止加入示例假配方或每次登录重复设置生命上限的未测脚本。

当前 T0 服务端逻辑：

- `server_scripts/terra_ascension_t0_survival.js`：主世界温和重生点、早期怪物基线、主世界苦力怕阻断。
- `defaultconfigs/solcarrot-server.toml`：五颗心起点、不同食物永久增血和有上限的里程碑。
- `server_scripts/terra_ascension_t1_metallurgy.js`：缩短 Neo Tinkers T1 熔炼和浇铸等待。
- `server_scripts/terra_ascension_t2_ie_furnaces.js`：缩短 Immersive Engineering T2 非电炉窑等待。
