package com.ai.assistance.operit.util

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.File
import java.io.IOException
import java.security.MessageDigest
import java.util.concurrent.TimeUnit

/**
 * 本地语音识别（sherpa-ncnn）模型的安装器。
 *
 * 这个模型约 135MB，是 APK 里最大的一块。默认构建不再把它打进安装包，改为首次使用本地识别时
 * 按 assets/stt-models.properties 里的 URL 下载，并用清单里的字节数与 SHA-256 双重校验。
 *
 * 设计要点：
 * - 只处理 sherpa-ncnn 的条目，silero VAD 等小文件仍然内置，不参与下载。
 * - 目标目录与 SherpaSpeechProvider 读取的目录一致（OperitPaths.sherpaNcnnModelsDir）。
 * - 下载先写 .part 临时文件，校验通过才改名，避免半个文件被当成可用模型。
 */
object SttModelInstaller {

    private const val MANIFEST_ASSET = "stt-models.properties"
    private const val NCNN_PREFIX = "models/sherpa-ncnn-"

    data class Entry(val targetPath: String, val url: String, val size: Long, val sha256: String)

    data class Progress(val downloadedBytes: Long, val totalBytes: Long) {
        val percent: Int
            get() = if (totalBytes <= 0L) 0 else ((downloadedBytes * 100) / totalBytes).toInt().coerceIn(0, 100)
    }

    private val client by lazy {
        OkHttpClient.Builder()
            .connectTimeout(30, TimeUnit.SECONDS)
            .readTimeout(180, TimeUnit.SECONDS)
            .callTimeout(0, TimeUnit.MILLISECONDS)
            .build()
    }

    /** 清单里 sherpa-ncnn 的全部条目；清单缺失时返回空列表。 */
    fun entries(context: Context): List<Entry> {
        val raw =
            runCatching {
                context.assets.open(MANIFEST_ASSET).bufferedReader().use { it.readText() }
            }.getOrNull() ?: return emptyList()
        return raw.lineSequence()
            .map { it.trim() }
            .filter { it.isNotEmpty() && !it.startsWith("#") }
            .mapNotNull { line ->
                val parts = line.split("|")
                if (parts.size < 4) return@mapNotNull null
                val targetPath = parts[0].trim()
                if (!targetPath.startsWith(NCNN_PREFIX)) return@mapNotNull null
                val size = parts[2].trim().toLongOrNull() ?: return@mapNotNull null
                Entry(targetPath, parts[1].trim(), size, parts[3].trim().lowercase())
            }
            .toList()
    }

    /** 某个模型目录（例如 sherpa-ncnn-streaming-zipformer-bilingual-zh-en-2023-02-13）是否已完整就位。 */
    fun isModelDirReady(context: Context, modelDirName: String): Boolean {
        val list = entries(context).filter { it.targetPath.startsWith("models/$modelDirName/") }
        // 这里只比字节数：调用点在每次创建识别器时都会走一次，对 127MB 做哈希太贵。
        // 完整性由 install 阶段的 SHA-256 负责。
        return list.isNotEmpty() && list.all { sizeMatches(localFile(context, it), it) }
    }

    /** 全部 sherpa-ncnn 模型是否就位。 */
    fun isInstalled(context: Context): Boolean {
        val list = entries(context)
        return list.isNotEmpty() && list.all { sizeMatches(localFile(context, it), it) }
    }

    /** 缺失字节数，用于在设置页提示"还需下载多少"。 */
    fun missingBytes(context: Context): Long =
        entries(context).sumOf { entry ->
            val file = localFile(context, entry)
            if (verify(file, entry)) 0L else entry.size
        }

    suspend fun install(
        context: Context,
        onProgress: (Progress) -> Unit = {}
    ): Result<Unit> =
        withContext(Dispatchers.IO) {
            val all = entries(context)
            if (all.isEmpty()) {
                return@withContext Result.failure(IllegalStateException("模型清单为空，无法安装"))
            }
            val total = all.sumOf { it.size }
            var done = 0L
            onProgress(Progress(0L, total))

            for (entry in all) {
                val dest = localFile(context, entry)
                if (verify(dest, entry)) {
                    done += entry.size
                    onProgress(Progress(done, total))
                    continue
                }
                dest.parentFile?.mkdirs()
                val part = File(dest.parentFile, dest.name + ".part")
                try {
                    client.newCall(Request.Builder().url(entry.url).build()).execute().use { response ->
                        if (!response.isSuccessful) {
                            return@withContext Result.failure(
                                IOException("模型下载失败 HTTP ${response.code}: ${entry.targetPath}")
                            )
                        }
                        val body =
                            response.body
                                ?: return@withContext Result.failure(IOException("模型响应为空: ${entry.targetPath}"))
                        part.outputStream().use { out -> body.byteStream().copyTo(out) }
                    }
                } catch (t: Throwable) {
                    part.delete()
                    return@withContext Result.failure(t)
                }
                if (!verify(part, entry)) {
                    part.delete()
                    return@withContext Result.failure(IOException("模型校验失败: ${entry.targetPath}"))
                }
                if (!part.renameTo(dest)) {
                    part.delete()
                    return@withContext Result.failure(IOException("模型写入失败: ${dest.absolutePath}"))
                }
                done += entry.size
                onProgress(Progress(done, total))
            }
            Result.success(Unit)
        }

    private fun localFile(context: Context, entry: Entry): File =
        File(OperitPaths.sherpaNcnnModelsDir(context), entry.targetPath.removePrefix("models/"))

    private fun sizeMatches(file: File, entry: Entry): Boolean =
        file.isFile && file.length() == entry.size

    private fun verify(file: File, entry: Entry): Boolean {
        if (!sizeMatches(file, entry)) return false
        return runCatching { sha256(file) == entry.sha256 }.getOrDefault(false)
    }

    private fun sha256(file: File): String {
        val digest = MessageDigest.getInstance("SHA-256")
        file.inputStream().use { input ->
            val buffer = ByteArray(64 * 1024)
            while (true) {
                val read = input.read(buffer)
                if (read <= 0) break
                digest.update(buffer, 0, read)
            }
        }
        return digest.digest().joinToString("") { "%02x".format(it) }
    }
}