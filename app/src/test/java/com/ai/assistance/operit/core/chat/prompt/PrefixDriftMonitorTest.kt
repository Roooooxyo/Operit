package com.ai.assistance.operit.core.chat.prompt

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * 前缀漂移判定的契约。
 *
 * 判定过松会让真正的历史重写溜过去，过紧则每次正常追加都报警，所以这里把边界逐条钉死。
 */
class PrefixDriftMonitorTest {

    @Test
    fun `identical history reports full common prefix`() {
        val previous = listOf("user|a", "assistant|b", "tool_result|c")

        assertEquals(3, PrefixDriftMonitor.commonPrefixLength(previous, previous))
    }

    @Test
    fun `appending new turns keeps whole previous prefix`() {
        val previous = listOf("user|a", "assistant|b")
        val current = previous + listOf("user|new")

        val common = PrefixDriftMonitor.commonPrefixLength(previous, current)

        assertEquals(2, common)
        assertTrue(PrefixDriftMonitor.isAppendedOnly(common, previous.size))
    }

    @Test
    fun `replacing the last turn is tolerated`() {
        val previous = listOf("user|a", "assistant|b", "assistant|streaming")
        val current = listOf("user|a", "assistant|b", "assistant|final")

        val common = PrefixDriftMonitor.commonPrefixLength(previous, current)

        assertEquals(2, common)
        assertTrue(PrefixDriftMonitor.isAppendedOnly(common, previous.size))
    }

    @Test
    fun `rewriting a middle turn is reported as drift`() {
        val previous = listOf("user|a", "assistant|b", "user|c", "assistant|d")
        val current = listOf("user|a", "assistant|changed", "user|c", "assistant|d")

        val common = PrefixDriftMonitor.commonPrefixLength(previous, current)

        assertEquals(1, common)
        assertFalse(PrefixDriftMonitor.isAppendedOnly(common, previous.size))
    }

    @Test
    fun `summary replacement invalidates the whole history`() {
        val previous = listOf("summary|old", "user|a", "assistant|b")
        val current = listOf("summary|new", "user|a", "assistant|b")

        val common = PrefixDriftMonitor.commonPrefixLength(previous, current)

        assertEquals(0, common)
        assertFalse(PrefixDriftMonitor.isAppendedOnly(common, previous.size))
    }

    @Test
    fun `shorter history than previous is drift`() {
        val previous = listOf("user|a", "assistant|b", "user|c", "assistant|d")
        val current = listOf("user|a", "assistant|b")

        val common = PrefixDriftMonitor.commonPrefixLength(previous, current)

        assertEquals(2, common)
        assertFalse(PrefixDriftMonitor.isAppendedOnly(common, previous.size))
    }
}