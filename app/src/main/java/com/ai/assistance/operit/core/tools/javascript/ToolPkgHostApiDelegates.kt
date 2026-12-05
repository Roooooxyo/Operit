package com.ai.assistance.operit.core.tools.javascript

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.media.AudioManager
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.BatteryManager
import android.os.Build
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.widget.Toast
import com.ai.assistance.operit.util.AppLogger
import java.io.File
import java.net.InetAddress
import java.security.MessageDigest
import java.util.concurrent.TimeUnit
import java.util.zip.ZipEntry
import java.util.zip.ZipInputStream
import java.util.zip.ZipOutputStream
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject

/**
 * ToolPkg 宿主 API（第一批）：文件、键值存储、网络、系统。
 *
 * 设计约定：
 * 1. 全部返回 JSON 字符串，形如 {"ok":true,...} 或 {"ok":false,"error":"..."}，
 *    与既有 NativeInterface 的字符串返回风格保持一致。
 * 2. 文件访问只允许落在应用私有目录与公共存储根目录之内，避免插件越界读系统文件。
 * 3. 所有异常在内部收敛成 JSON，绝不把异常抛回 QuickJS，否则会打断插件执行。
 */
internal object ToolPkgHostApiDelegates {

    private const val TAG = "ToolPkgHostApi"
    private const val MAX_TEXT_BYTES = 32L * 1024L * 1024L
    private const val DEFAULT_HTTP_TIMEOUT_MS = 30_000L

    private val mainHandler = Handler(Looper.getMainLooper())

    private val httpClient: OkHttpClient by lazy {
        OkHttpClient.Builder()
            .connectTimeout(15, TimeUnit.SECONDS)
            .readTimeout(30, TimeUnit.SECONDS)
            .writeTimeout(30, TimeUnit.SECONDS)
            .followRedirects(true)
            .build()
    }

    private fun ok(build: JSONObject.() -> Unit): String =
        JSONObject().put("ok", true).apply(build).toString()

    private fun fail(message: String): String =
        JSONObject().put("ok", false).put("error", message).toString()

    private fun guard(block: () -> String): String =
        try {
            block()
        } catch (e: Throwable) {
            AppLogger.e(TAG, "宿主 API 调用失败: ${e.message}", e)
            fail(e.message ?: e.javaClass.simpleName)
        }

    // ---------------- 路径守卫 ----------------

    private fun allowedRoots(context: Context): List<File> {
        val roots = mutableListOf<File>()
        roots += context.filesDir
        roots += context.cacheDir
        context.getExternalFilesDir(null)?.let { roots += it }
        context.noBackupFilesDir?.let { roots += it }
        roots += Environment.getExternalStorageDirectory()
        return roots
    }

    private fun resolvePath(context: Context, rawPath: String): File {
        val trimmed = rawPath.trim()
        require(trimmed.isNotEmpty()) { "路径不能为空" }
        val candidate = File(trimmed)
        val target = candidate.absoluteFile.canonicalFile
        val permitted =
            allowedRoots(context).any { root ->
                val canonicalRoot = runCatching { root.canonicalFile }.getOrNull() ?: return@any false
                val rootPath = canonicalRoot.absolutePath.trimEnd('/')
                target.absolutePath == rootPath || target.absolutePath.startsWith("$rootPath/")
            }
        require(permitted) { "路径不在允许范围内（仅限应用私有目录与存储根目录）：$trimmed" }
        return target
    }

    // ---------------- 文件系统 ----------------

    fun fsReadText(context: Context, path: String, maxBytes: Long): String = guard {
        val file = resolvePath(context, path)
        require(file.isFile) { "文件不存在：$path" }
        val limit = if (maxBytes <= 0) MAX_TEXT_BYTES else minOf(maxBytes, MAX_TEXT_BYTES)
        require(file.length() <= limit) { "文件超过上限 ${limit} 字节：${file.length()}" }
        val text = file.readText(Charsets.UTF_8)
        ok {
            put("path", file.absolutePath)
            put("length", text.length)
            put("text", text)
        }
    }

    fun fsWriteText(context: Context, path: String, text: String, append: Boolean): String = guard {
        val file = resolvePath(context, path)
        file.parentFile?.mkdirs()
        if (append) {
            file.appendText(text, Charsets.UTF_8)
        } else {
            file.writeText(text, Charsets.UTF_8)
        }
        ok {
            put("path", file.absolutePath)
            put("length", file.length())
        }
    }

