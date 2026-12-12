"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.__debug = void 0;
exports.registerToolPkg = registerToolPkg;
exports.listModels = listModels;
exports.sendMessage = sendMessage;
exports.testConnection = testConnection;
exports.calculateInputTokens = calculateInputTokens;
const antigravity_core_js_1 = require("./antigravity_core.js");
const login_ui_js_1 = __importDefault(require("./ui/login.ui.js"));
const PROVIDER_ID = "antigravity";
function registerToolPkg() {
    ToolPkg.registerAiProvider({
        id: PROVIDER_ID,
        displayName: "Antigravity",
        description: "Google Antigravity（Cloud Code Assist）OAuth 登录，直连 Gemini 模型",
        listModels: { function: listModels },
        sendMessage: { function: sendMessage },
        testConnection: { function: testConnection },
        calculateInputTokens: { function: calculateInputTokens }
    });
    ToolPkg.registerToolboxUiModule({
        id: "antigravity_login",
        runtime: "compose_dsl",
        screen: login_ui_js_1.default,
        params: {},
        title: {
            zh: "Antigravity 登录",
            en: "Antigravity Login"
        }
    });
    return true;
}
/* ------------------------------ listModels ------------------------------ */
function listModels() {
    return { models: antigravity_core_js_1.AG_MODELS };
}
/* ------------------------------ sendMessage ----------------------------- */
async function sendMessage(event) {
    const payload = event.eventPayload || event;
    const config = payload.config || {};
    const model = String(config.modelName || "").trim() || "gemini-3-pro-high";
    const token = await (0, antigravity_core_js_1.ensureAccessToken)();
    const project = String(token.project || "").trim();
    if (!project) {
        throw new Error("本地登录信息缺少 project（Cloud Code Assist 项目）。请打开插件首页重新登录一次。");
    }
    const { doc, systemText } = (0, antigravity_core_js_1.buildGeminiDoc)(payload.chatHistory || [], payload.modelParameters, payload.enableThinking === true);
    let emitted = false;
    const result = await (0, antigravity_core_js_1.streamGenerateContent)({
        accessToken: token.access_token,
        project,
        model,
        systemText,
        doc,
        stream: payload.stream !== false,
        onText: (delta) => {
            if (!delta) {
                return;
            }
            emitted = true;
            sendIntermediateResult({ chunk: delta });
        }
    });
    const text = result.text || "";
    const usage = {
        input: Math.max(0, result.usage.input || (0, antigravity_core_js_1.estimateTokens)(systemText)),
        cachedInput: Math.max(0, result.usage.cachedInput || 0),
        output: Math.max(0, result.usage.output || (0, antigravity_core_js_1.estimateTokens)(text)),
        attempt: 1
    };
    if (!emitted) {
        return { text, usage };
    }
    return { text, usage };
}
/* ---------------------------- testConnection ---------------------------- */
async function testConnection(event) {
    try {
        const token = await (0, antigravity_core_js_1.ensureAccessToken)();
        const info = await (0, antigravity_core_js_1.loadCodeAssist)(token.access_token, token.project);
        const project = (typeof info.cloudaicompanionProject === "string" && info.cloudaicompanionProject) ||
            (info.cloudaicompanionProject && info.cloudaicompanionProject.id) ||
            token.project ||
            "";
        const tier = (info.currentTier && info.currentTier.id) ||
            (info.allowedTiers &&
                info.allowedTiers.find((item) => item && item.isDefault) &&
                info.allowedTiers.find((item) => item && item.isDefault).id) ||
            token.tier ||
            "unknown";
        const email = token.email || "unknown";
        return {
            success: true,
            message: `已连接：${email} · tier=${tier} · project=${project || "(缺省)"}`
        };
    }
    catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/* ------------------------- calculateInputTokens ------------------------- */
function calculateInputTokens(event) {
    const payload = event.eventPayload || event;
    const turns = Array.isArray(payload.chatHistory) ? payload.chatHistory : [];
    const text = turns
        .map((turn) => String((turn && turn.content) || ""))
        .join("\n");
    const tools = Array.isArray(payload.availableTools)
        ? JSON.stringify(payload.availableTools)
        : "";
    return { tokens: (0, antigravity_core_js_1.estimateTokens)(text) + (0, antigravity_core_js_1.estimateTokens)(tools) };
}
/* 供 UI 使用的轻量转发（同一 package 内的模块引用即可）。 */
exports.__debug = { tokenFilePath: antigravity_core_js_1.tokenFilePath, readJsonFile: antigravity_core_js_1.readJsonFile };
