---
title: 工具清单压缩
status: done
---

# 02 工具清单压缩 [DONE]

## 旧实现

- 系统提示的 `AVAILABLE_TOOLS_SECTION` 由 `SystemToolPromptCategory.toString()` 渲染。
- 每个工具都输出完整参数描述：`path (file path), environment (optional, execution environment. Values: ...)`。
- 内置工具的参数描述累计约 3.1 万字符，加上工具描述与 `details`、`notes`，XML 模式下每次请求都会重复整段。

## 意图修正

- 参数名与必填性决定调用格式能否写对，参数长句描述的信息量远低于其占用的 token。
- 保留工具名、工具描述、参数名与必填标记，以及说明的首行，其余细节交给工具调用 API 的结构化 schema。

## 新实现

- 新增 `CompactToolPromptRenderer`：渲染 `- name: description (args: a*, b) | 说明首行`。
- `SystemToolPrompts.renderToolPromptFromAvailableTools` 与记忆工具渲染改用紧凑版。
- 工具调用 API（`tools` 字段）仍使用完整 `parametersStructured`，参数语义不丢失。
- `ToolPrompt.toString()` 与其 `SystemToolPromptCategory.toString()` 保持不变，作为完整渲染的备用路径。

## 影响

- XML 模式系统提示中工具段的参数描述被移除，约减少三万字符。
- 模型仍能拿到参数名与必填标记，调用格式不变，只是不再看到每个参数的长句解释。
