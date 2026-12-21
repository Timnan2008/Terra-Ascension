# 贡献规范

## 初次加入

先阅读 [README](README.md)、[AGENTS.md](AGENTS.md)、[Codex 接手指南](docs/CODEX_HANDOFF.md) 与 [开发指南](docs/DEVELOPMENT.md)。两位开发者分别使用自己的 GitHub 账号、克隆目录和 Codex 会话。

仓库所有者需在 GitHub 的 Settings → Collaborators 中邀请另一位开发者；本次初始化不替你发送邀请。没有写权限时使用 fork + PR。不要共享账号、令牌或 Minecraft 登录文件。

## 分支约定

| 分支 | 用途 | 合并目标 |
| --- | --- | --- |
| `main` | 可复现的稳定项目状态，不等于可玩发行版 | 人工审查后接收阶段成果 |
| `dev` | 日常开发集成 | `main` |
| `feature/*` | 单一功能 | `dev` |
| `fix/*` | 修复 | `dev` |
| `docs/*` / `chore/*` | 文档与工具 | `dev` |

初始化例外：空仓库先建立仅包含 `.gitattributes` 的 `main` 基线，完整初始化从 `chore/project-initialization` 提 PR 到 `main`。合并后，由维护者从更新后的 `main` 创建 `dev`，避免 `dev` 提前停留在空基线。

```sh
git switch main
git pull --ff-only origin main
git switch -c dev
git push -u origin dev
```

上述创建步骤只执行一次；如果 `dev` 已存在，请 `git fetch origin` 后切换现有分支，不覆盖它。日常流程：

```sh
git switch dev
git pull --ff-only origin dev
git switch -c feature/compatibility-audit
# 完成一项范围明确的改动
python scripts/validate.py
git diff --check
git status --short
git add <明确列出的文件>
git diff --cached
git commit -m "docs: record core mod compatibility evidence"
git push -u origin feature/compatibility-audit
```

macOS 使用 `python3`。`<明确列出的文件>` 是需要替换的占位符，不可原样执行。随后打开目标为 `dev` 的 PR，由另一人审查。分支保护和必需检查规则尚未配置，建议启用至少一人审查与仓库验证。

## 任务分工

在 Issue 写清范围、负责人、依赖、验收标准及可能修改的文件。两人可分别负责玩法设计与兼容性研究，或不同机制；涉及共享的 `pack.toml`、`index.toml`、任务文件时先约定由谁整合。

同一台电脑同时工作需不同克隆或 `git worktree`。不要让两个会话共用同一个可写目录。遇到索引冲突时先合并实际配置和模组元数据，再运行 `packwiz refresh` 重新生成索引，不能随意选择一方的整个索引。

## 提交与 PR

使用 `docs:`、`chore:`、`feat:`、`fix:` 等清晰前缀；一次提交聚焦一个问题。PR 应说明触发场景、最终行为、验证结果、待验证项和相关 Issue。更新 [CHANGELOG](CHANGELOG.md) 的 Unreleased 部分，不创建虚假的发布记录。

提交前确认：无 JAR、存档、运行日志或私密信息；新增模组有具体来源和依赖记录；玩法改动有多人测试计划；索引与实际文件一致。不使用强制推送解决共享历史冲突，不自动合并。

## 许可

项目许可证由维护者另行决定。贡献素材需要记录原创来源或授权；第三方模组的下载元数据不改变原作者许可。公开发布前逐项确认分发权限。