    fun fsReadBase64(context: Context, path: String, maxBytes: Long): String = guard {
        val file = resolvePath(context, path)
        require(file.isFile) { "文件不存在：$path" }
        val limit = if (maxBytes <= 0) MAX_TEXT_BYTES else minOf(maxBytes, MAX_TEXT_BYTES)
        require(file.length() <= limit) { "文件超过上限 ${limit} 字节：${file.length()}" }
        val bytes = file.readBytes()
        val encoded = android.util.Base64.encodeToString(bytes, android.util.Base64.NO_WRAP)
        ok {
            put("path", file.absolutePath)
            put("size", bytes.size)
            put("data", encoded)
        }
    }

    fun fsWriteBase64(context: Context, path: String, base64: String): String = guard {
        val file = resolvePath(context, path)
        file.parentFile?.mkdirs()
        val bytes = android.util.Base64.decode(base64, android.util.Base64.DEFAULT)
        file.writeBytes(bytes)
        ok {
            put("path", file.absolutePath)
            put("size", bytes.size)
        }
    }

    fun fsExists(context: Context, path: String): String = guard {
        val file = resolvePath(context, path)
        ok {
            put("exists", file.exists())
            put("isFile", file.isFile)
            put("isDirectory", file.isDirectory)
        }
    }

    fun fsStat(context: Context, path: String): String = guard {
        val file = resolvePath(context, path)
        ok {
            put("path", file.absolutePath)
            put("exists", file.exists())
            put("isFile", file.isFile)
            put("isDirectory", file.isDirectory)
            if (file.exists()) {
                put("size", file.length())
                put("lastModified", file.lastModified())
                put("readable", file.canRead())
                put("writable", file.canWrite())
            }
        }
    }

    fun fsList(context: Context, path: String, recursive: Boolean, maxEntries: Int): String = guard {
        val dir = resolvePath(context, path)
        require(dir.isDirectory) { "目录不存在：$path" }
        val limit = if (maxEntries <= 0) 1000 else minOf(maxEntries, 5000)
        val entries = org.json.JSONArray()
        var count = 0
        val queue = ArrayDeque<Pair<File, String>>()
        queue.add(dir to "")
        while (queue.isNotEmpty() && count < limit) {
            val (current, prefix) = queue.removeFirst()
            val children = current.listFiles() ?: continue
            children.sortedBy { it.name }.forEach { child ->
                if (count >= limit) return@forEach
                entries.put(
                    JSONObject()
                        .put("name", child.name)
                        .put("path", child.absolutePath)
                        .put("relative", prefix + child.name)
                        .put("isDirectory", child.isDirectory)
                        .put("size", if (child.isDirectory) 0L else child.length())
                        .put("lastModified", child.lastModified())
                )
                count += 1
                if (recursive && child.isDirectory) {
                    queue.add(child to (prefix + child.name + "/"))
                }
            }
        }
        ok {
            put("path", dir.absolutePath)
            put("count", count)
            put("truncated", count >= limit)
            put("entries", entries)
        }
    }

    fun fsMkdir(context: Context, path: String): String = guard {
        val dir = resolvePath(context, path)
        val created = if (dir.exists()) false else dir.mkdirs()
        require(dir.isDirectory) { "创建目录失败：$path" }
        ok {
            put("path", dir.absolutePath)
            put("created", created)
        }
    }

    fun fsDelete(context: Context, path: String, recursive: Boolean): String = guard {
        val target = resolvePath(context, path)
        if (!target.exists()) {
            return@guard ok {
                put("path", target.absolutePath)
                put("deleted", false)
                put("reason", "not_found")
            }
        }
        if (target.isDirectory) {
            require(recursive) { "目标是目录，需显式传入 recursive=true" }
            require(target.deleteRecursively()) { "删除目录失败：$path" }
        } else {
            require(target.delete()) { "删除文件失败：$path" }
        }
        ok {
            put("path", target.absolutePath)
            put("deleted", true)
        }
    }

    fun fsMove(context: Context, from: String, to: String): String = guard {
        val source = resolvePath(context, from)
        val destination = resolvePath(context, to)
        require(source.exists()) { "源不存在：$from" }
        destination.parentFile?.mkdirs()
        if (destination.exists()) destination.deleteRecursively()
        val moved = source.renameTo(destination)
        if (!moved) {
            source.copyRecursively(destination, overwrite = true)
            source.deleteRecursively()
        }
        ok {
            put("from", source.absolutePath)
            put("to", destination.absolutePath)
        }
    }

