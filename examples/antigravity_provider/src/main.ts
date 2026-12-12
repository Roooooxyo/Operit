import {
  AG_MODELS,
  buildGeminiDoc,
  ensureAccessToken,
  estimateTokens,
  loadCodeAssist,
  readJsonFile,
  streamGenerateContent,
  tokenFilePath
} from "./antigravity_core.js";
import loginScreen from "./ui/login.ui.js";

const PROVIDER_ID = "antigravity";

export function registerToolPkg(): boolean {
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
    screen: loginScreen,
    params: {},
    title: {
      zh: "Antigravity 登录",
      en: "Antigravity Login"
    }
  });

  return true;
}

/* ------------------------------ listModels ------------------------------ */

export function listModels(): ToolPkg.AiProviderListModelsResult {
  return { models: AG_MODELS };
}

/* ------------------------------ sendMessage ----------------------------- */

export async function sendMessage(
  event: ToolPkg.AiProviderSendMessageEvent
): Promise<ToolPkg.AiProviderSendMessageResult> {
  const payload: any = (event as any).eventPayload || event;
  const config = payload.config || {};
  const model = String(config.modelName || "").trim() || "gemini-3-pro-high";

  const token = await ensureAccessToken();
  const project = String(token.project || "").trim();
  if (!project) {
    throw new Error(
      "本地登录信息缺少 project（Cloud Code Assist 项目）。请打开插件首页重新登录一次。"
    );
  }

  const { doc, systemText } = buildGeminiDoc(
    payload.chatHistory || [],
    payload.modelParameters,
    payload.enableThinking === true
  );

  let emitted = false;
  const result = await streamGenerateContent({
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
    input: Math.max(0, result.usage.input || estimateTokens(systemText)),
    cachedInput: Math.max(0, result.usage.cachedInput || 0),
    output: Math.max(0, result.usage.output || estimateTokens(text)),
    attempt: 1
  };

  if (!emitted) {
    return { text, usage } as any;
  }
  return { text, usage } as any;
}

/* ---------------------------- testConnection ---------------------------- */

export async function testConnection(
  event: ToolPkg.AiProviderTestConnectionEvent
): Promise<ToolPkg.AiProviderTestConnectionResult> {
  try {
    const token = await ensureAccessToken();
    const info = await loadCodeAssist(token.access_token, token.project);
    const project =
      (typeof info.cloudaicompanionProject === "string" && info.cloudaicompanionProject) ||
      (info.cloudaicompanionProject && info.cloudaicompanionProject.id) ||
      token.project ||
      "";
    const tier =
      (info.currentTier && info.currentTier.id) ||
      (info.allowedTiers &&
        info.allowedTiers.find((item: any) => item && item.isDefault) &&
        info.allowedTiers.find((item: any) => item && item.isDefault).id) ||
      token.tier ||
      "unknown";
    const email = token.email || "unknown";
    return {
      success: true,
      message: `已连接：${email} · tier=${tier} · project=${project || "(缺省)"}`
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/* ------------------------- calculateInputTokens ------------------------- */

export function calculateInputTokens(
  event: ToolPkg.AiProviderCalculateInputTokensEvent
): ToolPkg.AiProviderCalculateInputTokensResult {
  const payload: any = (event as any).eventPayload || event;
  const turns = Array.isArray(payload.chatHistory) ? payload.chatHistory : [];
  const text = turns
    .map((turn: any) => String((turn && turn.content) || ""))
    .join("\n");
  const tools = Array.isArray(payload.availableTools)
    ? JSON.stringify(payload.availableTools)
    : "";
  return { tokens: estimateTokens(text) + estimateTokens(tools) };
}

/* 供 UI 使用的轻量转发（同一 package 内的模块引用即可）。 */
export const __debug = { tokenFilePath, readJsonFile };
