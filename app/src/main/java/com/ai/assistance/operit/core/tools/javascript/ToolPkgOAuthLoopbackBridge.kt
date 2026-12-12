package com.ai.assistance.operit.core.tools.javascript

import com.ai.assistance.operit.util.AppLogger
import java.net.InetAddress
import java.net.ServerSocket
import java.net.Socket
import java.nio.charset.StandardCharsets
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap
import org.json.JSONObject

/**
 * ToolPkg 可用的本地 OAuth 回调监听器。
 *
 * 设计目标：让插件能用系统浏览器完成 OAuth（Cookie / 二步验证 / Passkey 都正常），
 * 再由本机 ServerSocket 接住 `http://localhost:<port><path>?code=...`，
 * 从而避免 WebView 被 Google 判定为不安全、也避免让用户手动粘贴回调链接。
 *
 * 端口使用 0 让系统分配：Google 桌面客户端的 loopback 重定向允许任意端口，
 * 只要 host 是 localhost 即可（RFC 8252）。
 */
internal object ToolPkgOAuthLoopbackBridge {
    private const val TAG = "ToolPkgOAuthLoopback"
    private const val SOCKET_TIMEOUT_MILLIS = 1000
    private const val MAX_REQUEST_LINE_BYTES = 8 * 1024

    private data class Session(
        val id: String,
        val server: ServerSocket,
        val callbackPath: String,
        val redirectUri: String,
    )

    private val sessions = ConcurrentHashMap<String, Session>()

    fun start(callbackPathRaw: String?): String {
        val callbackPath =
            callbackPathRaw
                ?.trim()
                ?.takeIf { it.startsWith("/") }
                ?: "/oauth-callback"
        val server = ServerSocket(0, 8, InetAddress.getByName("127.0.0.1"))
        val id = UUID.randomUUID().toString()
        val redirectUri = "http://localhost:${server.localPort}$callbackPath"
        sessions[id] = Session(id = id, server = server, callbackPath = callbackPath, redirectUri = redirectUri)
        AppLogger.i(TAG, "OAuth loopback started: $redirectUri")
        return JSONObject()
            .put("sessionId", id)
            .put("port", server.localPort)
            .put("callbackPath", callbackPath)
            .put("redirectUri", redirectUri)
            .toString()
    }

    /**
     * 阻塞等待回调，返回完整回调 URL。超时或 session 不存在时抛异常，
     * 由调用方（native 桥）转换成 isError=true 的 JS 错误。
     */
    fun await(sessionId: String?, timeoutMillisRaw: String?): String {
        val id = sessionId?.trim().orEmpty()
        if (id.isEmpty()) {
            throw IllegalArgumentException("oauthLoopback.await: sessionId is empty")
        }
        val session = sessions[id] ?: throw IllegalStateException("oauthLoopback.await: unknown session $id")
        val timeout =
            timeoutMillisRaw
                ?.trim()
                ?.toLongOrNull()
                ?.coerceIn(5_000L, 15 * 60 * 1000L)
                ?: 5 * 60 * 1000L
        val deadline = System.currentTimeMillis() + timeout
        session.server.soTimeout = SOCKET_TIMEOUT_MILLIS
        while (!session.server.isClosed) {
            if (System.currentTimeMillis() > deadline) {
                throw IllegalStateException("oauthLoopback.await: timed out after ${timeout}ms")
            }
            val socket: Socket =
                try {
                    session.server.accept()
                } catch (timeoutError: java.net.SocketTimeoutException) {
                    continue
                }
            socket.use {
                val target = readRequestTarget(it) ?: run {
                    writeResponse(it, NOT_FOUND_RESPONSE)
                    return@use
                }
                val pathOnly = target.substringBefore('?')
                if (pathOnly != session.callbackPath) {
                    writeResponse(it, NOT_FOUND_RESPONSE)
                    return@use
                }
                writeResponse(it, SUCCESS_RESPONSE)
                return session.redirectUri.substringBefore('?') + target
            }
        }
        throw IllegalStateException("oauthLoopback.await: server closed before receiving callback")
    }

    fun close(sessionId: String?) {
        val id = sessionId?.trim().orEmpty()
        if (id.isEmpty()) {
            return
        }
        sessions.remove(id)?.let { session ->
            try {
                if (!session.server.isClosed) {
                    session.server.close()
                }
            } catch (error: Exception) {
                AppLogger.w(TAG, "OAuth loopback close failed: ${error.message}")
            }
        }
    }

    fun closeAll() {
        sessions.keys.toList().forEach { close(it) }
    }

    private fun readRequestTarget(socket: Socket): String? {
        val reader =
            socket
                .getInputStream()
                .bufferedReader(StandardCharsets.US_ASCII)
        val requestLine = reader.readLine() ?: return null
        if (requestLine.length > MAX_REQUEST_LINE_BYTES) {
            return null
        }
        val parts = requestLine.split(' ', limit = 3)
        if (parts.size != 3 || parts[0] != "GET") {
            return null
        }
        return parts[1]
    }

    private fun writeResponse(socket: Socket, body: String) {
        val bytes = body.toByteArray(StandardCharsets.UTF_8)
        val header =
            "HTTP/1.1 200 OK\r\n" +
                "Content-Type: text/html; charset=utf-8\r\n" +
                "Content-Length: ${bytes.size}\r\n" +
                "Connection: close\r\n\r\n"
        socket.getOutputStream().apply {
            write(header.toByteArray(StandardCharsets.US_ASCII))
            write(bytes)
            flush()
        }
    }

    private val SUCCESS_RESPONSE =
        """
        <!doctype html><html><head><meta charset="utf-8">
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <title>Antigravity 登录完成</title></head>
        <body style="font-family:sans-serif;padding:32px;text-align:center">
        <h2>登录成功</h2>
        <p>可以关闭此页面，返回 Operit 继续。</p>
        </body></html>
        """.trimIndent()

    private val NOT_FOUND_RESPONSE =
        """
        <!doctype html><html><head><meta charset="utf-8">
        <title>Not Found</title></head>
        <body style="font-family:sans-serif;padding:32px;text-align:center">
        <p>等待 OAuth 回调…</p>
        </body></html>
        """.trimIndent()
}