    fun fsCopy(context: Context, from: String, to: String): String = guard {
        val source = resolvePath(context, from)
        val destination = resolvePath(context, to)
        require(source.exists()) { "源不存在：$from" }
        if (source.isDirectory) {
            source.copyRecursively(destination, overwrite = true)
        } else {
            destination.parentFile?.mkdirs()
            source.copyTo(destination, overwrite = true)
        }
        ok {
            put("from", source.absolutePath)
            put("to", destination.absolutePath)
        }
    }

    fun fsHash(context: Context, path: String, algorithm: String): String = guard {
        val file = resolvePath(context, path)
        require(file.isFile) { "文件不存在：$path" }
        val digest = MessageDigest.getInstance(algorithm.ifBlank { "SHA-256" })
        file.inputStream().use { stream ->
            val buffer = ByteArray(64 * 1024)
            while (true) {
                val read = stream.read(buffer)
                if (read <= 0) break
                digest.update(buffer, 0, read)
            }
        }
        ok {
            put("path", file.absolutePath)
            put("algorithm", algorithm.ifBlank { "SHA-256" })
            put("digest", digest.digest().joinToString("") { "%02x".format(it) })
        }
    }

    fun fsZip(context: Context, sourcePath: String, zipPath: String): String = guard {
        val source = resolvePath(context, sourcePath)
        val target = resolvePath(context, zipPath)
        require(source.exists()) { "源不存在：$sourcePath" }
        target.parentFile?.mkdirs()
        var count = 0
        ZipOutputStream(target.outputStream().buffered()).use { out ->
            val baseDir = if (source.isDirectory) source else source.parentFile
            val files = if (source.isDirectory) source.walkTopDown().filter { it.isFile }.toList() else listOf(source)
            files.forEach { file ->
                val relative = baseDir?.let { file.relativeTo(it).path } ?: file.name
                out.putNextEntry(ZipEntry(relative))
                file.inputStream().use { it.copyTo(out) }
                out.closeEntry()
                count += 1
            }
        }
        ok {
            put("zip", target.absolutePath)
            put("entries", count)
            put("size", target.length())
        }
    }

    fun fsUnzip(context: Context, zipPath: String, destinationDir: String): String = guard {
        val archive = resolvePath(context, zipPath)
        val destination = resolvePath(context, destinationDir)
        require(archive.isFile) { "压缩包不存在：$zipPath" }
        destination.mkdirs()
        val destinationRoot = destination.canonicalPath
        var count = 0
        ZipInputStream(archive.inputStream().buffered()).use { input ->
            while (true) {
                val entry = input.nextEntry ?: break
                val target = File(destination, entry.name).canonicalFile
                require(target.path.startsWith(destinationRoot)) { "压缩包包含越界路径：${entry.name}" }
                if (entry.isDirectory) {
                    target.mkdirs()
                } else {
                    target.parentFile?.mkdirs()
                    target.outputStream().use { input.copyTo(it) }
                    count += 1
                }
                input.closeEntry()
            }
        }
        ok {
            put("destination", destination.absolutePath)
            put("files", count)
        }
    }

    // ---------------- 键值存储 ----------------

    private fun prefs(context: Context, namespace: String) =
        context.getSharedPreferences("toolpkg_host_prefs_${namespace.ifBlank { "global" }}", Context.MODE_PRIVATE)

    fun prefsGet(context: Context, namespace: String, key: String): String = guard {
        val value = prefs(context, namespace).all[key]
        ok {
            put("key", key)
            put("found", value != null)
            if (value != null) put("value", value.toString())
        }
    }

    fun prefsSet(context: Context, namespace: String, key: String, value: String): String = guard {
        prefs(context, namespace).edit().putString(key, value).apply()
        ok {
            put("key", key)
            put("length", value.length)
        }
    }

    fun prefsRemove(context: Context, namespace: String, key: String): String = guard {
        prefs(context, namespace).edit().remove(key).apply()
        ok { put("key", key) }
    }

    fun prefsKeys(context: Context, namespace: String): String = guard {
        val keys = org.json.JSONArray()
        prefs(context, namespace).all.keys.sorted().forEach { keys.put(it) }
        ok {
            put("count", keys.length())
            put("keys", keys)
        }
    }

    fun prefsClear(context: Context, namespace: String): String = guard {
        prefs(context, namespace).edit().clear().apply()
        ok { put("namespace", namespace) }
    }

    // ---------------- 网络 ----------------

