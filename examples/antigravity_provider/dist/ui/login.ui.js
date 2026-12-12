"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Screen;
const antigravity_core_js_1 = require("../antigravity_core.js");
function useCell(ctx, key, initial) {
    const pair = ctx.useState(key, initial);
    return { value: pair[0], set: pair[1] };
}
function describeToken(token) {
    if (!token || !token.access_token) {
        return "尚未登录";
    }
    const email = token.email || "(未获取邮箱)";
    const project = token.project || "(缺少 project)";
    const tier = token.tier || "unknown";
    const expires = Number(token.expires_at || 0);
    const expireText = expires ? new Date(expires).toLocaleString() : "未知";
    return `已登录：${email}\n项目：${project}\n等级：${tier}\nAccess Token 到期：${expireText}`;
}
function oauthLoopback() {
    const api = typeof ToolPkg !== "undefined" ? ToolPkg : null;
    return api && api.oauthLoopback ? api.oauthLoopback : null;
}
function Screen(ctx) {
    const loaded = useCell(ctx, "ag_loaded", false);
    const statusText = useCell(ctx, "ag_status", "尚未登录");
    const message = useCell(ctx, "ag_message", "");
    const error = useCell(ctx, "ag_error", "");
    const busy = useCell(ctx, "ag_busy", false);
    const waiting = useCell(ctx, "ag_waiting", false);
    const sessionId = useCell(ctx, "ag_session", "");
    const redirectUri = useCell(ctx, "ag_redirect", "");
    const pasted = useCell(ctx, "ag_pasted", "");
    const refreshStatus = async () => {
        const token = await (0, antigravity_core_js_1.readJsonFile)((0, antigravity_core_js_1.tokenFilePath)());
        statusText.set(describeToken(token));
    };
    if (!loaded.value) {
        loaded.set(true);
        void refreshStatus();
    }
    const finishLogin = async (codeOrUrl, redirect) => {
        const token = await (0, antigravity_core_js_1.completeLogin)(codeOrUrl, redirect);
        statusText.set(describeToken(token));
        message.set("登录完成，可以在模型配置里选择 Antigravity 了。");
        pasted.set("");
    };
    const startBrowserLogin = async () => {
        const loopback = oauthLoopback();
        if (!loopback) {
            error.set("当前 Operit 版本没有 ToolPkg.oauthLoopback 接口：请用下方「粘贴回调链接」完成登录，或更新到带该桥接的构建。");
            return;
        }
        if (busy.value || waiting.value) {
            return;
        }
        busy.set(true);
        error.set("");
        message.set("正在启动本机回调监听…");
        let session = null;
        try {
            session = await loopback.start("/oauth-callback");
            sessionId.set(String(session.sessionId || ""));
            redirectUri.set(String(session.redirectUri || ""));
            const login = await (0, antigravity_core_js_1.createLoginUrl)(session.redirectUri);
            await Tools.System.intent({
                action: "android.intent.action.VIEW",
                uri: login.url
            });
            message.set("已打开系统浏览器。完成 Google 登录后，本机会自动接住回调，无需复制链接。");
            waiting.set(true);
            const callback = await loopback.await(session.sessionId, 300000);
            waiting.set(false);
            sessionId.set("");
            const callbackUrl = callback && callback.url ? String(callback.url) : String(callback || "");
            message.set("已收到回调，正在换取 token…");
            await finishLogin(callbackUrl, String(session.redirectUri || ""));
        }
        catch (e) {
            waiting.set(false);
            sessionId.set("");
            const text = e instanceof Error ? e.message : String(e);
            if (text.indexOf("timed out") >= 0 || text.indexOf("closed") >= 0) {
                message.set("登录等待已结束（超时或已取消）。");
            }
            else {
                error.set(text);
                message.set("");
            }
        }
        finally {
            if (session && session.sessionId) {
                try {
                    await loopback.close(session.sessionId);
                }
                catch (_) {
                    // ignore
                }
            }
            busy.set(false);
        }
    };
    const cancelWaiting = async () => {
        const loopback = oauthLoopback();
        const id = sessionId.value;
        if (!loopback || !id) {
            return;
        }
        try {
            await loopback.close(id);
        }
        catch (_) {
            // ignore
        }
        sessionId.set("");
        waiting.set(false);
        message.set("已取消登录等待。");
    };
    const doLogout = async () => {
        await (0, antigravity_core_js_1.logout)();
        await refreshStatus();
        message.set("已清除本地 Antigravity 登录信息。");
        error.set("");
    };
    const children = [
        ctx.UI.Text({
            text: "Antigravity（Cloud Code Assist）",
            style: "titleMedium",
            fontWeight: "bold"
        }),
        ctx.UI.Text({
            text: "系统浏览器完成 Google 登录，本机 127.0.0.1 上的临时监听负责接住回调，凭证只保存在插件配置目录。",
            style: "bodySmall",
            color: "onSurfaceVariant"
        }),
        ctx.UI.Card({}, [
            ctx.UI.Column({ spacing: 6, padding: 12 }, [
                ctx.UI.Text({ text: statusText.value, style: "bodyMedium" })
            ])
        ]),
        ctx.UI.Row({ spacing: 10 }, [
            ctx.UI.Button({
                text: "刷新状态",
                onClick: async () => {
                    await refreshStatus();
                }
            }),
            ctx.UI.Button({ text: "退出登录", onClick: doLogout })
        ]),
        ctx.UI.Button({
            text: busy.value
                ? "处理中…"
                : waiting.value
                    ? "等待浏览器回调…"
                    : "登录（系统浏览器）",
            enabled: !busy.value,
            onClick: startBrowserLogin
        })
    ];
    if (waiting.value) {
        children.push(ctx.UI.Button({
            text: "取消等待",
            onClick: cancelWaiting
        }));
    }
    children.push(ctx.UI.Text({
        text: `回调地址由插件动态生成（默认回退 ${antigravity_core_js_1.AG_REDIRECT_URI}）。若本机监听不可用，可在系统浏览器登录后复制地址栏链接粘贴到下面。`,
        style: "bodySmall",
        color: "onSurfaceVariant"
    }), ctx.UI.TextField({
        label: "粘贴回调链接 / 授权码（兜底）",
        value: pasted.value,
        onValueChange: (value) => pasted.set(value),
        singleLine: false,
        minLines: 2,
        maxLines: 4
    }), ctx.UI.Button({
        text: "用回调链接完成登录",
        enabled: !busy.value && pasted.value.trim().length > 0,
        onClick: async () => {
            if (busy.value) {
                return;
            }
            busy.set(true);
            error.set("");
            try {
                await finishLogin(pasted.value, redirectUri.value || antigravity_core_js_1.AG_REDIRECT_URI);
            }
            catch (e) {
                error.set(e instanceof Error ? e.message : String(e));
            }
            finally {
                busy.set(false);
            }
        }
    }));
    if (message.value) {
        children.push(ctx.UI.Text({ text: message.value, style: "bodySmall", color: "primary" }));
    }
    if (error.value) {
        children.push(ctx.UI.Text({ text: error.value, style: "bodySmall", color: "error" }));
    }
    return ctx.UI.LazyColumn({
        spacing: 12,
        modifier: ctx.Modifier
            .fillMaxSize()
            .padding(20)
            .toJSON()
    }, children);
}
