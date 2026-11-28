package com.ai.assistance.operit.core.chat.prompt

import java.security.MessageDigest

/**
 * 静态对话内核（Static Chat Kernel）。
 *
 * 目标只有一个：让每次请求的发往前缀在字节层面保持稳定，从而命中服务端的前缀缓存
 * （DeepSeek 的上下文缓存按前缀逐 token 匹配，命中部分按低价计费）。
 *
 * 三条约束，与 DeepSeek Harness 的做法一致：
 * 1. 只追加：会话历史一经发出就不再被重写；
 * 2. 稳定：系统提示、包索引、工具清单的生成顺序是确定的，同样的输入必然得到同样的字节；
 * 3. 分层：工作区、记忆、角色外挂等每轮都可能变化的内容，统一放在稳定前缀之后。
 *
 * 本内核随 APK 编译、在应用进程内以纯函数方式运行，不依赖任何后台服务或外部进程，
 * 也不引入会话级常驻对象。
 */
object StaticChatKernel {

    /** 内核版本；提示词结构发生不兼容变化时递增，便于日志对账。 */
    const val KERNEL_VERSION = 1

    private const val DYNAMIC_SECTION_OPEN = "<dynamic_context kernel=\"$KERNEL_VERSION\">"
    private const val DYNAMIC_SECTION_CLOSE = "</dynamic_context>"

    private val excessiveBlankLines = Regex("\n{3,}")

    /**
     * 归一化提示词文本，消除不同来源的换行与尾随空白差异。
     *
     * 同一份逻辑内容如果一次带 `\r\n`、一次带 `\n`，在服务端就是两个不同的前缀；
     * 这里统一成 `\n` 并压掉三连空行，保证同样的语义只对应一种字节形态。
     */
    fun canonicalize(text: String): String {
        return text.replace("\r\n", "\n").replace(excessiveBlankLines, "\n\n").trimEnd()
    }

    /**
     * 计算前缀指纹，用于日志与回归验证：指纹不变，说明命中缓存的前提没有变化。
     */
    fun fingerprint(text: String): String {
        val digest = MessageDigest.getInstance("SHA-256").digest(text.toByteArray(Charsets.UTF_8))
        val builder = StringBuilder(16)
        for (index in 0 until 8) {
            builder.append("%02x".format(digest[index]))
        }
        return builder.toString()
    }

    /**
     * 把易变内容包进统一的动态段标记。
     *
     * 动态段永远排在稳定前缀之后，因此它自身怎么变，都不会影响它前面的缓存命中。
     */
    fun wrapDynamicSection(name: String, body: String): String {
        val trimmed = body.trim()
        if (trimmed.isEmpty()) {
            return ""
        }
        return buildString {
            append(DYNAMIC_SECTION_OPEN)
            append("\n<section name=\"").append(name).append("\">\n")
            append(trimmed)
            append("\n</section>\n")
            append(DYNAMIC_SECTION_CLOSE)
        }
    }

    /**
     * 按名称升序排列，消掉集合迭代顺序带来的前缀漂移。
     */
    fun <T> sortedByName(items: Collection<T>, selector: (T) -> String): List<T> {
        return items.sortedBy { selector(it) }
    }
}