    fun netRequest(
        method: String,
        url: String,
        headersJson: String,
        body: String,
        timeoutMs: Long,
        maxBytes: Long
    ): String = guard {
        require(url.startsWith("http://") || url.startsWith("https://")) { "仅支持 http/https：$url" }
        val builder = Request.Builder().url(url)
        val headers = runCatching { JSONObject(headersJson.ifBlank { "{}" }) }.getOrDefault(JSONObject())
        headers.keys().forEach { key ->
            runCatching { builder.header(key, headers.optString(key)) }
        }
        val normalizedMethod = method.ifBlank { "GET" }.uppercase()
        val mediaType = "application/json; charset=utf-8".toMediaTypeOrNull()
        if (normalizedMethod == "GET" || normalizedMethod == "HEAD") {
            builder.method(normalizedMethod, null)
        } else {
            builder.method(normalizedMethod, body.toRequestBody(mediaType))
        }
        val client =
            httpClient.newBuilder()
                .callTimeout((if (timeoutMs <= 0) DEFAULT_HTTP_TIMEOUT_MS else timeoutMs) + 10_000, TimeUnit.MILLISECONDS)
                .build()
        client.newCall(builder.build()).execute().use { response ->
            val limit = if (maxBytes <= 0) MAX_TEXT_BYTES else maxBytes
            val bytes = response.body?.bytes() ?: ByteArray(0)
            val truncated = bytes.size > limit
            val payload = if (truncated) bytes.copyOf(limit.toInt()) else bytes
            val headersObject = JSONObject()
            response.headers.names().forEach { name ->
                headersObject.put(name, response.headers.values(name).joinToString(", "))
            }
            ok {
                put("status", response.code)
                put("url", response.request.url.toString())
                put("headers", headersObject)
                put("truncated", truncated)
                put("size", bytes.size)
                put("body", String(payload, Charsets.UTF_8))
            }
        }
    }

    fun netDownload(url: String, path: String, context: Context, timeoutMs: Long): String = guard {
        require(url.startsWith("http://") || url.startsWith("https://")) { "仅支持 http/https：$url" }
        val target = resolvePath(context, path)
        target.parentFile?.mkdirs()
        val request = Request.Builder().url(url).get().build()
        val client =
            httpClient.newBuilder()
                .readTimeout(if (timeoutMs <= 0) 60_000L else timeoutMs, TimeUnit.MILLISECONDS)
                .build()
        client.newCall(request).execute().use { response ->
            require(response.isSuccessful) { "下载失败：HTTP ${response.code}" }
            val body = response.body ?: error("响应为空")
            target.outputStream().use { output -> body.byteStream().copyTo(output) }
        }
        ok {
            put("path", target.absolutePath)
            put("size", target.length())
        }
    }

    fun netPing(url: String): String = guard {
        val host = url.substringAfter("://").substringBefore('/').substringBefore(':')
        require(host.isNotBlank()) { "无法解析主机：$url" }
        val start = System.currentTimeMillis()
        val reachable = runCatching { InetAddress.getByName(host).isReachable(3000) }.getOrDefault(false)
        ok {
            put("host", host)
            put("reachable", reachable)
            put("elapsedMs", System.currentTimeMillis() - start)
        }
    }

    fun netDns(host: String): String = guard {
        val addresses = InetAddress.getAllByName(host)
        val array = org.json.JSONArray()
        addresses.forEach { array.put(it.hostAddress) }
        ok {
            put("host", host)
            put("addresses", array)
        }
    }

    // ---------------- 系统 ----------------

