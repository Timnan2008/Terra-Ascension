# 服务端脚本

放置经过验证的服务端配方、事件与多人玩法逻辑。不得引用客户端专用类；世界状态与玩家状态要区分，更新应幂等。

`terra_ascension_metals.js` 负责 Neo Tinkers 金属熔炼、矿辞统一、材料矿石禁用和配方查看器隐藏。本说明不分发。

`terra_ascension_equipment.js` 移除原版与模组工具、武器和护甲配方，包括木质和石质；木石路线改由 Neo Tinkers 模板/部件直接制作，Avaritia/Re:Avaritia 除外。金属装备由 Neo Tinkers 部件浇铸制作，并把 `c:gems` / `forge:gems` 宝石接到 Tinkers 钻石镶嵌词条。借助 LootJS，它还会把奖励箱中的原始装备和新生成怪物身上的原始装备转换成带对应材料属性的 Tinkers 工具/护甲。

`terra_ascension_t0_survival.js` 负责 T0 主世界温和重生点选择、早期怪物生命/攻击基线和主世界苦力怕阻断。玩家首次进入时还会执行一次 10 HP 基线迁移，用于修复已经创建但仍是 20 HP 的旧玩家；迁移标记写入玩家数据后，后续食物生命成长完全交给 `defaultconfigs/solcarrot-server.toml` 的 Spice of Life: Carrot Edition 管理。僵尸/骷髅系为 10 HP，蜘蛛为 9 HP。

`terra_ascension_t1_metallurgy.js` 只缩短 Neo Tinkers 已注册熔炼、矿石熔炼和浇铸冷却配方的时间，不改变材料消耗、温度或产出量；没有对应时间字段的配方会被保留。

`terra_ascension_t2_ie_furnaces.js` 缩短 Immersive Engineering 焦炉、高炉和合金炉的配方时间。电力多方块的时间/能耗倍率使用 `defaultconfigs/immersiveengineering-server.toml` 的官方服务端配置键。
