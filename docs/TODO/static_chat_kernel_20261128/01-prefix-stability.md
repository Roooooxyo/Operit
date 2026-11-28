---
title: 前缀稳定性
status: done
---

# 01 前缀稳定性 [DONE]

## 旧实现

- `SYSTEM_PROMPT_TEMPLATE` 与中文模板的第一段都是 `WORKSPACE_GUIDELINES_SECTION`。
- 该段由 `getWorkspaceGuidelines` 生成，包含工作区绝对路径、环境名、终端挂载说明与工作区规则文件全文。
- 包索引来自 `getEnabledPackageNames()`、`getAvailableServerPackages()` 与 `getAiVisibleSkillPackages()`，均为集合直接迭代。

## 意图修正

- 工作区上下文属于每轮可变状态，移到系统提示末尾，并用 `<dynamic_context>` 包裹。
- 包、MCP、Skill 索引按名称排序，消除加载时序带来的顺序差异。
- 系统提示在写入历史前统一换行与尾随空白，并输出前缀指纹便于对账。

## 新实现

- `StaticChatKernel.canonicalize` 统一 `\r\n` 为 `\n`、压缩三连空行、去掉尾随空白。
- `StaticChatKernel.wrapDynamicSection` 以固定标记包裹动态段，动态段恒在稳定前缀之后。
- `StaticChatKernel.fingerprint` 输出 16 位十六进制指纹，写入 `StaticChatKernel` 日志标签。
- `SystemPromptConfig` 模板不再包含工作区占位符；`getSystemPrompt` 在返回前追加动态段。
- `ConversationService.prepareConversationHistory` 在写入 SYSTEM turn 前做归一化并记录指纹。

## 影响

- 稳定前缀 = 系统模板 + 包索引 + 工具清单，与工作区、记忆、角色外挂解耦。
- 工作区路径变化、规则文件编辑不再使工具清单缓存失效。