    fun sysBattery(context: Context): String = guard {
        val intent = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        val level = intent?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
        val scale = intent?.getIntExtra(BatteryManager.EXTRA_SCALE, -1) ?: -1
        val status = intent?.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ?: -1
        val temperature = intent?.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, -1) ?: -1
        ok {
            put("level", level)
            put("scale", scale)
            put("percent", if (level >= 0 && scale > 0) level * 100 / scale else -1)
            put("charging", status == BatteryManager.BATTERY_STATUS_CHARGING || status == BatteryManager.BATTERY_STATUS_FULL)
            put("temperatureC", if (temperature > 0) temperature / 10.0 else -1.0)
        }
    }

    fun sysNetworkType(context: Context): String = guard {
        val manager = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val capabilities = manager.getNetworkCapabilities(manager.activeNetwork)
        val type =
            when {
                capabilities == null -> "none"
                capabilities.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) -> "wifi"
                capabilities.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) -> "cellular"
                capabilities.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) -> "ethernet"
                capabilities.hasTransport(NetworkCapabilities.TRANSPORT_VPN) -> "vpn"
                else -> "other"
            }
        val powerManager = context.getSystemService(Context.POWER_SERVICE) as PowerManager
        ok {
            put("type", type)
            put("metered", manager.isActiveNetworkMetered)
            put("interactive", powerManager.isInteractive)
            put("powerSaveMode", powerManager.isPowerSaveMode)
        }
    }

    fun sysScreenState(context: Context): String = guard {
        val powerManager = context.getSystemService(Context.POWER_SERVICE) as PowerManager
        ok {
            put("interactive", powerManager.isInteractive)
            put("powerSaveMode", powerManager.isPowerSaveMode)
            put("sdk", Build.VERSION.SDK_INT)
            put("brand", Build.BRAND)
            put("model", Build.MODEL)
            put("locale", java.util.Locale.getDefault().toLanguageTag())
        }
    }

    fun sysClipboardRead(context: Context): String = guard {
        val manager = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
        val clip = manager.primaryClip
        val text =
            if (clip == null || clip.itemCount == 0) {
                ""
            } else {
                (0 until clip.itemCount).joinToString("\n") { index ->
                    clip.getItemAt(index).coerceToText(context).toString()
                }
            }
        ok {
            put("length", text.length)
            put("text", text)
        }
    }

    fun sysClipboardWrite(context: Context, text: String): String = guard {
        val manager = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
        manager.setPrimaryClip(ClipData.newPlainText("Operit", text))
        ok { put("length", text.length) }
    }

    fun sysNotify(context: Context, title: String, content: String, id: Int): String = guard {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted =
                context.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) ==
                    android.content.pm.PackageManager.PERMISSION_GRANTED
            require(granted) { "缺少通知权限（POST_NOTIFICATIONS）" }
        }
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as android.app.NotificationManager
        val channelId = "operit_toolpkg_host"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            manager.createNotificationChannel(
                android.app.NotificationChannel(
                    channelId,
                    "插件通知",
                    android.app.NotificationManager.IMPORTANCE_DEFAULT
                )
            )
        }
        val notification =
            androidx.core.app.NotificationCompat.Builder(context, channelId)
                .setSmallIcon(android.R.drawable.ic_dialog_info)
                .setContentTitle(title)
                .setContentText(content)
                .setAutoCancel(true)
                .build()
        manager.notify(id, notification)
        ok { put("id", id) }
    }

    fun sysCancelNotify(context: Context, id: Int): String = guard {
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as android.app.NotificationManager
        manager.cancel(id)
        ok { put("id", id) }
    }

    fun sysToast(context: Context, text: String): String = guard {
        mainHandler.post { runCatching { Toast.makeText(context, text, Toast.LENGTH_SHORT).show() } }
        ok { put("length", text.length) }
    }

    fun sysVolumeGet(context: Context, stream: String): String = guard {
        val manager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        val target = resolveStream(stream)
        ok {
            put("stream", target)
            put("index", manager.getStreamVolume(target))
            put("max", manager.getStreamMaxVolume(target))
        }
    }

    fun sysVolumeSet(context: Context, stream: String, index: Int): String = guard {
        val manager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        val target = resolveStream(stream)
        val clamped = index.coerceIn(0, manager.getStreamMaxVolume(target))
        manager.setStreamVolume(target, clamped, 0)
        ok {
            put("stream", target)
            put("index", clamped)
        }
    }

    fun sysBrightnessGet(context: Context): String = guard {
        val value = Settings.System.getInt(context.contentResolver, Settings.System.SCREEN_BRIGHTNESS, -1)
        ok { put("value", value) }
    }

    fun sysBrightnessSet(context: Context, value: Int): String = guard {
        require(Settings.System.canWrite(context)) { "修改亮度需要 WRITE_SETTINGS 授权" }
        val clamped = value.coerceIn(0, 255)
        Settings.System.putInt(context.contentResolver, Settings.System.SCREEN_BRIGHTNESS, clamped)
        ok { put("value", clamped) }
    }

    private fun resolveStream(stream: String): Int =
        when (stream.lowercase()) {
            "ring" -> AudioManager.STREAM_RING
            "alarm" -> AudioManager.STREAM_ALARM
            "call" -> AudioManager.STREAM_VOICE_CALL
            else -> AudioManager.STREAM_MUSIC
        }
}
