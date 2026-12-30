# 仓库检查

在仓库根目录运行 `python scripts/validate.py`；macOS 通常使用 `python3`。要求 Git 和 Python 3.11+，无额外 Python 包。

脚本读取 Git 已跟踪及未忽略的待提交文件，检查文本、Markdown 基本结构和相对文件链接、TOML、Packwiz 索引及哈希、跨平台文件名冲突，以及 KubeJS 数据与资源 JSON 的语法和重复键。不修改文件，不下载模组，不重建索引，不启动 Minecraft，也不解析所有 YAML 或验证外链。

返回码 0 表示这些静态检查通过；失败时按输出修复。Packwiz 内容变更使用官方 CLI 的 `packwiz refresh`，不要把此检查器作为 Packwiz 替代实现。

## 游戏脚本的离线回归

使用 Node.js 22，在仓库根目录运行 `node --test scripts/equipment-storage.test.mjs scripts/test_t0_spawn.js`。测试用模拟环境执行仓库里的真实脚本，检查玩家存入的装备、奖励箱、交易及 T0 出生点。Minecraft 与双人联机仍按验收计划单独验证。

## 分发回归与复验

- 用 `python scripts/test_validate.py` 验证检查器能识别损坏的元数据和重复 JSON 键。
- 用 `python scripts/check_packwiz_refresh.py` 在项目的临时目录复制 Git 可见的分发文件，实际调用 Packwiz 并比较两份清单。可用 `--packwiz` 指定本机二进制。检查不修改工作目录的清单，也不下载整套模组。
