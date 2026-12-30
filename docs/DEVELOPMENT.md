# 开发环境与工作流

## 环境

| 工具 | 用途 | 要求 |
| --- | --- | --- |
| Git | 分支、审查与同步 | Windows / macOS 均可 |
| Java | 游戏和未来 NeoForge 开发 | 21；检查实际启动器使用的运行时 |
| Python | 本仓库静态验证 | 3.11+，标准库即可 |
| Packwiz | 模组元数据、索引和导出 | 支持 NeoForge 的构建，安装方法见 [PACKWIZ.md](PACKWIZ.md) |
| Minecraft 启动器 | 隔离客户端测试实例 | 具体启动器与导入路径待实测 |

纯文档开发只需要 Git 和 Python。仓库不是 `.minecraft` 目录，不在根目录启动游戏或服务器。

## Windows PowerShell

```powershell
git clone https://github.com/Timnan2008/Terra-Ascension.git
Set-Location Terra-Ascension
git status --short --branch
git switch chore/project-initialization
py -3 --version
py -3 scripts/validate.py
java -version
```

初始化 PR 合并前使用上述分支；合并后按 [贡献规范](../CONTRIBUTING.md) 切换 `dev`。`py -3` 选择的解释器需至少 3.11；没有 `py` 时可使用符合版本要求的 `python`。

## macOS 终端

```sh
git clone https://github.com/Timnan2008/Terra-Ascension.git
cd Terra-Ascension
git status --short --branch
git switch chore/project-initialization
python3 --version
python3 scripts/validate.py
java -version
```

Apple Silicon 与 Intel 的工具架构应与本机匹配。仓库文件使用 UTF-8 / LF，不用大小写差异区分两个文件；避免依赖 Windows 盘符、个人用户名和本机绝对路径。

## 目录职责

配置、模组元数据和项目自有资源是版本控制对象；运行目录、存档、日志、缓存和构建产物不是。各目录内的 README 描述具体边界。KubeJS 的启动、服务端和客户端脚本分别放置，先核实版本对应 API，再编写最小可测试逻辑。

T0–T2 的 FTB Quests 定义已入库。修改后在隔离实例中验证任务加载、前置和奖励领取。只提交任务定义，玩家进度留在测试存档。

## 从文档走向可运行原型

1. 完成核心模组核验，锁定具体版本和 loader 最低要求。
2. 先建立最小客户端和独立服务端，记录启动与两人连接结果。
3. 仅加入一条原始生存路径，按 [TESTING.md](TESTING.md) 检查。
4. 逐步加入食品、怪物与工业机制，每步记录影响和回归结果。

单人整合服务端成功不能替代独立服务端测试。不要把完整个人实例覆盖到仓库中。

## 日常检查

```sh
python scripts/validate.py
git diff --check
git diff --stat
git status --short --branch
```

macOS 使用 `python3`。分发文件变化还需 `packwiz refresh`；脚本与配置变化还需实际游戏测试。CI 的仓库检查不会启动 Minecraft。

## 自定义 NeoForge 模组

当前不创建 Gradle 工程。只有已证明 KubeJS 或现成模组无法满足需求时，再提出独立设计：固定 NeoForge / Java 21、隔离客户端代码、明确服务端持久化与同步、建立独立测试和构建产物发布流程。优先放入独立子项目，避免污染整合包分发根目录。
