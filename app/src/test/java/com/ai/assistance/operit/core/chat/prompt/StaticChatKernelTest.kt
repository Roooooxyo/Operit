package com.ai.assistance.operit.core.chat.prompt

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * 静态内核的前缀稳定性契约。
 *
 * 这些断言守住的是“同样输入必须得到同样字节”：一旦某次改动让归一化或动态段包装
 * 变得不确定，服务端的前缀缓存就会静默失效，而功能测试完全看不出来。
 */
class StaticChatKernelTest {

    @Test
    fun `canonicalize unifies line endings and trailing whitespace`() {
        val crlf = "line one\r\nline two\r\n\r\n\r\n\r\nend   \r\n"
        val lf = "line one\nline two\n\nend"

        assertEquals(lf, StaticChatKernel.canonicalize(crlf))
        assertEquals(lf, StaticChatKernel.canonicalize(lf))
    }

    @Test
    fun `canonicalize collapses excessive blank lines`() {
        val input = "a\n\n\n\n\nb"
        assertEquals("a\n\nb", StaticChatKernel.canonicalize(input))
    }

    @Test
    fun `fingerprint is stable for identical text and differs for changed text`() {
        val prompt = "stable prefix with tool list"
        assertEquals(
            StaticChatKernel.fingerprint(prompt),
            StaticChatKernel.fingerprint(prompt)
        )
        assertNotEquals(
            StaticChatKernel.fingerprint(prompt),
            StaticChatKernel.fingerprint("$prompt ")
        )
        assertEquals(16, StaticChatKernel.fingerprint(prompt).length)
    }

    @Test
    fun `wrapDynamicSection returns empty for blank body`() {
        assertEquals("", StaticChatKernel.wrapDynamicSection("workspace", "   \n  "))
    }

    @Test
    fun `wrapDynamicSection keeps volatile content after the stable marker`() {
        val wrapped = StaticChatKernel.wrapDynamicSection("workspace", "root=/sdcard/work")

        assertTrue(wrapped.startsWith("<dynamic_context"))
        assertTrue(wrapped.contains("<section name=\"workspace\">"))
        assertTrue(wrapped.endsWith("</dynamic_context>"))
        assertTrue(wrapped.contains("root=/sdcard/work"))
    }

    @Test
    fun `sortedByName removes collection iteration order`() {
        val shuffled = listOf("gamma", "alpha", "beta")
        val sorted = StaticChatKernel.sortedByName(shuffled) { it }

        assertEquals(listOf("alpha", "beta", "gamma"), sorted)
        assertEquals(
            StaticChatKernel.sortedByName(listOf("beta", "gamma", "alpha")) { it },
            sorted
        )
    }
}