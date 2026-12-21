# 初始化验证记录

日期：2026-12-21。此记录针对初始化快照；后续修改需重新验证。

## 本地验证

- Windows / Python 3.14.7：`python scripts/validate.py` 通过，45 个文件、37 份 Markdown、2 份 TOML。
- UTF-8 / LF、Markdown 本地文件链接与围栏、TOML 解析、Minecraft/loader 字段、Packwiz 索引与 SHA-256 一致性通过。
- Git 忽略策略：12 个运行/临时路径应被忽略、9 个配置/脚本/资源包/元数据路径应被保留，全部符合预期。
- 负向检查：临时破坏索引哈希和 Markdown 链接时，检查器均正确返回失败；原文件已恢复。
- `git diff --check` 通过；提交前还会检查暂存内容。
- GitHub workflow 和 Issue 模板已人工核对结构；本机无 YAML 解析器，未声称完成 YAML schema 或 GitHub 执行验证。
- 未下载模组或创建玩法脚本；空索引包含 0 个分发文件。
- `java -version` 本机命令未正常结束，已中止；本次不宣称已确认 Java 21 运行环境。

## 尚未执行

- Packwiz CLI 安装、`refresh`、平台导出及分发过滤的 CLI 实测。
- Minecraft 客户端、独立服务端、两人联机和所有玩法测试。
- macOS 本机测试与 GitHub Actions 远端执行。
- 核心候选模组的具体文件、依赖、冲突和许可证核验。

## 发布状态

GitHub 仓库 `Timnan2008/Terra-Ascension` 已能读取，初始化检查时没有分支。
GitHub 连接器创建文件返回 HTTP 403 `Resource not accessible by integration`。
本机 Git 连接 GitHub 也出现连接重置。最终推送结果将在本文件补充。

## 发布恢复步骤

先恢复本机到 GitHub 的网络和账号写权限，再执行：

```sh
git remote -v
git ls-remote --heads origin
```

确认远端仍为空时可一次推送基线与初始化分支：

```sh
git push --atomic origin main chore/project-initialization
```

如果远端已有他人提交，先 `git fetch origin` 并比较历史，再用新分支整合本次文件；不要强制推送或覆盖远端。推送成功后创建 `chore/project-initialization` → `main` 的 PR，内容可复制 [.github/initialization_pr.md](../.github/initialization_pr.md)，不要自动合并。
