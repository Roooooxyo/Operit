package com.ai.assistance.operit.data.stats

import com.ai.assistance.operit.api.chat.llmprovider.OpenAIResponsesPayloadAdapter
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Test

/**
 * DeepSeek 前缀缓存的用量解析。
 *
 * DeepSeek 把命中量放在 usage 顶层字段 `prompt_cache_hit_tokens` / `prompt_cache_miss_tokens`，
 * 而不是 OpenAI 的 `prompt_tokens_details.cached_tokens`。少读这两个字段，
 * 面板上的命中率会恒为 0，看起来像缓存从未生效。
 */
class DeepseekPrefixCacheUsageTest {

    private val deepseekUsage =
        JSONObject(
            """
            {
              "prompt_tokens": 1200,
              "completion_tokens": 80,
              "prompt_cache_hit_tokens": 1024,
              "prompt_cache_miss_tokens": 176
            }
            """.trimIndent()
        )

    @Test
    fun `normalizer reads deepseek top level cache hit tokens`() {
        val snapshot = ProviderUsageNormalizer.openAiChatCompletions(deepseekUsage)

        assertNotNull(snapshot)
        assertEquals(1024L, snapshot!!.cachedInputTokens)
        assertEquals(176L, snapshot.uncachedInputTokens)
        assertEquals(1200L, snapshot.totalInputTokens)
        assertEquals(80L, snapshot.outputTokens)
    }

    @Test
    fun `responses adapter reads deepseek top level cache hit tokens`() {
        val counts = OpenAIResponsesPayloadAdapter.parseUsageCounts(deepseekUsage)

        assertNotNull(counts)
        assertEquals(1024L, counts!!.cachedInputTokens)
        assertEquals(1200L, counts.totalInputTokens)
        assertEquals(176L, counts.actualInputTokens)
    }

    @Test
    fun `openai details field still wins when present`() {
        val usage =
            JSONObject(
                """
                {
                  "prompt_tokens": 1000,
                  "completion_tokens": 10,
                  "prompt_tokens_details": { "cached_tokens": 640 },
                  "prompt_cache_hit_tokens": 100
                }
                """.trimIndent()
            )

        val snapshot = ProviderUsageNormalizer.openAiChatCompletions(usage)

        assertNotNull(snapshot)
        assertEquals(640L, snapshot!!.cachedInputTokens)
    }
}