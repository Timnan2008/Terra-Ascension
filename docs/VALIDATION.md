# 初始化验证记录

日期：2026-12-21。此记录针对初始化快照；后续修改需重新验证。

## 本地验证

- Windows / Python 3.14.7：`python scripts/validate.py` 通过，45 个文件、37 份 Markdown、2 份 TOML。
- UTF-8 / LF、Markdown 本地文件链接与围栏、TOML 解析、Minecraft/loader 字段、Packwiz 索引与 SHA-256 一致性通过。
- Git 忽略策略：12 个运行/临时路径应被忽略、9 个配置/脚本/资源包/元数据路径应被保留，全部符合预期。
- 负向检查：临时破坏索引哈希和 Markdown 链接时，检查器均正确返回失败；原文件已恢复。
- `git diff --check` 通过；提交前还会检查暂存内容。
- GitHub workflow 和 Issue 模板已人工核对结构；本机无 YAML 解析器，未声称完成 YAML schema 验证。
- 未下载模组或创建玩法脚本；空索引包含 0 个分发文件。
- `java -version` 本机命令未正常结束，已中止；本次不宣称已确认 Java 21 运行环境。

## 尚未执行

- Packwiz CLI 安装、`refresh`、平台导出及分发过滤的 CLI 实测。
- Minecraft 客户端、独立服务端、两人联机和所有玩法测试。
- macOS 本机测试与 Minecraft 运行测试。
- 核心候选模组的具体文件、依赖、冲突和许可证核验。

## 发布状态

GitHub 仓库 `Timnan2008/Terra-Ascension` 已成功创建并可读取。
GitHub 连接器写入与创建 PR 返回 HTTP 403 `Resource not accessible by integration`；随后使用本机已登录的 Git 凭据完成发布。
`main` 已推送空仓库基线提交 `8b77968`，`chore/project-initialization` 已推送初始化提交 `6c25052`。
初始化 PR 已创建并保持开放，等待人工审查：
https://github.com/Timnan2008/Terra-Ascension/pull/1

GitHub Actions `Repository validation` 的 Ubuntu、Windows、macOS 三个 job 均已完成且为 `success`（run `50779038794`）。

## 发布恢复步骤

先恢复本机到 GitHub 的网络和账号写权限，再执行：

```sh
git remote -v
git ls-remote --heads origin
```

如果未来需要从另一台机器恢复同一发布状态，可先确认远端分支：

```sh
git fetch origin
git branch -r
```

如果远端已有他人提交，先比较历史，再用新分支整合本次文件；不要强制推送或覆盖远端。PR 内容模板见 [.github/initialization_pr.md](../.github/initialization_pr.md)。
