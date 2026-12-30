# Packwiz 管理与导出

## 当前布局

根目录 `pack.toml` 是唯一入口，`index.toml` 与其同级。`mods/` 存放模组 `.pw.toml`，配置和脚本使用实际游戏相对路径。这样不必把整个工程复制到一个独立 `packwiz/` 子目录，也避免 `../config` 越出分发根目录。

初始版本字段 `0.1.0-dev` 只是开发元数据标识，不是已发布版本。Minecraft 固定 1.21.1；NeoForge 固定 21.1.268，证据见 [COMPATIBILITY.md](COMPATIBILITY.md)。当前 Packwiz 元数据应始终与该 loader 基线对齐。

## 安装工具

按 [Packwiz 官方安装说明](https://packwiz.infra.link/installation/)获取自己系统/架构的 CLI，放到 PATH 或本机忽略目录 `tools/bin/`。两人记录同一构建来源、提交或构建标识及下载校验值；本次尚未选定 CLI 构建。

安装后在仓库根目录执行 `packwiz --help` 与 `packwiz init --help`，确认含 NeoForge 参数。已有 `pack.toml` 时不要再次 `init` 或 `--reinit`，以免重建现有设置。本项目没有强制安装 Go 的要求；只有选择源码编译时才需要额外工具链。

## 添加、更新与删除

先完成 [模组核验记录](MOD_LIST.md)，再从根目录操作。以下 `<...>` 代表待替换值，不能照抄执行：

```sh
packwiz modrinth install <已核验的具体版本页面URL>
packwiz curseforge install <已核验的具体文件页面URL>
packwiz update <已安装模组的名称>
packwiz remove <已安装模组的名称>
packwiz refresh
python scripts/validate.py
git diff -- pack.toml index.toml mods
```

安装时核对依赖提示，确认目标 loader、Minecraft 版本和端侧；不要用默认确认批量接受未知结果。需要保持某个模组版本时先查看 `packwiz pin --help`，记录固定理由。`packwiz update --all` 仅适用于有明确升级目标和完整回归测试的专用分支，日常不要无差别升级。

命令与元数据说明参见 [添加模组](https://packwiz.infra.link/tutorials/creating/adding-mods/) 和 [update](https://packwiz.infra.link/reference/commands/packwiz/update/)。平台支持标记不能替代实际运行测试。

## 配置、脚本与同步

分发内容变化后运行 `packwiz refresh`，检查 `index.toml` 中只包含必要游戏文件，再一起提交 `pack.toml`、`index.toml`、相关 `.pw.toml` 和实际内容。`pack.toml` 的索引哈希对应索引文件实际字节；统一 LF 避免 Windows/macOS 因换行差异误判。

`.packwizignore` 仅允许 `config/`、`defaultconfigs/`、`kubejs/`、`resourcepacks/`、`mods/` 进入候选分发范围，并排除 README、JAR 和运行产物。它与 `.gitignore` 作用不同：前者控制分发，后者控制 Git；所需资源包 ZIP 不应被一刀切忽略。

提交前可运行 `python scripts/check_packwiz_refresh.py`，检查 Packwiz 能否用 Git 可见文件在隔离目录生成完全一致的清单。输出同时列出客户端和专服应分发的模组数，以及各平台缺失下载元数据的条目。此检查不会导出或下载模组。

另一位贡献者拉取后取得相同元数据，在独立测试实例中安装。合并冲突时先解决真实配置和模组清单，再重新生成索引；不要手写猜测的校验值。

## 导出准备

模组、许可、端侧和启动测试完成后，按对应版本 CLI 的帮助执行：

```sh
packwiz refresh
packwiz modrinth export
packwiz curseforge export
packwiz curseforge export --side server
```

输出 `.mrpack` 或 ZIP 是分发产物，不回填 Git；放入 `dist/`。根目录默认 `Terra-Ascension*.zip` 和所有 `.mrpack` 已忽略，其他导出名应主动移动到 `dist/`。两种平台导出是不同发布目标，不要求每次同时发布。

[CurseForge 导出说明](https://packwiz.infra.link/tutorials/hosting/curseforge/)描述 `--side` 的选择方式；[Modrinth 导出说明](https://packwiz.infra.link/tutorials/hosting/modrinth/)描述端侧信息。服务端导出清单**不等于**包含 loader、Java、启动脚本并经过测试的完整服务端发行包。

未来服务端流程需另行验证：隔离目录、Java 21、相同 NeoForge 版本、仅服务端所需模组、配置分发、EULA 由实际运营者阅读接受、新世界启动和两人联机。不要把客户端专用依赖强塞进服务端。

## 平台限制

CurseForge 作者设置或平台访问方式可能限制第三方自动下载；出现阻塞应记录具体文件、错误和官方手动下载路径，不绕过限制。Modrinth 的存在也不保证每个候选都已发布或匹配目标平台。网络、速率限制和文件撤回会影响可复现下载。

跨平台导出可能需要把缺少对应平台元数据的模组作为 JAR 纳入输出，必须先确认许可与平台规则；不能把“导出成功”解释为“允许上传”。具体行为见上述两个官方导出说明。初始化尚未执行真实下载或导出，不提供空包下载链接。
