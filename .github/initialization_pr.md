# chore: initialize Terra Ascension project and Codex handoff

## 目的与范围

将空仓库初始化为可供两位开发者与 Codex 协作的 Minecraft 整合包项目。建立中文项目规则、设计文档、接手指南、版本管理和验收流程，明确区分规划与实现。

本 PR 包含中英文 README、AGENTS.md、贡献规范、八时代及关键机制设计、模组兼容性核验表、十二阶段路线图、目录说明、Issue/PR 模板、跨平台静态检查工作流，以及 Minecraft 1.21.1 / NeoForge 21.1.172 的 Packwiz 空基线。

由于原仓库为空，`main` 仅建立 `.gitattributes` 基线，本 PR 提交完整初始化内容。合并后再创建 `dev`；不自动合并本 PR。

## 验证

实际结果见 [初始化验证记录](../docs/VALIDATION.md)。仓库检查验证文档与元数据，不代表游戏运行成功。当前未安装 Packwiz CLI，未执行 Minecraft 客户端、独立服务端或多人测试。

## 未决事项

- 核心候选模组的确切版本、依赖、许可和 1.21.1 NeoForge 支持尚未核验。
- NeoForge 21.1.172 有官方来源，仍需按最终模组集最低版本要求调整。
- 太空、外星事件、食品成长和 Avaritia 实现待确认。
- 没有加入模组 JAR、配方、实际玩法脚本、任务数据或自定义模组。
- 项目许可证待选择，不含 LICENSE。

下一步优先开展 M2 核心兼容性调查，避免先实现无法满足的平台组合。
