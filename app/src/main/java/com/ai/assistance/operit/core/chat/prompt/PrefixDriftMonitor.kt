package com.ai.assistance.operit.core.chat.prompt

import com.ai.assistance.operit.core.chat.hooks.PromptTurn
import com.ai.assistance.operit.core.chat.hooks.PromptTurnKind
import com.ai.assistance.operit.util.AppLogger
import java.util.concurrent.ConcurrentHashMap

/**
 * 前缀漂移监测。
 *
 * 前缀缓存只在“从头开始逐 token 一致”时生效，一旦历史中段被改写，改写点之后的全部
 * 缓存作废，而功能表现完全正常，只有账单会变。这里在每次请求前记录一份轻量指纹快照，
 * 下一轮与之比对：
 *
 * - 正常情况：历史只追加，公共前缀等于上一轮长度（允许末条被替换，容差 1）；
 * - 异常情况：公共前缀明显短于上一轮，说明历史被重写，日志里会打出首个分歧位置。
 *
 * 只保留指纹，不保存正文，也没有常驻任务。
 */
object PrefixDriftMonitor {

    private const val TAG = "PrefixDriftMonitor"

    private data class Snapshot(
        val systemFingerprint: String,
        val turnFingerprints: List<String>
    )

    private val snapshots = ConcurrentHashMap<String, Snapshot>()

    fun observe(chatId: String?, history: List<PromptTurn>) {
        if (chatId.isNullOrBlank() || history.isEmpty()) {
            return
        }

        val systemFingerprint =
            StaticChatKernel.fingerprint(
                history.firstOrNull { it.kind == PromptTurnKind.SYSTEM }?.content.orEmpty()
            )
        val turnFingerprints =
            history
                .filter { it.kind != PromptTurnKind.SYSTEM }
                .map { turn -> "${turn.kind}|${StaticChatKernel.fingerprint(turn.content)}" }

        val previous = snapshots[chatId]
        if (previous != null) {
            report(chatId, previous, systemFingerprint, turnFingerprints)
        }
        snapshots[chatId] = Snapshot(systemFingerprint, turnFingerprints)
    }

    fun reset(chatId: String?) {
        if (chatId.isNullOrBlank()) {
            return
        }
        snapshots.remove(chatId)
    }

    private fun report(
        chatId: String,
        previous: Snapshot,
        systemFingerprint: String,
        turnFingerprints: List<String>
    ) {
        if (previous.systemFingerprint != systemFingerprint) {
            AppLogger.w(
                TAG,
                "chat=$chatId 系统前缀变化 ${previous.systemFingerprint} -> $systemFingerprint，" +
                    "缓存将从系统消息处失效"
            )
        }

        val commonPrefix = commonPrefixLength(previous.turnFingerprints, turnFingerprints)
        if (isAppendedOnly(commonPrefix, previous.turnFingerprints.size)) {
            return
        }

        AppLogger.w(
            TAG,
            "chat=$chatId 历史被重写：首个分歧位置=$commonPrefix，" +
                "上一轮条数=${previous.turnFingerprints.size}，本轮条数=${turnFingerprints.size}，" +
                "该位置之后的缓存全部失效"
        )
    }

    internal fun commonPrefixLength(previous: List<String>, current: List<String>): Int {
        val limit = minOf(previous.size, current.size)
        var index = 0
        while (index < limit && previous[index] == current[index]) {
            index++
        }
        return index
    }

    /**
     * 公共前缀是否覆盖“上一轮全部内容（允许末条被替换）”。
     *
     * 末条容差 1 是必要的：本轮的用户消息或工具结果会替换掉上一轮末尾那条占位内容，
     * 这属于正常追加语义，不算重写。
     */
    internal fun isAppendedOnly(commonPrefix: Int, previousSize: Int): Boolean {
        return commonPrefix >= previousSize - 1
    }
}