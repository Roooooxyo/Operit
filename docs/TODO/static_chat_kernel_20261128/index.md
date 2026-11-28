---
title: 静态对话内核
status: in progress
---

# 静态对话内核

## 原状

- 系统提示每轮由 `SystemPromptConfig.getSystemPrompt` 现场拼装，模板前部就是工作区上下文（路径、规则文件全文）。
- 工作区路径或规则文件任一变动，其后的工具清单、包索引全部失效，服务端前缀缓存从第一个 token 开始重算。
- 包索引、MCP 服务、Skill 列表按集合迭代顺序输出，加载时序变化即可让同样的功能产生不同字节。
- DeepSeek 的 usage 把缓存命中量放在顶层 `prompt_cache_hit_tokens`，解析层只读 OpenAI 的 `prompt_tokens_details.cached_tokens`，命中率在面板上恒为 0。

## 意图

- 让发往模型的前缀在字节层面稳定：同样的配置与历史，必然产生同样的前缀。
- 把每轮都可能变化的上下文集中到稳定前缀之后，使其变动不再影响缓存命中。
- 内核随 APK 编译、在应用进程内以纯函数运行，不引入后台进程或外部运行时。

## 兼容约束

- 不改变工具协议、工具名称、工具参数与调用格式。
- 不改变模型能力探测结果与工具可见性语义。
- 不改变用户自定义系统提示模板的占位符行为。
- 不新增设置项，默认行为即生效。

## 作用域

- `core/chat/prompt/StaticChatKernel`：文本归一化、前缀指纹、动态段包装、确定性排序。
- `core/config/SystemPromptConfig`：模板移除工作区占位，工作区上下文改在末尾以动态段追加；包、MCP、Skill 索引排序。
- `api/chat/enhance/ConversationService`：系统提示归一化并输出前缀指纹日志。
- `data/stats/ProviderUsageSnapshot`、`api/chat/llmprovider/OpenAIResponsesProvider`：读取 DeepSeek 顶层缓存命中字段。

## 非目标

- 不引入 DSH 本体、后台守护进程或独立的 Agent 运行时。
- 不改动会话摘要的触发阈值与摘要内容策略。
- 不改动工具描述的文案与数量，只调整其排列与所在位置。

## 验证

- `./gradlew :app:testDebugUnitTest --tests '*StaticChatKernelTest' --tests '*DeepseekPrefixCacheUsageTest'`
- 真机观察 `StaticChatKernel` 标签的 `system prefix fingerprint` 是否在多轮对话中保持不变。
- 对比改动前后同一会话的缓存命中量（usage 中的 `prompt_cache_hit_tokens`）。
