---
title: 摘要时机与前缀监测
status: done
---

# 03 摘要时机与前缀监测 [DONE]

## 旧实现

- `EnhancedAIService.processToolResults` 每完成一批工具调用就估算窗口，超过阈值立即回调 `onTokenLimitExceeded`。
- `MessageCoordinationDelegate.handleTokenLimitExceeded` 收到信号后马上启动 `summarizeHistory(autoContinue = true)`。
- 也就是说，一次包含多轮工具调用的任务，可能在同一个回合内反复总结、反复重建历史，每次重建都让服务端前缀缓存归零。

## 意图修正

- 摘要只在「一个完整回合结束」时发生，一个回合最多一次。
- 任何导致历史中段被改写的路径都要能在日志里被看见，而不是只在账单上体现。

## 新实现

- `handleTokenLimitExceeded` 改为登记：写入 `pendingSummaryByChatId`，同一会话重复信号只保留一条。
- 新增 `onTurnFinished(chatId)`，由 `ChatServiceCore` 的 `onTurnComplete` 在回合真正结束时调用，此时才启动摘要。
- 新增 `PrefixDriftMonitor`：每轮请求前记录系统提示与每条 turn 的指纹，下一轮比对公共前缀；公共前缀覆盖上一轮（允许末条被替换）视为正常追加，否则以 WARN 打出首个分歧位置。
- 监测快照在 `EnhancedAIService.releaseChatInstance` 时清理，不随会话长期驻留。

## 影响

- 长任务不再在工具循环中途被打断前缀；摘要完成后自动继续的行为保持不变。
- 历史被任何路径改写时，`PrefixDriftMonitor` 标签会直接指出从第几条 turn 开始失效。