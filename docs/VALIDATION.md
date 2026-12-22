# 验证记录

日期：2026-12-22。此记录覆盖 T0、T1 和 T2 的静态实现；游戏运行验证仍未执行。

## 已执行或已准备

- 已重建 `index.toml`，纳入当前实际的配置、KubeJS、任务文件和 `.pw.toml` 模组元数据，并同步 `pack.toml` 的索引哈希。
- 2026-12-22：`python scripts/validate.py` 通过（311 个仓库文件、37 份 Markdown、205 份 TOML；Packwiz 索引一致）；`git diff --check` 通过。
- 检查范围包括 UTF-8 / LF、Markdown 本地文件链接与围栏、TOML 解析、Minecraft/loader 字段、Packwiz 索引内容和 SHA-256。
- GitHub workflow 和 Issue 模板已人工核对结构；本机无 YAML 解析器，未声称完成 YAML schema 验证。
- `java -version` 本机命令未正常结束，未宣称已确认 Java 21 运行环境。

## 尚未执行

- Minecraft 客户端、独立服务端、两人联机和所有玩法测试。
- macOS 本机测试与 Minecraft 运行测试。
- KubeJS 脚本、FTB Quests SNBT、Spice of Life 配置和 Immersive Engineering 默认配置的游戏内加载。
- Packwiz CLI 安装、`refresh`、平台导出及分发过滤的 CLI 实测；当前 CLI 不在 PATH 中。
- 旧存档配置迁移、机器配方实际倍率与跨版本依赖/许可证的完整核验。

## 重要边界

静态检查通过不等于整合包已经启动或可玩。T0、T1、T2 的配置、脚本和任务已写入，但没有在固定 Minecraft 实例中标记为 Verified。

Packwiz CLI 缺失时，索引只能通过离线脚本按检查器规则重建；安装 CLI 后仍需运行 `packwiz refresh` 并复核 diff。

## 发布恢复步骤

```sh
git remote -v
git ls-remote --heads origin
```

如果远端已有他人提交，先比较历史，再用新分支整合本次文件；不要强制推送或覆盖远端。PR 内容模板见 [.github/initialization_pr.md](../.github/initialization_pr.md)。
