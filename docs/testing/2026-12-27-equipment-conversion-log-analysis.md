# 2026-12-27 装备来源转换日志复盘

此报告记录当时的开箱后备路径。当前 `main` 已改为仅通过 LootJS 转换新生成的箱子战利品；旧箱和玩家存入的物品保持原样。

## 环境与证据

- 原始资料：本地提供的 `latest.log`、`debug.log`、`server(1).log`；不将完整日志或玩家信息提交到仓库。
- 日志中的服务端：Linux amd64、Java 21.0.13.1、Minecraft 1.21.1、NeoForge 21.1.268、Neo Tinkers 3.12.1-v41-exp。
- 分析对象：修复前的 `terra_ascension_equipment.js`。本报告不是修复后运行验收。

## 复现记录

| 操作 / 前置状态 | 预期 | 日志实际结果 | 判定 |
| --- | --- | --- | --- |
| 启动服务端并加载装备脚本 | 展开装备标签 | 所有装备标签报 `Cannot find function getItems in object net.minecraft.world.item.crafting.Ingredient`；`Equipment lists: tagged=5, disabled=419` | 失败 |
| 打开含原版装备的箱子 | 转为 Neo Tinkers 装备 | 出现 `Menu opened: ...ChestMenu`，随后 `Cannot convert LazyMaterial{tconstruct:iron} to ...MaterialVariantId`，堆栈落在 `taMaterialNBT` | 失败 |
| 与提供原版装备的村民交互 | 替换交易结果 | 同样的材料转换错误，随后 `Merchant entity minecraft:villager: offers=2, converted=0` | 失败 |
| 检查 LootJS | 生成掉落时转换 | `LootJS is missing; using the container-open fallback`；因此当前实例只能依靠容器打开后备路径 | 未加载 |

错误在箱子菜单打开后、生成替代装备时出现，说明事件监听本身已经触发。装备标签展开失败使部分物品根本不会进入替换流程；材料列表的 Rhino 重载错误使进入流程的物品也无法生成 Neo Tinkers 装备。怪物装备调用同一个生成函数，受到相同错误影响。

## 修复后验收

1. 在同版本的独立服务端完整重启，确认 `Equipment lists: tagged=` 明显多于 5，日志不再出现 `getItems` / `getItemIds` 错误。
2. 分别打开旧存档中含铁剑、钻石镐、弩及模组装备的箱子，并检查 Lootr 和箱子矿车；确认物品确实变为有材料属性的 Neo Tinkers 装备，日志出现 `Container ... converted`。
3. 交易武器匠、工具匠、盔甲匠、制箭师和旧存档村民；确认报价和实际所得都已转换，价格、使用次数不变，日志出现 `converted`，不再有 `MaterialVariantId` 错误。
4. 召唤带原版装备的怪物，确认装备转换，区块卸载和重新载入后不重复转换；两位玩家同时打开容器和交易窗口进行回归检查。

以上修复后游戏测试尚未执行。客户端、macOS 与双人联机也尚未执行。

本地静态检查：`node --check kubejs/server_scripts/terra_ascension_equipment.js`、`packwiz refresh`、`python scripts/validate.py`、`git diff --check` 均通过；这些检查不验证 Neo Tinkers 在游戏内成功创建装备。
