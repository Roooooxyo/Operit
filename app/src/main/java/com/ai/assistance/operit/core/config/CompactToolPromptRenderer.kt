package com.ai.assistance.operit.core.config

import com.ai.assistance.operit.data.model.SystemToolPromptCategory
import com.ai.assistance.operit.data.model.ToolPrompt

/**
 * 系统提示里的工具清单紧凑渲染。
 *
 * XML 模式下工具说明要整段写进系统提示，每次请求都会重复。参数描述是其中最大的一块：
 * 上百个工具的逐个参数说明累计数万字符，而对模型实际调用来说，参数名与必填性才是
 * 决定格式能否写对的关键，长句描述多数情况下只是重复工具描述里已经说过的内容。
 *
 * 因此这里只保留：工具名 + 工具描述 + 参数名（`*` 表示必填）+ 说明的首行。
 * 工具调用 API（tools 字段）不受影响，仍然使用完整的结构化 schema。
 */
object CompactToolPromptRenderer {

    private const val MAX_AUXILIARY_LINE = 120
    private const val AUXILIARY_SEPARATOR = " | "

    fun renderCategory(category: SystemToolPromptCategory): String {
        val builder = StringBuilder()
        if (category.categoryName.isNotEmpty()) {
            builder.append(category.categoryName).append(':')
        }
        if (category.categoryHeader.isNotEmpty()) {
            builder.append('\n').append(category.categoryHeader)
        }
        if (category.tools.isNotEmpty()) {
            builder.append('\n')
            builder.append(category.tools.joinToString("\n") { renderTool(it) })
        }
        if (category.categoryFooter.isNotEmpty()) {
            builder.append('\n').append(category.categoryFooter)
        }
        return builder.toString()
    }

    fun renderTool(tool: ToolPrompt): String {
        val builder = StringBuilder()
        builder.append("- ").append(tool.name).append(": ").append(tool.description.trim())

        val arguments = renderArgumentList(tool)
        if (arguments.isNotEmpty()) {
            builder.append(" (args: ").append(arguments).append(')')
        }

        appendAuxiliary(builder, tool.details)
        appendAuxiliary(builder, tool.notes)
        return builder.toString()
    }

    private fun renderArgumentList(tool: ToolPrompt): String {
        val structured = tool.parametersStructured.orEmpty()
        if (structured.isNotEmpty()) {
            return structured.joinToString(", ") { parameter ->
                if (parameter.required) "${parameter.name}*" else parameter.name
            }
        }
        return tool.parameters.trim().replace("\n", " ")
    }

    private fun appendAuxiliary(builder: StringBuilder, text: String) {
        val line = firstLine(text)
        if (line.isEmpty()) {
            return
        }
        builder.append(AUXILIARY_SEPARATOR).append(line)
    }

    private fun firstLine(text: String): String {
        val line =
            text.trim()
                .lineSequence()
                .firstOrNull { it.isNotBlank() }
                ?.trim()
                .orEmpty()
        return if (line.length > MAX_AUXILIARY_LINE) {
            line.take(MAX_AUXILIARY_LINE) + "…"
        } else {
            line
        }
    }
}