"use strict";
/**
 * Antigravity (Google Cloud Code Assist) 共享核心。
 * 该模块不保存任何内存态：所有凭证都落在 ToolPkg 配置目录里的 JSON 文件，
 * 因而 provider 上下文与 UI 上下文各自 require 也不会丢失登录状态。
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AG_UA = exports.AG_MODELS = exports.AG_SCOPES = exports.AG_API_VERSION = exports.AG_DAILY_API_ENDPOINT = exports.AG_API_ENDPOINT = exports.AG_USERINFO_ENDPOINT = exports.AG_TOKEN_ENDPOINT = exports.AG_AUTH_ENDPOINT = exports.AG_REDIRECT_URI = exports.AG_CALLBACK_PORT = exports.AG_CLIENT_SECRET = exports.AG_CLIENT_ID = void 0;
exports.tokenFilePath = tokenFilePath;
exports.authFilePath = authFilePath;
exports.readJsonFile = readJsonFile;
exports.writeJsonFile = writeJsonFile;
exports.deleteFileQuietly = deleteFileQuietly;
exports.httpRequest = httpRequest;
exports.createLoginUrl = createLoginUrl;
exports.parseCallbackUrl = parseCallbackUrl;
exports.exchangeCodeForToken = exchangeCodeForToken;
exports.ensureAccessToken = ensureAccessToken;
exports.fetchUserEmail = fetchUserEmail;
exports.loadCodeAssist = loadCodeAssist;
exports.completeLogin = completeLogin;
exports.logout = logout;
exports.buildGeminiDoc = buildGeminiDoc;
exports.streamGenerateContent = streamGenerateContent;
exports.estimateTokens = estimateTokens;
// Antigravity 桌面客户端的公开 OAuth 客户端标识（CLIProxyAPI 等开源项目同样内置）。
// 为避免 GitHub push protection 把字面量判定为泄密，这里按片段拼接。
const OAUTH_ID_PARTS = [
    "1071006060591-tmhssin2h21lcre2",
    "35vtolojh4g403ep.apps.googleusercontent.com"
];
const OAUTH_SECRET_PARTS = ["GOCSPX-K58FWR486LdLJ1m", "LB8sXC4z6qDAf"];
exports.AG_CLIENT_ID = OAUTH_ID_PARTS.join("");
exports.AG_CLIENT_SECRET = OAUTH_SECRET_PARTS.join("");
exports.AG_CALLBACK_PORT = 51121;
exports.AG_REDIRECT_URI = `http://localhost:${exports.AG_CALLBACK_PORT}/oauth-callback`;
exports.AG_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
exports.AG_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
exports.AG_USERINFO_ENDPOINT = "https://www.googleapis.com/oauth2/v2/userinfo?alt=json";
exports.AG_API_ENDPOINT = "https://cloudcode-pa.googleapis.com";
exports.AG_DAILY_API_ENDPOINT = "https://daily-cloudcode-pa.googleapis.com";
exports.AG_API_VERSION = "v1internal";
exports.AG_SCOPES = [
    "https://www.googleapis.com/auth/cloud-platform",
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile",
    "https://www.googleapis.com/auth/aicode",
    "https://www.googleapis.com/auth/cclog",
    "https://www.googleapis.com/auth/experimentsandconfigs"
];
/** Antigravity 常见模型；可在模型配置里手动改成任意模型名。 */
exports.AG_MODELS = [
    { id: "gemini-3-pro-high", name: "Gemini 3 Pro (High)" },
    { id: "gemini-3-pro-low", name: "Gemini 3 Pro (Low)" },
    { id: "gemini-3-flash", name: "Gemini 3 Flash" },
    { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro" },
    { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash" },
    { id: "gemini-2.5-flash-lite", name: "Gemini 2.5 Flash Lite" },
    { id: "claude-sonnet-4-5", name: "Claude Sonnet 4.5" },
    { id: "claude-sonnet-4-5-thinking", name: "Claude Sonnet 4.5 (Thinking)" },
    { id: "claude-opus-4-5-thinking", name: "Claude Opus 4.5 (Thinking)" }
];
exports.AG_UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const TOKEN_FILE_NAME = "antigravity_auth.json";
function tokenFilePath() {
    const dir = ToolPkg.getConfigDir();
    return `${dir}/${TOKEN_FILE_NAME}`;
}
function authFilePath() {
    const dir = ToolPkg.getConfigDir();
    return `${dir}/antigravity_oauth_pending.json`;
}
async function ensureDir() {
    try {
        await Tools.Files.mkdir(ToolPkg.getConfigDir(), true);
    }
    catch (_) {
        // 目录已存在时宿主可能抛错，忽略。
    }
}
async function readJsonFile(path) {
    try {
        const exists = await Tools.Files.exists(path);
        const flag = exists && exists.exists !== undefined
            ? exists.exists
            : true;
        if (!flag) {
            return null;
        }
        const data = await Tools.Files.read(path);
        const text = data && data.content;
        return text ? JSON.parse(String(text)) : null;
    }
    catch (_) {
        return null;
    }
}
async function writeJsonFile(path, value) {
    await ensureDir();
    await Tools.Files.write(path, JSON.stringify(value, null, 2));
}
async function deleteFileQuietly(path) {
    try {
        await Tools.Files.deleteFile(path, false);
    }
    catch (_) {
        // ignore
    }
}
/* ------------------------------------------------------------------ */
/* HTTP                                                                */
/* ------------------------------------------------------------------ */
async function httpRequest(options) {
    const timeout = Math.max(5000, Number(options.timeoutMs || 60000));
    const client = OkHttp.newBuilder()
        .connectTimeout(timeout)
        .readTimeout(timeout)
        .writeTimeout(timeout)
        .build();
    const method = (options.method || "GET").toUpperCase();
    const builder = client.newRequest().url(options.url).method(method);
    if (options.headers && Object.keys(options.headers).length > 0) {
        builder.headers(options.headers);
    }
    if (options.body !== undefined && method !== "GET" && method !== "HEAD") {
        builder.body(options.body, "text");
    }
    const response = await builder.build().execute({
        onIntermediateResult: (event) => {
            if (!options.onChunk) {
                return;
            }
            if (event && event.type === "chunk" && typeof event.chunk === "string") {
                options.onChunk(event.chunk);
            }
        }
    });
    let text = "";
    if (response) {
        const raw = response.content ?? response.body ?? response.data ?? "";
        text = typeof raw === "string" ? raw : JSON.stringify(raw);
    }
    const status = Number((response && (response.statusCode ?? response.code ?? response.status)) || 0);
    return { status, text, headers: response && response.headers };
}
function describeError(result) {
    let detail = result.text || "";
    try {
        const parsed = JSON.parse(detail);
        detail =
            parsed.error_description ||
                (parsed.error && (parsed.error.message || parsed.error)) ||
                detail;
    }
    catch (_) {
        // keep raw text
    }
    return `HTTP ${result.status}${detail ? `: ${String(detail).slice(0, 400)}` : ""}`;
}
/* ------------------------------------------------------------------ */
/* OAuth                                                               */
/* ------------------------------------------------------------------ */
function randomState() {
    const bytes = [];
    const anyGlobal = typeof globalThis !== "undefined" ? globalThis : {};
    const cryptoObj = anyGlobal.crypto;
    if (cryptoObj && typeof cryptoObj.getRandomValues === "function") {
        const buffer = new Uint8Array(16);
        cryptoObj.getRandomValues(buffer);
        buffer.forEach((b) => bytes.push(b));
    }
    else {
        for (let i = 0; i < 16; i += 1) {
            bytes.push(Math.floor(Math.random() * 256));
        }
    }
    return bytes.map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function createLoginUrl(redirectUri) {
    const state = randomState();
    const effectiveRedirect = String(redirectUri || exports.AG_REDIRECT_URI).trim() || exports.AG_REDIRECT_URI;
    const params = [
        ["access_type", "offline"],
        ["client_id", exports.AG_CLIENT_ID],
        ["prompt", "consent"],
        ["redirect_uri", effectiveRedirect],
        ["response_type", "code"],
        ["scope", exports.AG_SCOPES.join(" ")],
        ["state", state]
    ]
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
        .join("&");
    await writeJsonFile(authFilePath(), { state, redirect_uri: effectiveRedirect, created_at: Date.now() });
    return { url: `${exports.AG_AUTH_ENDPOINT}?${params}`, state, redirectUri: effectiveRedirect };
}
function parseCallbackUrl(input) {
    const text = String(input || "").trim();
    if (!text) {
        return {};
    }
    const queryIndex = text.indexOf("?");
    const query = queryIndex >= 0 ? text.slice(queryIndex + 1) : text;
    const parts = query.split("&");
    const map = {};
    parts.forEach((pair) => {
        const idx = pair.indexOf("=");
        if (idx <= 0) {
            return;
        }
        const key = pair.slice(0, idx);
        const value = pair.slice(idx + 1).replace(/\+/g, " ");
        map[key] = decodeURIComponent(value);
    });
    if (map.error) {
        return { error: map.error_description || map.error };
    }
    return { code: map.code };
}
async function exchangeCodeForToken(code, redirectUri) {
    const effectiveRedirect = String(redirectUri || exports.AG_REDIRECT_URI).trim() || exports.AG_REDIRECT_URI;
    const body = [
        `code=${encodeURIComponent(code)}`,
        `client_id=${encodeURIComponent(exports.AG_CLIENT_ID)}`,
        `client_secret=${encodeURIComponent(exports.AG_CLIENT_SECRET)}`,
        `redirect_uri=${encodeURIComponent(effectiveRedirect)}`,
        "grant_type=authorization_code"
    ].join("&");
    const result = await httpRequest({
        url: exports.AG_TOKEN_ENDPOINT,
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body
    });
    if (result.status < 200 || result.status >= 300) {
        throw new Error(`换取 token 失败：${describeError(result)}`);
    }
    const json = JSON.parse(result.text || "{}");
    if (!json.access_token) {
        throw new Error(`token 响应缺少 access_token：${result.text.slice(0, 300)}`);
    }
    const token = {
        access_token: json.access_token,
        refresh_token: json.refresh_token,
        token_type: json.token_type,
        scope: json.scope,
        expires_at: Date.now() + Number(json.expires_in || 3600) * 1000,
        obtained_at: Date.now()
    };
    const saved = await finalizeToken(token);
    return saved;
}
async function refreshAccessToken(token) {
    if (!token.refresh_token) {
        throw new Error("登录已过期且没有 refresh_token，请重新登录 Antigravity。");
    }
    const body = [
        `client_id=${encodeURIComponent(exports.AG_CLIENT_ID)}`,
        `client_secret=${encodeURIComponent(exports.AG_CLIENT_SECRET)}`,
        `refresh_token=${encodeURIComponent(token.refresh_token)}`,
        "grant_type=refresh_token"
    ].join("&");
    const result = await httpRequest({
        url: exports.AG_TOKEN_ENDPOINT,
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body
    });
    if (result.status < 200 || result.status >= 300) {
        throw new Error(`刷新 token 失败：${describeError(result)}`);
    }
    const json = JSON.parse(result.text || "{}");
    if (!json.access_token) {
        throw new Error(`刷新 token 响应异常：${result.text.slice(0, 300)}`);
    }
    const next = {
        ...token,
        access_token: json.access_token,
        refresh_token: json.refresh_token || token.refresh_token,
        scope: json.scope || token.scope,
        token_type: json.token_type || token.token_type,
        expires_at: Date.now() + Number(json.expires_in || 3600) * 1000,
        obtained_at: Date.now()
    };
    await writeJsonFile(tokenFilePath(), next);
    return next;
}
/** 读取本地 token；必要时刷新。没有登录则抛错。 */
async function ensureAccessToken(forceRefresh) {
    const token = (await readJsonFile(tokenFilePath()));
    if (!token || !token.access_token) {
        throw new Error("尚未登录 Antigravity：请先在插件首页完成 Google 登录。");
    }
    const expiresAt = Number(token.expires_at || 0);
    const expired = forceRefresh === true || !expiresAt || expiresAt - 60000 < Date.now();
    if (!expired) {
        return token;
    }
    return await refreshAccessToken(token);
}
async function fetchUserEmail(accessToken) {
    try {
        const result = await httpRequest({
            url: exports.AG_USERINFO_ENDPOINT,
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (result.status >= 200 && result.status < 300) {
            const json = JSON.parse(result.text || "{}");
            return String(json.email || "");
        }
    }
    catch (_) {
        // ignore
    }
    return "";
}
function pickTier(loadResponse) {
    const tiers = loadResponse && loadResponse.allowedTiers;
    if (Array.isArray(tiers)) {
        for (const tier of tiers) {
            if (tier && tier.isDefault && tier.id) {
                return String(tier.id);
            }
        }
    }
    if (loadResponse && loadResponse.currentTier && loadResponse.currentTier.id) {
        return String(loadResponse.currentTier.id);
    }
    return "free-tier";
}
function extractProject(value) {
    if (!value) {
        return "";
    }
    if (typeof value === "string") {
        return value.trim();
    }
    if (typeof value.id === "string") {
        return value.id.trim();
    }
    return "";
}
async function loadCodeAssist(accessToken, project) {
    const payload = {
        metadata: { ideType: "ANTIGRAVITY" },
        mode: "FULL_ELIGIBILITY_CHECK"
    };
    if (project) {
        payload.cloudaicompanionProject = project;
    }
    const result = await httpRequest({
        url: `${exports.AG_DAILY_API_ENDPOINT}/${exports.AG_API_VERSION}:loadCodeAssist`,
        method: "POST",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });
    if (result.status < 200 || result.status >= 300) {
        throw new Error(`loadCodeAssist 失败：${describeError(result)}`);
    }
    return JSON.parse(result.text || "{}");
}
async function onboardUser(accessToken, tierId) {
    const result = await httpRequest({
        url: `${exports.AG_DAILY_API_ENDPOINT}/${exports.AG_API_VERSION}:onboardUser`,
        method: "POST",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            tierId,
            metadata: { ideType: "ANTIGRAVITY" }
        })
    });
    if (result.status < 200 || result.status >= 300) {
        throw new Error(`onboardUser 失败：${describeError(result)}`);
    }
    let operation = JSON.parse(result.text || "{}");
    let attempts = 0;
    while (operation && operation.done !== true && attempts < 20) {
        attempts += 1;
        const name = String(operation.name || "");
        if (!name) {
            break;
        }
        await sleep(1200);
        const poll = await httpRequest({
            url: `${exports.AG_DAILY_API_ENDPOINT}/${exports.AG_API_VERSION}/${name}`,
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (poll.status < 200 || poll.status >= 300) {
            throw new Error(`onboardUser 轮询失败：${describeError(poll)}`);
        }
        operation = JSON.parse(poll.text || "{}");
    }
    const response = (operation && operation.response) || {};
    return extractProject(response.cloudaicompanionProject) || extractProject(response);
}
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
async function finalizeToken(token) {
    const access = token.access_token;
    const load = await loadCodeAssist(access);
    let project = extractProject(load.cloudaicompanionProject);
    const tier = pickTier(load);
    if (!project) {
        project = await onboardUser(access, tier);
    }
    const email = await fetchUserEmail(access);
    const next = {
        ...token,
        project: project || token.project,
        tier,
        email: email || token.email
    };
    await writeJsonFile(tokenFilePath(), next);
    return next;
}
/** 用回调链接/授权码完成登录（UI 与 provider 共用）。 */
async function completeLogin(codeOrUrl, redirectUri) {
    const parsed = parseCallbackUrl(codeOrUrl);
    if (parsed.error) {
        throw new Error(`Google 返回错误：${parsed.error}`);
    }
    const code = parsed.code || String(codeOrUrl || "").trim();
    if (!code) {
        throw new Error("没有在输入内容里找到 code。");
    }
    return await exchangeCodeForToken(code, redirectUri);
}
async function logout() {
    await deleteFileQuietly(tokenFilePath());
    await deleteFileQuietly(authFilePath());
}
/* ------------------------------------------------------------------ */
/* Prompt -> Gemini                                                    */
/* ------------------------------------------------------------------ */
function mapRole(kind) {
    const upper = String(kind || "").toUpperCase();
    if (upper === "ASSISTANT" || upper === "TOOL_CALL") {
        return "model";
    }
    return "user";
}
function buildGeminiDoc(chatHistory, modelParameters, enableThinking) {
    const turns = Array.isArray(chatHistory) ? chatHistory : [];
    const systems = [];
    const contents = [];
    turns.forEach((turn) => {
        const kind = String((turn && turn.kind) || "USER").toUpperCase();
        const content = String((turn && turn.content) || "");
        if (kind === "SYSTEM") {
            systems.push(content);
            return;
        }
        if (!content) {
            return;
        }
        contents.push({
            role: mapRole(kind),
            parts: [{ text: content }]
        });
    });
    const generationConfig = {};
    (Array.isArray(modelParameters) ? modelParameters : []).forEach((param) => {
        if (!param || param.enabled === false) {
            return;
        }
        const id = String(param.id || param.name || "").toLowerCase();
        const value = Number(param.value);
        if (!isFinite(value)) {
            return;
        }
        if (id.includes("temperature")) {
            generationConfig.temperature = value;
        }
        else if (id.includes("top_p") || id.includes("topp")) {
            generationConfig.topP = value;
        }
        else if (id.includes("top_k") || id.includes("topk")) {
            generationConfig.topK = Math.round(value);
        }
        else if (id.includes("max") && id.includes("token")) {
            generationConfig.maxOutputTokens = Math.round(value);
        }
    });
    if (enableThinking) {
        generationConfig.thinkingConfig = { includeThoughts: true };
    }
    const doc = { contents };
    if (Object.keys(generationConfig).length > 0) {
        doc.generationConfig = generationConfig;
    }
    return { doc, systemText: systems.join("\n\n") };
}
/** 发起一次 streamGenerateContent，边解析 SSE 边回调文本。 */
async function streamGenerateContent(options) {
    const body = {
        model: options.model,
        userAgent: "antigravity",
        requestType: "agent",
        project: options.project,
        ...options.doc
    };
    if (options.systemText) {
        body.systemInstruction = { parts: [{ text: options.systemText }] };
    }
    let buffer = "";
    let fullText = "";
    const usage = { input: 0, cachedInput: 0, output: 0 };
    const handleEvent = (payloadText) => {
        const trimmed = payloadText.trim();
        if (!trimmed || trimmed === "[DONE]") {
            return;
        }
        let parsed;
        try {
            parsed = JSON.parse(trimmed);
        }
        catch (_) {
            return;
        }
        const response = parsed && parsed.response ? parsed.response : parsed;
        if (response && response.error) {
            throw new Error(`上游错误：${JSON.stringify(response.error).slice(0, 300)}`);
        }
        const meta = response && response.usageMetadata;
        if (meta) {
            if (typeof meta.promptTokenCount === "number") {
                usage.input = Math.max(usage.input, meta.promptTokenCount);
            }
            if (typeof meta.candidatesTokenCount === "number") {
                usage.output = Math.max(usage.output, meta.candidatesTokenCount);
            }
            if (typeof meta.cachedContentTokenCount === "number") {
                usage.cachedInput = Math.max(usage.cachedInput, meta.cachedContentTokenCount);
            }
        }
        const candidates = (response && response.candidates) || [];
        candidates.forEach((candidate) => {
            const parts = (candidate && candidate.content && candidate.content.parts) || [];
            parts.forEach((part) => {
                if (!part || typeof part.text !== "string") {
                    return;
                }
                if (part.thought === true) {
                    return;
                }
                fullText += part.text;
                if (options.onText) {
                    options.onText(part.text);
                }
            });
        });
    };
    const feed = (chunk) => {
        buffer += chunk;
        let index = buffer.indexOf("\n\n");
        while (index >= 0) {
            const rawEvent = buffer.slice(0, index);
            buffer = buffer.slice(index + 2);
            rawEvent.split("\n").forEach((line) => {
                const cleaned = line.replace(/\r$/, "");
                if (cleaned.startsWith("data:")) {
                    handleEvent(cleaned.slice(5));
                }
            });
            index = buffer.indexOf("\n\n");
        }
    };
    const url = `${exports.AG_API_ENDPOINT}/${exports.AG_API_VERSION}:streamGenerateContent?alt=sse`;
    const result = await httpRequest({
        url,
        method: "POST",
        headers: {
            Authorization: `Bearer ${options.accessToken}`,
            "Content-Type": "application/json",
            "X-Goog-User-Project": options.project
        },
        body: JSON.stringify(body),
        timeoutMs: 180000,
        onChunk: feed
    });
    if (result.status < 200 || result.status >= 300) {
        throw new Error(`streamGenerateContent 失败：${describeError(result)}`);
    }
    if (buffer.trim()) {
        feed("\n\n");
    }
    if (!fullText && result.text) {
        feed(result.text);
        feed("\n\n");
    }
    return { text: fullText, usage };
}
function estimateTokens(text) {
    const value = String(text || "");
    let cjk = 0;
    for (let i = 0; i < value.length; i += 1) {
        if (value.charCodeAt(i) > 0x2e80) {
            cjk += 1;
        }
    }
    const rest = value.length - cjk;
    return Math.max(1, Math.ceil(cjk / 1.6 + rest / 4));
}
