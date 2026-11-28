package com.ai.assistance.operit.core.config

import com.ai.assistance.operit.data.model.SystemToolPromptCategory
import com.ai.assistance.operit.data.model.ToolParameterSchema
import com.ai.assistance.operit.data.model.ToolPrompt
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * 紧凑工具清单的渲染契约。
 *
 * 布局变化会直接改变系统提示的字节，所以这些断言同时充当缓存稳定性的护栏。
 */
class CompactToolPromptRendererTest {

    @Test
    fun `tool renders name description and marked arguments`() {
        val tool =
            ToolPrompt(
                name = "read_file",
                description = "Read the content of a file.",
                parametersStructured =
                    listOf(
                        ToolParameterSchema(name = "path", description = "file path", required = true),
                        ToolParameterSchema(
                            name = "environment",
                            description = "optional execution environment",
                            required = false
                        )
                    )
            )

        assertEquals(
            "- read_file: Read the content of a file. (args: path*, environment)",
            CompactToolPromptRenderer.renderTool(tool)
        )
    }

    @Test
    fun `parameter descriptions are dropped from the prompt body`() {
        val tool =
            ToolPrompt(
                name = "list_files",
                description = "List files in a directory.",
                parametersStructured =
                    listOf(
                        ToolParameterSchema(
                            name = "path",
                            description = "absolute path such as /sdcard/Download",
                            required = true
                        )
                    )
            )

        val rendered = CompactToolPromptRenderer.renderTool(tool)

        assertFalse(rendered.contains("absolute path"))
        assertTrue(rendered.endsWith("(args: path*)"))
    }

    @Test
    fun `tool without parameters omits argument section`() {
        val tool = ToolPrompt(name = "get_device_info", description = "Return device information.")

        assertEquals(
            "- get_device_info: Return device information.",
            CompactToolPromptRenderer.renderTool(tool)
        )
    }

    @Test
    fun `auxiliary text keeps only its first line truncated`() {
        val tool =
            ToolPrompt(
                name = "write_file",
                description = "Write text to a file.",
                details = "First line about the format.\nSecond line that must not appear.",
                notes = "x".repeat(200)
            )

        val rendered = CompactToolPromptRenderer.renderTool(tool)

        assertTrue(rendered.contains("First line about the format."))
        assertFalse(rendered.contains("Second line"))
        assertTrue(rendered.endsWith("…"))
    }

    @Test
    fun `category keeps header tools and footer in a stable order`() {
        val category =
            SystemToolPromptCategory(
                categoryName = "Available tools",
                categoryHeader = "Header line",
                tools =
                    listOf(
                        ToolPrompt(name = "a", description = "first"),
                        ToolPrompt(name = "b", description = "second")
                    ),
                categoryFooter = "Footer line"
            )

        assertEquals(
            "Available tools:\nHeader line\n- a: first\n- b: second\nFooter line",
            CompactToolPromptRenderer.renderCategory(category)
        )
    }

    @Test
    fun `legacy plain parameter string is preserved`() {
        val tool =
            ToolPrompt(
                name = "legacy_tool",
                description = "Legacy definition.",
                parameters = "a, b"
            )

        assertEquals(
            "- legacy_tool: Legacy definition. (args: a, b)",
            CompactToolPromptRenderer.renderTool(tool)
        )
    }
}