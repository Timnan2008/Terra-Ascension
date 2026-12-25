# 验证记录

日期：2026-12-22。此记录覆盖 T0、T1 和 T2 的静态实现；游戏运行验证仍未执行。

## 已执行或已准备

- 已安装 Packwiz CLI 到本机忽略目录 `tools/bin/packwiz.exe`（不提交），并在 2026-12-24 用真实 `packwiz refresh` 重建 `index.toml`（807 个分发条目），同步 `pack.toml` 索引哈希。
- 修正 `.packwizignore` 白名单写法为 `!config/**` 等（带尾斜杠的 `!/config/` 不被 packwiz 识别，会生成空索引）。
- 统一了 `config/` 与 `kubejs/config/` 下游戏生成文件的末尾换行和行尾空白，使静态检查可继续执行。
- 2026-12-24：`python scripts/validate.py` 通过（855 个仓库文件、39 份 Markdown、393 份 TOML；Packwiz 索引一致）；`git diff --check` 通过。
- 检查范围包括 UTF-8 / LF、Markdown 本地文件链接与围栏、TOML 解析、Minecraft/loader 字段、Packwiz 索引内容和 SHA-256。
- GitHub workflow 和 Issue 模板已人工核对结构；本机无 YAML 解析器，未声称完成 YAML schema 验证。
- `java -version` 本机命令未正常结束，未宣称已确认 Java 21 运行环境。

## 尚未执行

- Minecraft 客户端、独立服务端、两人联机和所有玩法测试。
- macOS 本机测试与 Minecraft 运行测试。
- KubeJS 脚本、FTB Quests SNBT、Spice of Life 配置和 Immersive Engineering 默认配置的游戏内加载。
- Packwiz CLI 平台导出（`modrinth export` / `curseforge export`）及导出产物的分发过滤实测。
- 旧存档配置迁移、机器配方实际倍率与跨版本依赖/许可证的完整核验。

## 重要边界

静态检查通过不等于整合包已经启动或可玩。T0、T1、T2 的配置、脚本和任务已写入，但没有在固定 Minecraft 实例中标记为 Verified。

`packwiz refresh` 只读取根目录 `pack.toml` 与 `.packwizignore`，不联网；新增、删除或修改分发内容后必须重新运行，并复核 `index.toml`、`pack.toml` 的 diff。`config/inventoryprofilesnext/` 下的按世界目录是游戏运行时生成的实例数据，后续应确认是否继续纳入分发索引。

## 发布恢复步骤

```sh
git remote -v
git ls-remote --heads origin
```

如果远端已有他人提交，先比较历史，再用新分支整合本次文件；不要强制推送或覆盖远端。PR 内容模板见 [.github/initialization_pr.md](../.github/initialization_pr.md)。
