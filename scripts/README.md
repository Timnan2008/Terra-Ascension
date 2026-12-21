# 仓库检查

在仓库根目录运行 `python scripts/validate.py`；macOS 通常使用 `python3`。要求 Git 和 Python 3.11+，无额外 Python 包。

脚本读取 Git 已跟踪及未忽略的待提交文件，检查文本、Markdown 基本结构和相对文件链接、TOML、Packwiz 索引及哈希。不修改文件，不下载模组，不重建索引，不启动 Minecraft，也不解析所有 YAML 或验证外链。

返回码 0 表示这些静态检查通过；失败时按输出修复。Packwiz 内容变更使用官方 CLI 的 `packwiz refresh`，不要把此检查器作为 Packwiz 替代实现。
