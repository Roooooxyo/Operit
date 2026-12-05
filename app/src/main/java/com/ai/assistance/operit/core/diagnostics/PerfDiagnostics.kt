package com.ai.assistance.operit.core.diagnostics

import android.os.Debug
import com.ai.assistance.operit.util.AppLogger
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.io.File
import java.util.concurrent.atomic.AtomicBoolean

/**
 * 轻量性能遥测：只记录，不做任何自动降级或兜底。
 *
 * 目的很明确——把"吃内存、吃 CPU、卡"这三件事从体感变成可对比的数字。采样内容全部是
 * 进程自身的计数器与 /proc 只读信息，单次采样在 IO 线程完成，默认每两分钟一次，
 * 对耗电的影响可以忽略。
 *
 * 记录内容：
 * - Java 堆已用/上限、native 堆已用/预留（对应 dumpsys meminfo 的 Native Heap）
 * - 线程总数与线程名分布（QuickJS 三组线程、DefaultDispatch 这类池化线程一眼可数）
 * - /proc/self/smaps 的 Rss 前几名归并统计（用来回答"那 190MB libc_malloc 到底是谁"）
 * - Coil 内存缓存当前占用（判断图片缓存是否在无界增长）
 *
 * 采样结果走 AppLogger，tag 固定为 PERF，方便导出日志后直接 grep。
 */
object PerfDiagnostics {

    private const val TAG = "PerfDiag"

    /** 采样间隔。太密会自己变成耗电源，两分钟足够看出趋势。 */
    private const val INTERVAL_MS = 120_000L

    /** smaps 输出只保留前 N 名，避免日志刷屏。 */
    private const val SMAPS_TOP_N = 6

    /** /proc maps 的段头：地址-地址 权限 偏移 设备 inode 路径。 */
    private fun isSegmentHeader(line: String): Boolean {
        if (line.isEmpty() || !line[0].isLetterOrDigit()) return false
        val dash = line.indexOf('-')
        return dash in 1..17
    }

    private val started = AtomicBoolean(false)
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var job: Job? = null

    fun start() {
        if (!started.compareAndSet(false, true)) return
        job =
            scope.launch {
                // 首个采样延后一点，避开启动阶段的抖动，也让启动日志保持干净。
                delay(INTERVAL_MS)
                while (true) {
                    runCatching { sample() }
                        .onFailure { AppLogger.w(TAG, "性能采样失败: ${it.message}") }
                    delay(INTERVAL_MS)
                }
            }
    }

    fun stop() {
        job?.cancel()
        job = null
        started.set(false)
    }

    /** 立即采样一次，供手动触发或回归对比使用。 */
    fun sampleNow() {
        scope.launch {
            runCatching { sample() }
                .onFailure { AppLogger.w(TAG, "性能采样失败: ${it.message}") }
        }
    }

    /**
     * 阶段标记：记录当前内存，并打出与上一次标记的差值。
     *
     * 零售机上 su 域无法 ptrace 普通应用，heapprofd 又要求 profileable，外部手段全部被
     * SELinux 拦住。应用读自己的 /proc/self 是允许的，所以在关键路径上打点，用差值找出
     * "哪一步一下子多占了 N MB"，比猜分配来源可靠。
     */
    fun mark(label: String) {
        val javaMb = (Runtime.getRuntime().let { it.totalMemory() - it.freeMemory() }) / MB
        val nativeMb = Debug.getNativeHeapAllocatedSize() / MB
        val deltaNative = nativeMb - lastNativeMb
        val deltaJava = javaMb - lastJavaMb
        lastNativeMb = nativeMb
        lastJavaMb = javaMb
        AppLogger.i(
            TAG,
            "PERF mark step=$label native=${nativeMb}MB (delta=${if (deltaNative >= 0) "+" else ""}${deltaNative}MB) " +
                "java=${javaMb}MB (delta=${if (deltaJava >= 0) "+" else ""}${deltaJava}MB)"
        )
    }

    @Volatile private var lastNativeMb = -1L
    @Volatile private var lastJavaMb = -1L

    private fun sample() {
        val runtime = Runtime.getRuntime()
        val javaUsedMb = (runtime.totalMemory() - runtime.freeMemory()) / MB
        val javaMaxMb = runtime.maxMemory() / MB
        val nativeUsedMb = Debug.getNativeHeapAllocatedSize() / MB
        val nativeReservedMb = Debug.getNativeHeapSize() / MB

        val threadNames = readTaskNames()
        val threadTotal = threadNames.values.sum()
        val threadSummary =
            threadNames.entries
                .sortedByDescending { it.value }
                .take(6)
                .joinToString(",") { "${it.key}=${it.value}" }

        val smaps = summarizeSmaps()

        val coilCacheMb = runCatching { coilCacheBytes() / MB }.getOrDefault(-1L)

        AppLogger.i(
            TAG,
            "PERF java=${javaUsedMb}/${javaMaxMb}MB native=${nativeUsedMb}/${nativeReservedMb}MB " +
                "threads=$threadTotal [$threadSummary] coil=${if (coilCacheMb >= 0) "${coilCacheMb}MB" else "n/a"}"
        )

        if (smaps.isNotEmpty()) {
            AppLogger.i(
                TAG,
                "PERF smaps " + smaps.joinToString(" ") { "${it.first}=${it.second}MB" }
            )
        }
    }

    private fun coilCacheBytes(): Long {
        val loader =
            runCatching {
                com.ai.assistance.operit.core.application.OperitApplication.globalImageLoader
            }
                .getOrNull()
                ?: return -1L
        return (loader.memoryCache?.size ?: 0).toLong()
    }

    /**
     * 线程名分布。直接读 /proc/self/task/<tid>/comm，比 Thread.getAllStackTraces() 便宜得多
     * （后者会 Suspended 所有线程并各抓一次栈，在这里是没必要的开销）。
     */
    private fun readTaskNames(): Map<String, Int> {
        val taskDir = File("/proc/self/task")
        val tids = taskDir.list() ?: return emptyMap()
        val names = HashMap<String, Int>(tids.size)
        for (tid in tids) {
            val name =
                runCatching { File(taskDir, tid + "/comm").readText().trim() }.getOrNull()
                    ?: continue
            names[name] = (names[name] ?: 0) + 1
        }
        return names
    }

    /**
     * 按映射名归并 smaps 的 Rss，回答"哪一块在涨"。
     * 匿名段没有路径名，统一记为 [anon]，与 meminfo 的口径一致。
     */
    private fun summarizeSmaps(): List<Pair<String, Long>> {
        val file = File("/proc/self/smaps")
        if (!file.canRead()) return emptyList()

        val totals = HashMap<String, Long>()
        var currentName = ""
        file.bufferedReader().useLines { lines ->
            lines.forEach { line ->
                when {
                    isSegmentHeader(line) -> {
                        currentName = line.substringAfterLast(' ', "").ifBlank { "[anon]" }
                    }
                    line.startsWith("Rss:") -> {
                        val kb = line.removePrefix("Rss:").trim().substringBefore(' ').toLongOrNull()
                        if (kb != null && kb > 0) {
                            totals[currentName] = (totals[currentName] ?: 0L) + kb
                        }
                    }
                }
            }
        }
        return totals.entries
            .sortedByDescending { it.value }
            .take(SMAPS_TOP_N)
            .map { it.key to (it.value / 1024L) }
    }

    private const val MB = 1024L * 1024L
}
