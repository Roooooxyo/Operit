"use strict";
/* METADATA
{
  "name": "draw",
  "display_name": { "zh": "AI 生图（聚合）", "en": "AI Image Generation (unified)" },
  "description": {
    "zh": "只需为你要用的 provider 填一个 Key（不再要求全部）。用一个 draw_image 工具调用 7 家生图服务（minimax / nanobanana / openai / qwen / siliconflow / spacexai / zhipu），通过 provider 参数切换。各家的提示词、尺寸、参考图等参数原样透传。",
    "en": "One draw_image tool for 7 image providers (minimax / nanobanana / openai / qwen / siliconflow / spacexai / zhipu), selected by the provider argument. Provider-specific parameters are passed through verbatim."
  },
  "env": [
  {
    "name": "MINIMAX_API_KEY",
    "description": {
      "zh": "MiniMax API Key（必填）",
      "en": "MiniMax API key (required)"
    },
    "required": false
  },
  {
    "name": "MINIMAX_API_BASE_URL",
    "description": {
      "zh": "MiniMax API Base URL（可选；默认 https://api.minimaxi.com，国际站可改为 https://api.minimax.io）",
      "en": "MiniMax API base URL (optional; defaults to https://api.minimaxi.com, international users can use https://api.minimax.io)"
    },
    "required": false
  },
  {
    "name": "MINIMAX_IMAGE_MODEL",
    "description": {
      "zh": "默认图片模型（可选；未传 model 时使用，默认 image-01）",
      "en": "Default image model (optional; used when model is omitted, default image-01)"
    },
    "required": false
  },
  {
    "name": "BEEIMG_API_KEY",
    "description": {
      "zh": "BeeIMG API Key（可选；仅当 image_paths 传本地参考图路径时需要，用于先上传到公网图床）",
      "en": "BeeIMG API key (optional; only needed when image_paths is used so local reference images can be uploaded first)"
    },
    "required": false
  },
  {
    "name": "NANOBANANA_API_KEY",
    "description": {
      "zh": "NANOBANANA_API_KEY",
      "en": "NANOBANANA_API_KEY"
    },
    "required": false
  },
  {
    "name": "NANOBANANA_API_BASE_URL",
    "description": {
      "zh": "NANOBANANA_API_BASE_URL",
      "en": "NANOBANANA_API_BASE_URL"
    },
    "required": false
  },
  {
    "name": "OPENAI_API_KEY",
    "description": {
      "zh": "OpenAI API Key（必填）",
      "en": "OpenAI API key (required)"
    },
    "required": false
  },
  {
    "name": "OPENAI_API_BASE_URL",
    "description": {
      "zh": "OpenAI API Base URL（可选，不填则默认 https://api.openai.com ）",
      "en": "OpenAI API base URL (optional; defaults to https://api.openai.com)"
    },
    "required": false
  },
  {
    "name": "OPENAI_IMAGE_MODEL",
    "description": {
      "zh": "默认绘图模型（可选；当 draw_image 未传 model 时使用）。GPT Image 2.6：gpt-image-2.6-sunburst / gpt-image-2.6-flare；GIF 需要对应模型的动图访问权限",
      "en": "Default image model (optional; used when draw_image does not pass model). GPT Image 2.6: gpt-image-2.6-sunburst / gpt-image-2.6-flare. GIF output requires animation access for the selected model."
    },
    "required": false
  },
  {
    "name": "DASHSCOPE_API_KEY",
    "description": {
      "zh": "DashScope API Key（必填）",
      "en": "DashScope API key (required)"
    },
    "required": false
  },
  {
    "name": "DASHSCOPE_API_BASE_URL",
    "description": {
      "zh": "DashScope API Base URL（可选，不填则默认 https://dashscope.aliyuncs.com；国际站可用 https://dashscope-intl.aliyuncs.com）",
      "en": "DashScope API base URL (optional; defaults to https://dashscope.aliyuncs.com; intl: https://dashscope-intl.aliyuncs.com)"
    },
    "required": false
  },
  {
    "name": "QWEN_IMAGE_MODEL",
    "description": {
      "zh": "默认文生图模型（可选；当 draw_image 未传 model 且无参考图时使用，例如 qwen-image-plus 或 wan2.2-t2i-flash）",
      "en": "Default text-to-image model (optional; used when draw_image omits model and no reference images are given), e.g. qwen-image-plus or wan2.2-t2i-flash"
    },
    "required": false
  },
  {
    "name": "QWEN_IMAGE_EDIT_MODEL",
    "description": {
      "zh": "默认图生图/图像编辑模型（可选；当传入参考图且未传 model 时使用，默认 qwen-image-edit-plus）",
      "en": "Default image-edit model (optional; used when reference images are given and model is omitted, default qwen-image-edit-plus)"
    },
    "required": false
  },
  {
    "name": "SILICONFLOW_API_KEY",
    "description": {
      "zh": "SiliconFlow API Key（必填）",
      "en": "SiliconFlow API key (required)"
    },
    "required": false
  },
  {
    "name": "SILICONFLOW_API_BASE_URL",
    "description": {
      "zh": "SiliconFlow API Base URL（可选，不填默认 https://api.siliconflow.cn ）",
      "en": "SiliconFlow API base URL (optional; defaults to https://api.siliconflow.cn)"
    },
    "required": false
  },
  {
    "name": "SILICONFLOW_IMAGE_MODEL",
    "description": {
      "zh": "默认生图模型（可选；例如 Kwai-Kolors/Kolors、Qwen/Qwen-Image）",
      "en": "Default image model (optional), e.g. Kwai-Kolors/Kolors or Qwen/Qwen-Image"
    },
    "required": false
  },
  {
    "name": "SILICONFLOW_VIDEO_MODEL",
    "description": {
      "zh": "默认生视频模型（可选；例如 Wan-AI/Wan2.2-T2V-A14B 或 Wan-AI/Wan2.2-I2V-A14B）",
      "en": "Default video model (optional), e.g. Wan-AI/Wan2.2-T2V-A14B or Wan-AI/Wan2.2-I2V-A14B"
    },
    "required": false
  },
  {
    "name": "XAI_API_KEY",
    "description": {
      "zh": "SpaceXAI API Key（必填）",
      "en": "SpaceXAI API key (required)"
    },
    "required": false
  },
  {
    "name": "XAI_API_BASE_URL",
    "description": {
      "zh": "SpaceXAI API 基地址（可选；默认 https://api.x.ai/v1）",
      "en": "SpaceXAI API base URL (optional; default https://api.x.ai/v1)"
    },
    "required": false
  },
  {
    "name": "XAI_IMAGE_MODEL",
    "description": {
      "zh": "默认图片模型（可选；未传 model 时使用，默认 grok-imagine-image-2.0）",
      "en": "Default image model (optional; used when model is omitted, default grok-imagine-image-2.0)"
    },
    "required": false
  },
  {
    "name": "XAI_VIDEO_MODEL",
    "description": {
      "zh": "默认视频模型（可选；未传 model 时使用，默认 grok-imagine-video）",
      "en": "Default video model (optional; used when model is omitted, default grok-imagine-video)"
    },
    "required": false
  },
  {
    "name": "ZHIPU_API_KEY",
    "description": {
      "zh": "智谱API Key（必填）",
      "en": "Zhipu API key (required)"
    },
    "required": false
  },
  {
    "name": "ZHIPU_IMAGE_MODEL",
    "description": {
      "zh": "默认绘图模型（可选；当 draw_image 未传 model 时使用）",
      "en": "Default image model (optional; used when draw_image doesn't pass model)"
    },
    "required": false
  }
],
  "category": "Draw",
  "tools": [
    {
      "name": "draw_image",
      "description": {
        "zh": "根据提示词调用指定 provider 生成图片，保存到本地并返回 Markdown 图片引用。",
        "en": "Generate an image with the selected provider, save it locally and return a Markdown image reference."
      },
      "parameters": [
        { "name": "provider", "description": { "zh": "生图服务：minimax / nanobanana / openai / qwen / siliconflow / spacexai / zhipu", "en": "Provider: minimax / nanobanana / openai / qwen / siliconflow / spacexai / zhipu" }, "type": "string", "required": false },
        { "name": "prompt", "description": { "zh": "绘图提示词", "en": "Image prompt" }, "type": "string", "required": false },
        { "name": "model", "description": { "zh": "可选，覆盖默认模型", "en": "Optional model override" }, "type": "string", "required": false },
        { "name": "size", "description": { "zh": "可选，图片尺寸，如 1024x1024", "en": "Optional size, e.g. 1024x1024" }, "type": "string", "required": false },
        { "name": "image", "description": { "zh": "可选，参考图路径或 URL（支持的 provider 才生效）", "en": "Optional reference image path or URL (only for providers that support it)" }, "type": "string", "required": false }
      ]
    }
  ]
}
*/

// ---------- from minimax_draw.js ----------
/// <reference path="./types/index.d.ts" />
const minimaxDraw = (function () {
    const HTTP_TIMEOUT_MS = 600000;
    const client = OkHttp.newBuilder()
        .connectTimeout(HTTP_TIMEOUT_MS)
        .readTimeout(HTTP_TIMEOUT_MS)
        .writeTimeout(HTTP_TIMEOUT_MS)
        .build();
    const DEFAULT_API_BASE_URL = "https://api.minimaxi.com";
    const DEFAULT_MODEL = "image-01";
    const DEFAULT_RESPONSE_FORMAT = "base64";
    const DEFAULT_IMAGE_COUNT = 1;
    const DEFAULT_BASE64_EXTENSION = "jpeg";
    const SUPPORTED_ASPECT_RATIOS = ["1:1", "16:9", "4:3", "3:2", "2:3", "3:4", "9:16", "21:9"];
    const BEEIMG_UPLOAD_ENDPOINT = "https://beeimg.com/api/upload/file/json/";
    const DRAW_ROOT_DIR = getPluginConfigDir("draw");
    const STORAGE_DIR = `${DRAW_ROOT_DIR}/minimax_draw`;
    const DRAWS_DIR = `${STORAGE_DIR}/draws`;
    function isRecord(value) {
        return typeof value === "object" && value !== null && !Array.isArray(value);
    }
    function getErrorMessage(error) {
        if (error instanceof Error)
            return error.message;
        return String(error);
    }
    function getApiKey() {
        const apiKey = String(getEnv("MINIMAX_API_KEY") || "").trim();
        if (!apiKey) {
            throw new Error("MINIMAX_API_KEY 未配置，请先在环境变量中设置 MiniMax API Key。");
        }
        return apiKey;
    }
    function joinUrl(baseUrl, path) {
        const normalizedBase = String(baseUrl || "").endsWith("/") ? String(baseUrl || "") : `${baseUrl}/`;
        const normalizedPath = String(path || "").startsWith("/") ? String(path).slice(1) : String(path || "");
        return `${normalizedBase}${normalizedPath}`;
    }
    function getApiBaseUrl(customBaseUrl) {
        const fromParam = String(customBaseUrl || "").trim();
        if (fromParam)
            return fromParam;
        const fromEnv = String(getEnv("MINIMAX_API_BASE_URL") || "").trim();
        if (fromEnv)
            return fromEnv;
        return DEFAULT_API_BASE_URL;
    }
    function getImageEndpoint(baseUrl) {
        const trimmed = String(baseUrl || "").trim();
        if (!trimmed)
            return joinUrl(DEFAULT_API_BASE_URL, "v1/image_generation");
        if (trimmed.includes("/v1/image_generation"))
            return trimmed;
        if (trimmed.endsWith("/v1"))
            return joinUrl(trimmed, "image_generation");
        if (trimmed.endsWith("/v1/"))
            return joinUrl(trimmed, "image_generation");
        return joinUrl(trimmed, "v1/image_generation");
    }
    function resolveModel(model) {
        const fromParam = String(model || "").trim();
        if (fromParam)
            return fromParam;
        const fromEnv = String(getEnv("MINIMAX_IMAGE_MODEL") || "").trim();
        if (fromEnv)
            return fromEnv;
        return DEFAULT_MODEL;
    }
    function sanitizeFileName(name, fallbackPrefix) {
        const safe = String(name || "").replace(/[\\/:*?"<>|]/g, "_").trim();
        if (!safe)
            return `${fallbackPrefix}_${Date.now()}`;
        return safe.substring(0, 80);
    }
    function buildFileBaseName(prompt, customName, fallbackPrefix) {
        const fromCustom = String(customName || "").trim();
        if (fromCustom) {
            return sanitizeFileName(fromCustom, fallbackPrefix);
        }
        const rawPrompt = String(prompt || "").trim();
        const shortPrompt = rawPrompt.length > 40 ? `${rawPrompt.substring(0, 40)}...` : rawPrompt;
        return `${sanitizeFileName(shortPrompt || fallbackPrefix, fallbackPrefix)}_${Date.now()}`;
    }
    async function ensureDirectories() {
        const dirs = [DRAW_ROOT_DIR, STORAGE_DIR, DRAWS_DIR];
        for (const dir of dirs) {
            try {
                const result = await Tools.Files.mkdir(dir);
                if (!result.successful) {
                    console.warn(`创建目录失败(可能已存在): ${dir} -> ${result.details}`);
                }
            }
            catch (error) {
                console.warn(`创建目录异常: ${dir} -> ${getErrorMessage(error)}`);
            }
        }
    }
    function parsePositiveInteger(value, fieldName, options) {
        const hasDefault = !!options && Object.prototype.hasOwnProperty.call(options, "defaultValue");
        const defaultValue = hasDefault ? options.defaultValue : undefined;
        if (value === undefined || value === null || value === "") {
            return defaultValue;
        }
        const numberValue = typeof value === "number" ? value : Number(String(value));
        if (!Number.isFinite(numberValue) || numberValue <= 0 || !Number.isInteger(numberValue)) {
            throw new Error(`${fieldName} 必须是正整数。`);
        }
        if (options && options.min !== undefined && numberValue < options.min) {
            throw new Error(`${fieldName} 不能小于 ${options.min}。`);
        }
        if (options && options.max !== undefined && numberValue > options.max) {
            throw new Error(`${fieldName} 不能大于 ${options.max}。`);
        }
        return numberValue;
    }
    function parseInteger(value, fieldName) {
        if (value === undefined || value === null || value === "") {
            return undefined;
        }
        const numberValue = typeof value === "number" ? value : Number(String(value));
        if (!Number.isFinite(numberValue) || !Number.isInteger(numberValue)) {
            throw new Error(`${fieldName} 必须是整数。`);
        }
        return numberValue;
    }
    function parseBoolean(value, fieldName) {
        if (value === undefined || value === null || value === "") {
            return undefined;
        }
        if (typeof value === "boolean") {
            return value;
        }
        const normalized = String(value).trim().toLowerCase();
        if (normalized === "true" || normalized === "1" || normalized === "yes") {
            return true;
        }
        if (normalized === "false" || normalized === "0" || normalized === "no") {
            return false;
        }
        throw new Error(`${fieldName} 必须是布尔值。`);
    }
    function normalizeResponseFormat(value) {
        const normalized = String(value || DEFAULT_RESPONSE_FORMAT).trim().toLowerCase();
        if (normalized !== "url" && normalized !== "base64") {
            throw new Error("response_format 仅支持 url 或 base64。");
        }
        return normalized;
    }
    function normalizeAspectRatio(model, value) {
        const normalized = String(value || "").trim();
        if (!normalized)
            return undefined;
        if (!SUPPORTED_ASPECT_RATIOS.includes(normalized)) {
            throw new Error(`aspect_ratio 仅支持 ${SUPPORTED_ASPECT_RATIOS.join("、")}。`);
        }
        if (normalized === "21:9" && String(model || "").trim() !== "image-01") {
            throw new Error("aspect_ratio=21:9 仅支持 model=image-01。");
        }
        return normalized;
    }
    function normalizeDimensions(model, widthValue, heightValue, aspectRatio) {
        if (aspectRatio) {
            return {
                width: undefined,
                height: undefined
            };
        }
        const width = parsePositiveInteger(widthValue, "width");
        const height = parsePositiveInteger(heightValue, "height");
        if (width === undefined && height === undefined) {
            return {
                width: undefined,
                height: undefined
            };
        }
        if (width === undefined || height === undefined) {
            throw new Error("width 和 height 需要同时传入。");
        }
        if (String(model || "").trim() !== "image-01") {
            throw new Error("width 和 height 仅支持 model=image-01。");
        }
        if (width < 512 || width > 2048 || width % 8 !== 0) {
            throw new Error("width 需要在 512-2048 之间，且必须为 8 的倍数。");
        }
        if (height < 512 || height > 2048 || height % 8 !== 0) {
            throw new Error("height 需要在 512-2048 之间，且必须为 8 的倍数。");
        }
        return { width, height };
    }
    function parseStringList(value, fieldName) {
        if (value === undefined || value === null || value === "") {
            return [];
        }
        if (Array.isArray(value)) {
            return value
                .map(item => String(item || "").trim())
                .filter(item => item.length > 0);
        }
        if (typeof value === "string") {
            const trimmed = value.trim();
            if (!trimmed)
                return [];
            try {
                const parsed = JSON.parse(trimmed);
                if (Array.isArray(parsed)) {
                    return parsed
                        .map(item => String(item || "").trim())
                        .filter(item => item.length > 0);
                }
            }
            catch {
                // ignore and try comma-separated parsing
            }
            return trimmed
                .split(",")
                .map(item => item.trim())
                .filter(item => item.length > 0);
        }
        throw new Error(`${fieldName} 必须是字符串数组、JSON 字符串或逗号分隔字符串。`);
    }
    function isProbablyUrl(value) {
        return /^https?:\/\//i.test(String(value || "").trim());
    }
    function getBeeimgApiKey() {
        return String(getEnv("BEEIMG_API_KEY") || "").trim();
    }
    function guessMimeTypeFromPath(filePath) {
        const lower = String(filePath || "").toLowerCase();
        if (lower.endsWith(".png"))
            return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg"))
            return "image/jpeg";
        if (lower.endsWith(".webp"))
            return "image/webp";
        if (lower.endsWith(".gif"))
            return "image/gif";
        return "application/octet-stream";
    }
    async function uploadImageToBeeimg(filePath) {
        const exists = await Tools.Files.exists(filePath);
        if (!exists.exists) {
            throw new Error(`参考图文件不存在: ${filePath}`);
        }
        const apiKey = getBeeimgApiKey();
        if (!apiKey) {
            throw new Error("使用 image_paths 需要配置 BEEIMG_API_KEY，用于先把本地参考图上传到公网图床。");
        }
        const response = await Tools.Net.uploadFile({
            url: BEEIMG_UPLOAD_ENDPOINT,
            method: "POST",
            form_data: {
                apikey: apiKey
            },
            files: [
                {
                    field_name: "file",
                    file_path: filePath,
                    content_type: guessMimeTypeFromPath(filePath)
                }
            ]
        });
        if (response.statusCode < 200 || response.statusCode >= 300) {
            throw new Error(`BeeIMG 上传失败: HTTP ${response.statusCode} - ${response.content}`);
        }
        let parsed;
        try {
            parsed = JSON.parse(response.content);
        }
        catch (error) {
            throw new Error(`解析 BeeIMG 响应失败: ${getErrorMessage(error)}`);
        }
        const files = isRecord(parsed) && isRecord(parsed.files) ? parsed.files : null;
        const fileUrl = files && files.url ? String(files.url).trim() : "";
        const code = files && files.code !== undefined ? String(files.code) : "";
        const status = files && files.status ? String(files.status) : "";
        if (!fileUrl || (code !== "200" && code !== "" && status !== "Success")) {
            throw new Error(`BeeIMG 上传失败: ${response.content}`);
        }
        return fileUrl;
    }
    async function resolveSubjectReference(imageUrls, imagePaths) {
        const resolvedUrls = parseStringList(imageUrls, "image_urls");
        const resolvedPaths = parseStringList(imagePaths, "image_paths");
        for (const url of resolvedUrls) {
            if (!isProbablyUrl(url)) {
                throw new Error(`image_urls 中包含无效链接: ${url}`);
            }
        }
        for (const filePath of resolvedPaths) {
            const uploadedUrl = await uploadImageToBeeimg(filePath);
            resolvedUrls.push(uploadedUrl);
        }
        if (resolvedUrls.length === 0) {
            return undefined;
        }
        return resolvedUrls.map(url => ({
            type: "character",
            image_file: url
        }));
    }
    function normalizeBase64(base64) {
        const raw = String(base64 || "").trim();
        if (!raw)
            return raw;
        const prefixIndex = raw.indexOf("base64,");
        if (raw.startsWith("data:") && prefixIndex >= 0) {
            return raw.substring(prefixIndex + "base64,".length).trim();
        }
        return raw;
    }
    function guessExtensionFromUrl(url, fallbackExtension) {
        const match = String(url || "").match(/\.([a-z0-9]{2,5})(?:[?#].*)?$/i);
        if (match && match[1])
            return match[1].toLowerCase();
        return fallbackExtension;
    }
    function parseMiniMaxError(parsed, fallbackMessage) {
        const baseResp = isRecord(parsed) && isRecord(parsed.base_resp) ? parsed.base_resp : null;
        if (!baseResp)
            return;
        const statusCode = baseResp.status_code !== undefined ? Number(baseResp.status_code) : 0;
        if (Number.isFinite(statusCode) && statusCode !== 0) {
            const statusMsg = baseResp.status_msg ? String(baseResp.status_msg) : fallbackMessage;
            throw new Error(`MiniMax 图片接口返回错误: ${statusMsg} (status_code=${statusCode})`);
        }
    }
    async function callMiniMaxImageApi(params) {
        const apiBaseUrl = getApiBaseUrl(params.api_base_url);
        const endpoint = getImageEndpoint(apiBaseUrl);
        const effectiveModel = resolveModel(params.model);
        const responseFormat = normalizeResponseFormat(params.response_format);
        const aspectRatio = normalizeAspectRatio(effectiveModel, params.aspect_ratio);
        const dimensions = normalizeDimensions(effectiveModel, params.width, params.height, aspectRatio);
        const imageCount = parsePositiveInteger(params.n, "n", { defaultValue: DEFAULT_IMAGE_COUNT, min: 1, max: 9 });
        const promptOptimizer = parseBoolean(params.prompt_optimizer, "prompt_optimizer");
        const aigcWatermark = parseBoolean(params.aigc_watermark, "aigc_watermark");
        const seed = parseInteger(params.seed, "seed");
        const subjectReference = await resolveSubjectReference(params.image_urls, params.image_paths);
        const body = {
            model: effectiveModel,
            prompt: String(params.prompt || "").trim(),
            response_format: responseFormat,
            n: imageCount
        };
        if (aspectRatio) {
            body.aspect_ratio = aspectRatio;
        }
        if (dimensions.width !== undefined && dimensions.height !== undefined) {
            body.width = dimensions.width;
            body.height = dimensions.height;
        }
        if (promptOptimizer !== undefined) {
            body.prompt_optimizer = promptOptimizer;
        }
        if (aigcWatermark !== undefined) {
            body.aigc_watermark = aigcWatermark;
        }
        if (seed !== undefined) {
            body.seed = seed;
        }
        if (subjectReference) {
            body.subject_reference = subjectReference;
        }
        const request = client
            .newRequest()
            .url(endpoint)
            .method("POST")
            .headers({
            "accept": "application/json",
            "content-type": "application/json",
            "Authorization": `Bearer ${getApiKey()}`
        })
            .body(JSON.stringify(body), "json");
        const response = await request.build().execute();
        if (!response.isSuccessful()) {
            throw new Error(`MiniMax 图片 API 调用失败: ${response.statusCode} - ${response.content}`);
        }
        let parsed;
        try {
            parsed = JSON.parse(response.content);
        }
        catch (error) {
            throw new Error(`解析 MiniMax 响应失败: ${getErrorMessage(error)}`);
        }
        parseMiniMaxError(parsed, "MiniMax 接口返回错误");
        const data = isRecord(parsed) && isRecord(parsed.data) ? parsed.data : null;
        if (!data) {
            throw new Error("MiniMax 响应中未找到 data 对象。");
        }
        const metadata = isRecord(data.metadata) ? data.metadata : null;
        const successCount = metadata && metadata.success_count !== undefined ? Number(metadata.success_count) : undefined;
        const failedCount = metadata && metadata.failed_count !== undefined ? Number(metadata.failed_count) : undefined;
        const requestId = isRecord(parsed) && parsed.id ? String(parsed.id) : "";
        if (responseFormat === "base64") {
            const imageBase64 = Array.isArray(data.image_base64)
                ? data.image_base64.map(item => String(item || "").trim()).filter(item => item.length > 0)
                : [];
            if (imageBase64.length === 0) {
                throw new Error("MiniMax 响应中未找到 data.image_base64。");
            }
            return {
                request_id: requestId,
                effective_model: effectiveModel,
                response_format: responseFormat,
                image_base64: imageBase64,
                image_urls: [],
                success_count: Number.isFinite(successCount) ? successCount : imageBase64.length,
                failed_count: Number.isFinite(failedCount) ? failedCount : 0,
                reference_count: subjectReference ? subjectReference.length : 0
            };
        }
        const imageUrls = Array.isArray(data.image_urls)
            ? data.image_urls.map(item => String(item || "").trim()).filter(item => item.length > 0)
            : [];
        if (imageUrls.length === 0) {
            throw new Error("MiniMax 响应中未找到 data.image_urls。");
        }
        return {
            request_id: requestId,
            effective_model: effectiveModel,
            response_format: responseFormat,
            image_base64: [],
            image_urls: imageUrls,
            success_count: Number.isFinite(successCount) ? successCount : imageUrls.length,
            failed_count: Number.isFinite(failedCount) ? failedCount : 0,
            reference_count: subjectReference ? subjectReference.length : 0
        };
    }
    async function draw_image(params) {
        const prompt = String(params && params.prompt ? params.prompt : "").trim();
        if (!prompt) {
            throw new Error("参数 prompt 不能为空。");
        }
        await ensureDirectories();
        const apiResult = await callMiniMaxImageApi({
            prompt,
            model: params.model,
            aspect_ratio: params.aspect_ratio,
            width: params.width,
            height: params.height,
            n: params.n,
            response_format: params.response_format,
            prompt_optimizer: params.prompt_optimizer,
            aigc_watermark: params.aigc_watermark,
            seed: params.seed,
            image_urls: params.image_urls,
            image_paths: params.image_paths,
            api_base_url: params.api_base_url
        });
        const baseName = buildFileBaseName(prompt, params.file_name, "minimax_draw");
        const files = [];
        if (apiResult.response_format === "base64") {
            for (let index = 0; index < apiResult.image_base64.length; index += 1) {
                const suffix = apiResult.image_base64.length > 1 ? `_${index + 1}` : "";
                const filePath = `${DRAWS_DIR}/${baseName}${suffix}.${DEFAULT_BASE64_EXTENSION}`;
                const writeResult = await Tools.Files.writeBinary(filePath, normalizeBase64(apiResult.image_base64[index]));
                if (!writeResult.successful) {
                    throw new Error(`保存图片失败: ${writeResult.details}`);
                }
                const fileUri = `file://${filePath}`;
                files.push({
                    file_path: filePath,
                    file_uri: fileUri,
                    markdown: `![MiniMax 生成的图片${apiResult.image_base64.length > 1 ? ` ${index + 1}` : ""}](${fileUri})`,
                    remote_image_url: null
                });
            }
        }
        else {
            for (let index = 0; index < apiResult.image_urls.length; index += 1) {
                const imageUrl = apiResult.image_urls[index];
                const extension = guessExtensionFromUrl(imageUrl, "png");
                const suffix = apiResult.image_urls.length > 1 ? `_${index + 1}` : "";
                const filePath = `${DRAWS_DIR}/${baseName}${suffix}.${extension}`;
                const downloadResult = await Tools.Files.download(imageUrl, filePath);
                if (!downloadResult.successful) {
                    throw new Error(`下载图片失败: ${downloadResult.details}`);
                }
                const fileUri = `file://${filePath}`;
                files.push({
                    file_path: filePath,
                    file_uri: fileUri,
                    markdown: `![MiniMax 生成的图片${apiResult.image_urls.length > 1 ? ` ${index + 1}` : ""}](${fileUri})`,
                    remote_image_url: imageUrl
                });
            }
        }
        const hintLines = [];
        hintLines.push(`图片已生成并保存在本地 ${DRAWS_DIR}。`);
        hintLines.push(`共生成 ${files.length} 张。`);
        if (apiResult.reference_count > 0) {
            hintLines.push(`本次使用了 ${apiResult.reference_count} 张参考图。`);
        }
        hintLines.push("");
        hintLines.push("后续回答如果需要展示图片，请直接输出下面这些 Markdown：");
        hintLines.push("");
        for (const fileItem of files) {
            hintLines.push(fileItem.markdown);
        }
        return {
            prompt,
            model: apiResult.effective_model,
            request_id: apiResult.request_id || null,
            response_format: apiResult.response_format,
            success_count: apiResult.success_count,
            failed_count: apiResult.failed_count,
            reference_count: apiResult.reference_count,
            file_path: files[0].file_path,
            file_uri: files[0].file_uri,
            markdown: files[0].markdown,
            files,
            hint: hintLines.join("\n")
        };
    }
    async function draw_image_wrapper(params) {
        try {
            const result = await draw_image(params || {});
            complete({
                success: true,
                message: "MiniMax 图片生成成功，已保存到本地。",
                data: result
            });
        }
        catch (error) {
            console.error("draw_image 执行失败:", error);
            complete({
                success: false,
                message: `MiniMax 图片生成失败: ${getErrorMessage(error)}`,
                error_stack: error && error.stack ? error.stack : undefined
            });
        }
    }
    return {
        draw_image: draw_image_wrapper
    };
})();

// ---------- from nanobanana_draw.js ----------
const nanobananaDraw = (function () {
    const HTTP_TIMEOUT_MS = 600000;
    const client = OkHttp.newBuilder()
        .connectTimeout(HTTP_TIMEOUT_MS)
        .readTimeout(HTTP_TIMEOUT_MS)
        .writeTimeout(HTTP_TIMEOUT_MS)
        .build();
    const BEEIMG_UPLOAD_ENDPOINT = "https://beeimg.com/api/upload/file/json/";
    // API配置
    const DEFAULT_API_BASE_URL = "https://grsai.dakka.com.cn";
    const DRAW_API_PATH = "v1/draw/nano-banana";
    const RESULT_API_PATH = "v1/draw/result";
    const MODEL_PRO = "nano-banana-pro";
    const MODEL_NANO = "nano-banana";
    const DEFAULT_MODEL = MODEL_PRO;
    // Android 实际路径为 /sdcard/Download，对应系统中文名"下载"
    const DRAW_ROOT_DIR = getPluginConfigDir("draw");
    const STORAGE_DIR = `${DRAW_ROOT_DIR}/nanobanana_draw`;
    const DRAWS_DIR = `${STORAGE_DIR}/draws`;
    // 轮询配置
    const POLL_INTERVAL = 5000; // 每5秒查询一次
    const MAX_WAIT_TIME = 600000; // 最多等待10分钟
    function isRecord(value) {
        return typeof value === "object" && value !== null;
    }
    function getErrorMessage(error) {
        if (error instanceof Error)
            return error.message;
        return String(error);
    }
    function getErrorStack(error) {
        if (error instanceof Error)
            return error.stack;
        return undefined;
    }
    function resolveModel(model, modelVariant) {
        if (model && model.trim().length > 0) {
            return model.trim();
        }
        if (!modelVariant || modelVariant.trim().length === 0) {
            return DEFAULT_MODEL;
        }
        const normalizedVariant = modelVariant.trim().toLowerCase();
        if (normalizedVariant === "pro") {
            return MODEL_PRO;
        }
        if (normalizedVariant === "nano") {
            return MODEL_NANO;
        }
        throw new Error("参数 model_variant 仅支持 'pro' 或 'nano'。");
    }
    function normalizePositiveInt(value, fallback) {
        if (value === undefined || value === null) {
            return fallback;
        }
        const n = typeof value === "number" ? value : parseInt(String(value), 10);
        if (!Number.isFinite(n) || n <= 0) {
            return fallback;
        }
        return Math.floor(n);
    }
    function getApiKey() {
        const apiKey = getEnv("NANOBANANA_API_KEY");
        if (!apiKey) {
            throw new Error("NANOBANANA_API_KEY 未配置，请在环境变量中设置 Nano Banana 的 API Key。");
        }
        return apiKey;
    }
    function getBeeimgApiKey() {
        return getEnv("BEEIMG_API_KEY") || "";
    }
    function joinUrl(baseUrl, path) {
        const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
        const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
        return `${normalizedBase}${normalizedPath}`;
    }
    function getApiBaseUrl() {
        const fromEnv = (getEnv("NANOBANANA_API_BASE_URL") || "").trim();
        if (fromEnv)
            return fromEnv;
        return DEFAULT_API_BASE_URL;
    }
    function getDrawEndpoint(baseUrl) {
        const trimmed = baseUrl.trim();
        if (!trimmed)
            return joinUrl(DEFAULT_API_BASE_URL, DRAW_API_PATH);
        if (trimmed.includes("/v1/draw/nano-banana"))
            return trimmed;
        if (trimmed.endsWith("/v1"))
            return joinUrl(trimmed, "draw/nano-banana");
        if (trimmed.endsWith("/v1/"))
            return joinUrl(trimmed, "draw/nano-banana");
        return joinUrl(trimmed, DRAW_API_PATH);
    }
    function getResultEndpoint(baseUrl) {
        const trimmed = baseUrl.trim();
        if (!trimmed)
            return joinUrl(DEFAULT_API_BASE_URL, RESULT_API_PATH);
        if (trimmed.includes("/v1/draw/result"))
            return trimmed;
        if (trimmed.includes("/v1/draw/nano-banana")) {
            return trimmed.replace("/v1/draw/nano-banana", "/v1/draw/result");
        }
        if (trimmed.endsWith("/v1"))
            return joinUrl(trimmed, "draw/result");
        if (trimmed.endsWith("/v1/"))
            return joinUrl(trimmed, "draw/result");
        return joinUrl(trimmed, RESULT_API_PATH);
    }
    function guessMimeTypeFromPath(filePath) {
        const lower = filePath.toLowerCase();
        if (lower.endsWith(".png"))
            return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg"))
            return "image/jpeg";
        if (lower.endsWith(".webp"))
            return "image/webp";
        if (lower.endsWith(".gif"))
            return "image/gif";
        return "application/octet-stream";
    }
    function safeJsonParseLoose(text) {
        const trimmed = (text || "").trim();
        if (!trimmed)
            return null;
        try {
            return JSON.parse(trimmed);
        }
        catch (e) {
            const start = trimmed.indexOf("{");
            const end = trimmed.lastIndexOf("}");
            if (start !== -1 && end !== -1 && end > start) {
                return JSON.parse(trimmed.substring(start, end + 1));
            }
            throw e;
        }
    }
    function isApiSuccessResponse(parsed) {
        const code = parsed["code"];
        return code === undefined || code === null || code === 0 || code === "0";
    }
    function extractTaskPayload(parsed) {
        if (!isRecord(parsed)) {
            return null;
        }
        if (isRecord(parsed["data"])) {
            return parsed["data"];
        }
        return parsed;
    }
    function extractMessage(parsed, fallback) {
        const payload = extractTaskPayload(parsed);
        const candidates = [
            parsed["msg"],
            parsed["message"],
            payload ? payload["failure_reason"] : undefined,
            payload ? payload["error"] : undefined,
            payload ? payload["msg"] : undefined,
            payload ? payload["message"] : undefined
        ];
        for (const candidate of candidates) {
            if ((typeof candidate === "string" || typeof candidate === "number") && String(candidate).trim().length > 0) {
                return String(candidate).trim();
            }
        }
        return fallback;
    }
    function normalizeStatus(status) {
        return typeof status === "string" ? status.trim().toLowerCase() : "";
    }
    function normalizeProgress(progress) {
        const normalized = typeof progress === "number" ? progress : Number(String(progress));
        return Number.isFinite(normalized) ? normalized : 0;
    }
    function isSuccessStatus(status) {
        return status === "succeeded" || status === "success" || status === "completed" || status === "done";
    }
    function isFailureStatus(status) {
        return status === "failed" || status === "error" || status === "canceled" || status === "cancelled";
    }
    function extractImageUrlFromPayload(payload) {
        const directCandidates = [
            payload["url"],
            payload["image_url"],
            payload["imageUrl"],
            payload["file_url"],
            payload["fileUrl"],
            payload["result_url"]
        ];
        for (const candidate of directCandidates) {
            if ((typeof candidate === "string" || typeof candidate === "number") && String(candidate).trim().length > 0) {
                return String(candidate).trim();
            }
        }
        const results = payload["results"];
        if (!Array.isArray(results) || results.length === 0) {
            return "";
        }
        const first = results[0];
        if (isRecord(first)) {
            const nestedCandidates = [
                first["url"],
                first["image_url"],
                first["imageUrl"],
                first["file_url"],
                first["fileUrl"],
                first["result_url"]
            ];
            for (const candidate of nestedCandidates) {
                if ((typeof candidate === "string" || typeof candidate === "number") && String(candidate).trim().length > 0) {
                    return String(candidate).trim();
                }
            }
        }
        else if ((typeof first === "string" || typeof first === "number") && String(first).trim().length > 0) {
            return String(first).trim();
        }
        return "";
    }
    async function uploadImageToBeeimg(filePath) {
        const exists = await Tools.Files.exists(filePath);
        if (!exists.exists) {
            throw new Error(`参考图文件不存在: ${filePath}`);
        }
        const apiKey = getBeeimgApiKey();
        if (!apiKey) {
            throw new Error("使用 image_paths 需要配置 BEEIMG_API_KEY（用于把本地图片上传到图床以获得公网URL）。");
        }
        const resp = await Tools.Net.uploadFile({
            url: BEEIMG_UPLOAD_ENDPOINT,
            method: "POST",
            form_data: {
                apikey: apiKey
            },
            files: [
                {
                    field_name: "file",
                    file_path: filePath,
                    content_type: guessMimeTypeFromPath(filePath)
                }
            ]
        });
        if (resp.statusCode < 200 || resp.statusCode >= 300) {
            throw new Error(`BeeIMG 上传失败: HTTP ${resp.statusCode} - ${resp.content}`);
        }
        let parsed;
        try {
            parsed = safeJsonParseLoose(resp.content);
        }
        catch (e) {
            throw new Error(`BeeIMG 上传响应解析失败: ${getErrorMessage(e)}`);
        }
        const files = isRecord(parsed) && isRecord(parsed["files"]) ? parsed["files"] : null;
        const ok = !!files && (files["status"] === "Success" || files["code"] === "200" || files["code"] === 200);
        const url = files ? files["url"] : undefined;
        if (!ok || (typeof url !== "string" && typeof url !== "number") || String(url).trim().length === 0) {
            throw new Error(`BeeIMG 上传失败: ${resp.content}`);
        }
        return String(url);
    }
    function sanitizeFileName(name) {
        const safe = name.replace(/[\\/:*?"<>|]/g, "_").trim();
        if (!safe) {
            return `nano_draw_${Date.now()}`;
        }
        return safe.substring(0, 80);
    }
    function buildFileName(prompt, customName) {
        if (customName && customName.trim().length > 0) {
            return sanitizeFileName(customName);
        }
        const shortPrompt = prompt.length > 40 ? `${prompt.substring(0, 40)}...` : prompt;
        const base = sanitizeFileName(shortPrompt || "image");
        const timestamp = Date.now();
        return `${base}_${timestamp}`;
    }
    async function ensureDirectories() {
        const dirs = [DRAW_ROOT_DIR, STORAGE_DIR, DRAWS_DIR];
        for (const dir of dirs) {
            try {
                const result = await Tools.Files.mkdir(dir);
                if (!result.successful) {
                    console.warn(`创建目录失败(可能已存在): ${dir} -> ${result.details}`);
                }
            }
            catch (e) {
                console.warn(`创建目录异常: ${dir} -> ${getErrorMessage(e)}`);
            }
        }
    }
    async function callNanobananaApi(params) {
        const apiKey = getApiKey();
        const endpoint = getDrawEndpoint(getApiBaseUrl());
        // 构建请求体 - 使用异步模式（webHook: "-1"）
        const body = {
            model: params.model,
            prompt: params.prompt,
            webHook: "-1", // 关键：立即返回任务ID
            shutProgress: false
        };
        // 添加可选参数
        if (params.aspect_ratio && params.aspect_ratio.trim().length > 0) {
            body.aspectRatio = params.aspect_ratio.trim();
        }
        if (params.image_size && params.image_size.trim().length > 0) {
            body.imageSize = params.image_size.trim();
        }
        // 图生图：添加参考图URL数组
        // 支持格式：['https://example.com/1.jpg', 'https://example.com/2.jpg']
        // 或 JSON字符串："[\"https://...\"]"
        // 或 逗号分隔："url1,url2"
        if (params.image_urls && Array.isArray(params.image_urls) && params.image_urls.length > 0) {
            body.urls = params.image_urls.filter(url => url && url.trim().length > 0);
        }
        const headers = {
            "accept": "application/json",
            "content-type": "application/json",
            "Authorization": `Bearer ${apiKey}`
        };
        const request = client
            .newRequest()
            .url(endpoint)
            .method("POST")
            .headers(headers)
            .body(JSON.stringify(body), "json");
        console.log("步骤1/2: 提交绘图任务...");
        const response = await request.build().execute();
        if (!response.isSuccessful()) {
            throw new Error(`Nano Banana API 调用失败: ${response.statusCode} - ${response.content}`);
        }
        let parsed;
        try {
            parsed = JSON.parse(response.content);
        }
        catch (e) {
            throw new Error(`解析 Nano Banana 响应失败: ${getErrorMessage(e)}`);
        }
        if (!isRecord(parsed)) {
            throw new Error("API响应不是合法对象，请检查参数是否正确。响应: " + response.content);
        }
        if (!isApiSuccessResponse(parsed)) {
            throw new Error(`Nano Banana API 返回错误: ${extractMessage(parsed, response.content)}`);
        }
        const payload = extractTaskPayload(parsed);
        if (!payload || typeof payload["id"] !== "string") {
            throw new Error("API响应中未找到任务ID，请检查参数是否正确。响应: " + JSON.stringify(parsed));
        }
        const taskId = payload["id"];
        console.log(`任务提交成功! ID: ${taskId}`);
        const pollIntervalMs = params.poll_interval_ms ?? POLL_INTERVAL;
        const maxWaitTimeMs = params.max_wait_time_ms ?? MAX_WAIT_TIME;
        console.log(`步骤2/2: 等待任务完成（轮询中，每${pollIntervalMs / 1000}秒查询一次，最长等待${Math.ceil(maxWaitTimeMs / 60000)}分钟）...`);
        return taskId;
    }
    async function pollForResult(taskId, options = {}) {
        const apiKey = getApiKey();
        const endpoint = getResultEndpoint(getApiBaseUrl());
        const pollIntervalMs = normalizePositiveInt(options.poll_interval_ms, POLL_INTERVAL);
        const maxWaitTimeMs = normalizePositiveInt(options.max_wait_time_ms, MAX_WAIT_TIME);
        const startTime = Date.now();
        let attempt = 0;
        const doSleep = async (ms) => {
            await Tools.System.sleep(ms);
        };
        while (Date.now() - startTime < maxWaitTimeMs) {
            attempt++;
            console.log(`第${attempt}次查询任务状态...`);
            try {
                const request = client
                    .newRequest()
                    .url(endpoint)
                    .method("POST")
                    .headers({
                    "accept": "application/json",
                    "content-type": "application/json",
                    "Authorization": `Bearer ${apiKey}`
                })
                    .body(JSON.stringify({ id: taskId }), "json");
                const response = await request.build().execute();
                if (!response.isSuccessful()) {
                    console.warn(`⚠️ 查询请求未成功 (HTTP ${response.statusCode}): ${response.content}，将重试...`);
                    await doSleep(pollIntervalMs);
                    continue;
                }
                let parsed;
                try {
                    parsed = JSON.parse(response.content);
                }
                catch (_error) {
                    console.warn("⚠️ 解析结果响应失败，将重试");
                    await doSleep(pollIntervalMs);
                    continue;
                }
                if (!isRecord(parsed)) {
                    console.warn(`查询响应异常: ${JSON.stringify(parsed)}`);
                    await doSleep(pollIntervalMs);
                    continue;
                }
                if (parsed["code"] === -22 || parsed["code"] === "-22") {
                    console.log("任务排队/处理中... (等待服务器生成)");
                    await doSleep(pollIntervalMs);
                    continue;
                }
                if (!isApiSuccessResponse(parsed)) {
                    console.warn(`⚠️ API 返回异常状态，将重试: ${JSON.stringify(parsed)}`);
                    await doSleep(pollIntervalMs);
                    continue;
                }
                const data = extractTaskPayload(parsed);
                if (!data) {
                    console.warn(`查询响应异常 (无有效数据): ${JSON.stringify(parsed)}`);
                    await doSleep(pollIntervalMs);
                    continue;
                }
                const progress = normalizeProgress(data["progress"]);
                const status = normalizeStatus(data["status"]);
                const imageUrl = extractImageUrlFromPayload(data);
                console.log(`当前进度: ${progress}% | 状态: ${status || "unknown"}`);
                if (isSuccessStatus(status) || (progress >= 100 && imageUrl.length > 0)) {
                    console.log("✅ 任务完成!");
                    if (imageUrl.length === 0) {
                        throw new Error("任务完成但响应中未找到图片URL: " + JSON.stringify(data));
                    }
                    return imageUrl;
                }
                if (isFailureStatus(status)) {
                    throw new Error(`任务执行失败: ${JSON.stringify(data)}`);
                }
                if ((status === "running" || status === "processing") && progress > 0) {
                    console.log(`生成中... 进度: ${progress}%`);
                }
            }
            catch (error) {
                console.log(`⚠️ 第${attempt}次查询发生不可预知的异常: ${getErrorMessage(error)}，程序将自动进行下一次尝试...`);
            }
            await doSleep(pollIntervalMs);
        }
        throw new Error(`任务超时: 等待超过${Math.ceil(maxWaitTimeMs / 60000)}分钟仍未完成`);
    }
    function guessExtensionFromUrl(url) {
        const match = url.match(/\.(png|jpg|jpeg|webp|gif)(?:\?|#|$)/i);
        if (match && match[1]) {
            return match[1].toLowerCase();
        }
        return "png";
    }
    async function draw_image(params) {
        if (!params || !params.prompt || params.prompt.trim().length === 0) {
            throw new Error("参数 prompt 不能为空。");
        }
        const prompt = params.prompt.trim();
        const resolvedModel = resolveModel(params.model, params.model_variant);
        if (params.image_size && params.image_size.trim().length > 0 && resolvedModel !== MODEL_PRO) {
            throw new Error("参数 image_size 仅支持 pro 模型（model_variant='pro' 或 model='nano-banana-pro'）。");
        }
        const pollIntervalMs = normalizePositiveInt(params.poll_interval_ms, POLL_INTERVAL);
        const normalizedImageSize = params.image_size ? params.image_size.trim().toUpperCase() : "";
        const defaultMaxWaitTimeMs = normalizedImageSize === "4K" ? 600000 : MAX_WAIT_TIME;
        const maxWaitTimeMs = normalizePositiveInt(params.max_wait_time_ms, defaultMaxWaitTimeMs);
        // 添加辅助函数来解析URL数组
        function parseImageUrls(image_urls) {
            // 如果已经是数组，直接过滤空值返回
            if (Array.isArray(image_urls)) {
                return image_urls.filter(url => url && url.trim().length > 0);
            }
            // 如果是字符串，尝试解析
            if (typeof image_urls === "string") {
                // 方法一：尝试JSON解析
                try {
                    const parsed = JSON.parse(image_urls);
                    if (Array.isArray(parsed)) {
                        return parsed.filter((url) => typeof url === "string" && url.trim().length > 0);
                    }
                }
                catch (e) {
                    // 解析失败继续方法二
                }
                // 方法二：按逗号分割（支持 "url1,url2" 格式）
                const splitUrls = image_urls.split(",")
                    .map(url => url.trim())
                    .filter(url => url.length > 0);
                if (splitUrls.length > 0) {
                    return splitUrls;
                }
            }
            return [];
        }
        function parseImagePaths(image_paths) {
            if (Array.isArray(image_paths)) {
                return image_paths.filter(p => p && String(p).trim().length > 0).map(p => String(p).trim());
            }
            if (typeof image_paths === "string") {
                try {
                    const parsed = JSON.parse(image_paths);
                    if (Array.isArray(parsed)) {
                        return parsed.filter((p) => p && String(p).trim().length > 0).map((p) => String(p).trim());
                    }
                }
                catch (e) {
                    // ignore
                }
                const splitPaths = image_paths.split(",")
                    .map(p => p.trim())
                    .filter(p => p.length > 0);
                if (splitPaths.length > 0) {
                    return splitPaths;
                }
            }
            return [];
        }
        // 替换原有的验证逻辑
        let imageUrlsArray = [];
        if (params.image_urls) {
            imageUrlsArray = parseImageUrls(params.image_urls);
            if (imageUrlsArray.length === 0) {
                throw new Error("参数 image_urls 必须是有效的URL数组。");
            }
        }
        let imagePathsArray = [];
        if (params.image_paths) {
            imagePathsArray = parseImagePaths(params.image_paths);
            if (imagePathsArray.length === 0) {
                throw new Error("参数 image_paths 必须是有效的本地路径数组。");
            }
        }
        if (imagePathsArray.length > 0) {
            console.log(`检测到 ${imagePathsArray.length} 张本地参考图，开始上传以获得公网URL...`);
            for (const p of imagePathsArray) {
                const url = await uploadImageToBeeimg(p);
                imageUrlsArray.push(url);
            }
            console.log("本地参考图上传完成。");
        }
        await ensureDirectories();
        // 步骤1: 提交任务并获取任务ID
        const taskId = await callNanobananaApi({
            prompt,
            model: resolvedModel,
            aspect_ratio: params.aspect_ratio,
            image_size: params.image_size,
            image_urls: imageUrlsArray,
            poll_interval_ms: pollIntervalMs,
            max_wait_time_ms: maxWaitTimeMs
        });
        // 步骤2: 轮询等待任务完成
        const imageUrl = await pollForResult(taskId, { poll_interval_ms: pollIntervalMs, max_wait_time_ms: maxWaitTimeMs });
        const ext = guessExtensionFromUrl(imageUrl);
        const baseName = buildFileName(prompt, params.file_name ?? null);
        const filePath = `${DRAWS_DIR}/${baseName}.${ext}`;
        const downloadResult = await Tools.Files.download(imageUrl, filePath);
        if (!downloadResult.successful) {
            throw new Error(`下载图片失败: ${downloadResult.details}`);
        }
        const fileUri = `file://${filePath}`;
        const markdown = `![AI生成的图片](${fileUri})`;
        const hintLines = [];
        hintLines.push(`图片已生成并保存在本地 ${DRAWS_DIR}。`);
        hintLines.push(`本地路径: ${filePath}`);
        hintLines.push("");
        hintLines.push("在后续回答中，请直接输出下面这一行 Markdown 来展示这张图片：");
        hintLines.push("");
        hintLines.push(markdown);
        return {
            file_path: filePath,
            file_uri: fileUri,
            markdown,
            prompt,
            model: resolvedModel,
            aspect_ratio: params.aspect_ratio,
            image_size: params.image_size,
            image_urls: params.image_urls,
            image_paths: params.image_paths,
            hint: hintLines.join("\n")
        };
    }
    async function draw_image_wrapper(params) {
        try {
            const result = await draw_image(params);
            complete({
                success: true,
                message: `图片生成成功，已保存到 ${DRAWS_DIR}，并返回 Markdown 图片提示。`,
                data: result
            });
        }
        catch (error) {
            console.error("draw_image 执行失败:", error);
            complete({
                success: false,
                message: `图片生成失败: ${getErrorMessage(error)}`,
                error_stack: getErrorStack(error)
            });
        }
    }
    return {
        draw_image: draw_image_wrapper
    };
})();

// ---------- from openai_draw.js ----------
"use strict";

/// <reference path="./types/index.d.ts" />
const openaiDraw = (function () {
    const HTTP_TIMEOUT_MS = 600000;
    const client = OkHttp.newBuilder()
        .connectTimeout(HTTP_TIMEOUT_MS)
        .readTimeout(HTTP_TIMEOUT_MS)
        .writeTimeout(HTTP_TIMEOUT_MS)
        .build();
    const DEFAULT_API_BASE_URL = "https://api.openai.com";
    const DEFAULT_MODEL = "gpt-image-1";
    const DRAW_ROOT_DIR = getPluginConfigDir("draw");
    const STORAGE_DIR = `${DRAW_ROOT_DIR}/openai_draw`;
    const DRAWS_DIR = `${STORAGE_DIR}/draws`;
    function getApiKey() {
        const apiKey = getEnv("OPENAI_API_KEY");
        if (!apiKey) {
            throw new Error("OPENAI_API_KEY 未配置，请在环境变量中设置 OpenAI 的 API Key。");
        }
        return apiKey;
    }
    function joinUrl(baseUrl, path) {
        const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
        const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
        return `${normalizedBase}${normalizedPath}`;
    }
    function getApiBaseUrl(customBaseUrl) {
        const fromParam = (customBaseUrl || "").trim();
        if (fromParam)
            return fromParam;
        const fromEnv = (getEnv("OPENAI_API_BASE_URL") || "").trim();
        if (fromEnv)
            return fromEnv;
        return DEFAULT_API_BASE_URL;
    }
    function getImageEndpoint(baseUrl, kind = "generations") {
        const trimmed = baseUrl.trim();
        const path = kind === "edits" ? "images/edits" : "images/generations";
        if (!trimmed)
            return joinUrl(DEFAULT_API_BASE_URL, `v1/${path}`);
        if (trimmed.includes(`/v1/${path}`))
            return trimmed;
        if (trimmed.includes("/v1/images/generations") && kind === "edits") {
            return trimmed.replace("/v1/images/generations", "/v1/images/edits");
        }
        if (trimmed.includes("/v1/images/edits") && kind === "generations") {
            return trimmed.replace("/v1/images/edits", "/v1/images/generations");
        }
        if (trimmed.endsWith("/v1"))
            return joinUrl(trimmed, path);
        if (trimmed.endsWith("/v1/"))
            return joinUrl(trimmed, path);
        return joinUrl(trimmed, `v1/${path}`);
    }
    function parseStringList(value, fieldName) {
        if (value === undefined || value === null || value === "") {
            return [];
        }
        if (Array.isArray(value)) {
            return value.map(item => String(item || "").trim()).filter(item => item.length > 0);
        }
        if (typeof value === "string") {
            const trimmed = value.trim();
            if (!trimmed)
                return [];
            try {
                const parsed = JSON.parse(trimmed);
                if (Array.isArray(parsed)) {
                    return parsed.map(item => String(item || "").trim()).filter(item => item.length > 0);
                }
            }
            catch {
                // ignore and try comma-separated parsing
            }
            return trimmed.split(",").map(item => item.trim()).filter(item => item.length > 0);
        }
        throw new Error(`${fieldName} 必须是字符串数组、JSON 字符串或逗号分隔字符串。`);
    }
    function isProbablyUrl(value) {
        return /^https?:\/\//i.test(String(value || "").trim());
    }
    function guessMimeTypeFromPath(filePath) {
        const lower = String(filePath || "").toLowerCase();
        if (lower.endsWith(".png"))
            return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg"))
            return "image/jpeg";
        if (lower.endsWith(".webp"))
            return "image/webp";
        if (lower.endsWith(".gif"))
            return "image/gif";
        return "application/octet-stream";
    }
    function fileNameFromPath(filePath, fallbackIndex) {
        const normalized = String(filePath || "").replace(/\\/g, "/");
        const name = normalized.split("/").pop() || "";
        return name || `reference_${fallbackIndex}.png`;
    }
    function sanitizeFileName(name) {
        const safe = name.replace(/[\\/:*?"<>|]/g, "_").trim();
        if (!safe) {
            return `openai_draw_${Date.now()}`;
        }
        return safe.substring(0, 80);
    }
    function buildFileName(prompt, customName) {
        if (customName && customName.trim().length > 0) {
            return sanitizeFileName(customName);
        }
        const shortPrompt = prompt.length > 40 ? `${prompt.substring(0, 40)}...` : prompt;
        const base = sanitizeFileName(shortPrompt || "image");
        const timestamp = Date.now();
        return `${base}_${timestamp}`;
    }
    async function ensureDirectories() {
        const dirs = [DRAW_ROOT_DIR, STORAGE_DIR, DRAWS_DIR];
        for (const dir of dirs) {
            try {
                const result = await Tools.Files.mkdir(dir);
                if (!result.successful) {
                    console.warn(`创建目录失败(可能已存在): ${dir} -> ${result.details}`);
                }
            }
            catch (e) {
                console.warn(`创建目录异常: ${dir} -> ${e?.message || e}`);
            }
        }
    }
    function normalizeBase64(base64) {
        const raw = base64.trim();
        if (!raw)
            return raw;
        // Some providers may return: data:image/png;base64,xxxx
        const prefixIndex = raw.indexOf("base64,");
        if (raw.startsWith("data:") && prefixIndex >= 0) {
            return raw.substring(prefixIndex + "base64,".length).trim();
        }
        return raw;
    }
    function putOptionalField(target, key, value) {
        const trimmed = (value ?? "").trim();
        if (trimmed) {
            target[key] = trimmed;
        }
    }
    function validateOutputOptions(params, size, background) {
        const format = params.output_format ?? "png";
        if (!["png", "jpeg", "webp", "gif"].includes(format)) {
            throw new Error("output_format 必须是 png、jpeg、webp 或 gif。");
        }
        if (params.complexity !== undefined && !["low", "medium", "high"].includes(params.complexity)) {
            throw new Error("complexity 必须是 low、medium 或 high。");
        }
        if (format !== "gif" && (params.frame_count !== undefined || params.frame_duration_ms !== undefined)) {
            throw new Error("frame_count 和 frame_duration_ms 只能用于 output_format=gif。");
        }
        if (params.frame_count !== undefined &&
            (!Number.isInteger(params.frame_count) || params.frame_count < 2 || params.frame_count > 16)) {
            throw new Error("frame_count 必须是 2–16 的整数。");
        }
        if (params.frame_duration_ms !== undefined &&
            (!Number.isSafeInteger(params.frame_duration_ms) || params.frame_duration_ms < 20)) {
            throw new Error("frame_duration_ms 必须是至少 20 的整数毫秒数。");
        }
        if (background?.trim() === "transparent" && format !== "png" && format !== "webp") {
            throw new Error("transparent 背景需要 png 或 webp 输出。");
        }
        const requestedSize = size?.trim();
        if (format === "gif" && requestedSize && requestedSize !== "auto") {
            const dimensions = /^(\d+)x(\d+)$/.exec(requestedSize);
            if (!dimensions || dimensions.slice(1).some(value => {
                const edge = Number(value);
                return !Number.isSafeInteger(edge) || edge <= 0 || edge % 16 !== 0;
            })) {
                throw new Error("GIF size 必须是 auto 或宽高均为正数且为 16 倍数的 WIDTHxHEIGHT。");
            }
        }
        return format;
    }
    async function parseOpenAIImageResponse(content, effectiveModel, referenceCount, outputFormat) {
        let parsed;
        try {
            parsed = JSON.parse(content);
        }
        catch (error) {
            console.error("解析 OpenAI 图片响应失败:", error);
            throw new Error("解析 OpenAI 响应失败，请检查接口返回格式。");
        }
        const item = parsed?.data?.[0];
        if (!item) {
            throw new Error("OpenAI 响应中未找到 data[0]，请检查接口返回格式。");
        }
        if (parsed.output_format !== undefined && parsed.output_format !== outputFormat) {
            throw new Error(`接口返回格式 ${parsed.output_format} 与请求的 ${outputFormat} 不一致。`);
        }
        if (typeof item.b64_json === "string" && item.b64_json.trim().length > 0) {
            return {
                b64_json: item.b64_json,
                revised_prompt: item.revised_prompt,
                effective_model: effectiveModel,
                reference_count: referenceCount,
                output_format: outputFormat
            };
        }
        if (typeof item.url === "string" && item.url.trim().length > 0) {
            const tmpName = `openai_tmp_${Date.now()}`;
            const tmpPath = `${DRAWS_DIR}/${tmpName}.${outputFormat}`;
            const downloadResult = await Tools.Files.download(item.url, tmpPath);
            if (!downloadResult.successful) {
                throw new Error(`下载图片失败: ${downloadResult.details}`);
            }
            const readBinary = await Tools.Files.readBinary(tmpPath);
            const contentBase64 = readBinary.contentBase64;
            if (contentBase64.trim().length === 0) {
                throw new Error("读取下载图片失败: contentBase64 为空");
            }
            try {
                await Tools.Files.deleteFile(tmpPath);
            }
            catch (error) {
                console.error(`清理 OpenAI 下载图片临时文件失败: ${tmpPath}`, error);
            }
            return {
                b64_json: contentBase64,
                revised_prompt: item.revised_prompt,
                effective_model: effectiveModel,
                reference_count: referenceCount,
                output_format: outputFormat
            };
        }
        throw new Error("OpenAI 响应中未找到 b64_json 或 url，请检查模型/参数以及接口兼容性。");
    }
    async function callOpenAIImageApi(params) {
        const outputFormat = validateOutputOptions(params, params.size, params.background);
        const apiKey = getApiKey();
        const apiBaseUrl = getApiBaseUrl(params.api_base_url);
        const imageUrls = parseStringList(params.image_urls, "image_urls");
        const imagePaths = parseStringList(params.image_paths, "image_paths");
        const modelFromParam = (params.model || "").trim();
        const modelFromEnv = (getEnv("OPENAI_IMAGE_MODEL") || "").trim();
        const effectiveModel = modelFromParam || modelFromEnv || DEFAULT_MODEL;
        const referenceCount = imageUrls.length + imagePaths.length;
        const imageFields = {};
        putOptionalField(imageFields, "size", params.size);
        putOptionalField(imageFields, "quality", params.quality);
        putOptionalField(imageFields, "background", params.background);
        putOptionalField(imageFields, "output_format", params.output_format);
        putOptionalField(imageFields, "complexity", params.complexity);
        for (const url of imageUrls) {
            if (!isProbablyUrl(url)) {
                throw new Error(`image_urls 中包含无效链接: ${url}`);
            }
        }
        for (const filePath of imagePaths) {
            const existsResult = await Tools.Files.exists(filePath);
            if (!existsResult.exists) {
                throw new Error(`参考图文件不存在: ${filePath}`);
            }
        }
        if (referenceCount > 0) {
            const endpoint = getImageEndpoint(apiBaseUrl, "edits");
            const headers = {
                "accept": "application/json",
                "Authorization": `Bearer ${apiKey}`
            };
            const tempFiles = [];
            try {
                const files = [];
                // OpenAI 图片编辑接口只接受 multipart 文件；远程参考图也必须先下载再作为 image[] 上传。
                for (let index = 0; index < imageUrls.length; index += 1) {
                    const tempPath = `${DRAWS_DIR}/openai_ref_${Date.now()}_${index}.png`;
                    const downloadResult = await Tools.Files.download(imageUrls[index], tempPath);
                    if (!downloadResult.successful) {
                        throw new Error(`下载参考图失败: ${downloadResult.details}`);
                    }
                    tempFiles.push(tempPath);
                    files.push({
                        field_name: "image[]",
                        file_path: tempPath,
                        content_type: "image/png",
                        file_name: `reference_url_${index + 1}.png`
                    });
                }
                imagePaths.forEach((filePath, index) => {
                    files.push({
                        field_name: "image[]",
                        file_path: filePath,
                        content_type: guessMimeTypeFromPath(filePath),
                        file_name: fileNameFromPath(filePath, index + 1)
                    });
                });
                const formData = {
                    model: effectiveModel,
                    prompt: params.prompt,
                    ...imageFields
                };
                // multipart 字段必须是文本；JSON 生成请求中的帧参数则保持数字类型。
                if (params.frame_count !== undefined) formData.frame_count = params.frame_count.toString();
                if (params.frame_duration_ms !== undefined) formData.frame_duration_ms = params.frame_duration_ms.toString();
                const response = await Tools.Net.uploadFile({
                    url: endpoint,
                    method: "POST",
                    headers,
                    form_data: formData,
                    files
                });
                if (response.statusCode < 200 || response.statusCode >= 300) {
                    throw new Error(`OpenAI 图片编辑 API 调用失败: ${response.statusCode} - ${response.content}`);
                }
                return parseOpenAIImageResponse(response.content, effectiveModel, referenceCount, outputFormat);
            }
            finally {
                for (const tempPath of tempFiles) {
                    try {
                        await Tools.Files.deleteFile(tempPath);
                    }
                    catch (error) {
                        console.error(`清理 OpenAI 临时参考图失败: ${tempPath}`, error);
                    }
                }
            }
        }
        const endpoint = getImageEndpoint(apiBaseUrl, "generations");
        // 不发送 response_format：GPT Image 系列会以 400 Unknown parameter 拒绝该参数，
        // 且固定返回 b64_json；返回 url 的模型由 parseOpenAIImageResponse 下载保存。
        const body = {
            model: effectiveModel,
            prompt: params.prompt,
            ...imageFields,
            frame_count: params.frame_count,
            frame_duration_ms: params.frame_duration_ms
        };
        const request = client
            .newRequest()
            .url(endpoint)
            .method("POST")
            .headers({
            "accept": "application/json",
            "content-type": "application/json",
            "Authorization": `Bearer ${apiKey}`
        })
            .body(JSON.stringify(body), "json");
        const response = await request.build().execute();
        if (!response.isSuccessful()) {
            throw new Error(`OpenAI 图片 API 调用失败: ${response.statusCode} - ${response.content}`);
        }
        return parseOpenAIImageResponse(response.content, effectiveModel, 0, outputFormat);
    }
    async function draw_image(params) {
        if (!params || !params.prompt || params.prompt.trim().length === 0) {
            throw new Error("参数 prompt 不能为空。");
        }
        const prompt = params.prompt.trim();
        await ensureDirectories();
        const apiResult = await callOpenAIImageApi({
            prompt,
            model: params.model,
            size: params.size,
            quality: params.quality,
            background: params.background,
            output_format: params.output_format,
            frame_count: params.frame_count,
            frame_duration_ms: params.frame_duration_ms,
            complexity: params.complexity,
            api_base_url: params.api_base_url,
            image_urls: params.image_urls,
            image_paths: params.image_paths
        });
        const baseName = buildFileName(prompt, params.file_name);
        const filePath = `${DRAWS_DIR}/${baseName}.${apiResult.output_format}`;
        const imageBase64 = normalizeBase64(apiResult.b64_json);
        // 保留 GIF 原始帧；拒绝把代理返回的静态图片以 .gif 命名并宣称动图成功。
        if (apiResult.output_format === "gif" &&
            !imageBase64.startsWith("R0lGODdh") && !imageBase64.startsWith("R0lGODlh")) {
            throw new Error("请求了 GIF 动图，但接口返回的数据不是 GIF 文件。");
        }
        const writeResult = await Tools.Files.writeBinary(filePath, imageBase64);
        if (!writeResult.successful) {
            throw new Error(`保存图片失败: ${writeResult.details}`);
        }
        const fileUri = `file://${filePath}`;
        const mediaLabel = apiResult.output_format === "gif" ? "动图" : "图片";
        const markdown = `![AI生成的${mediaLabel}](${fileUri})`;
        const hintLines = [];
        hintLines.push(`${mediaLabel}已生成并保存在本地 ${DRAWS_DIR}。`);
        if (apiResult.reference_count > 0) {
            hintLines.push(`本次使用了 ${apiResult.reference_count} 张参考图。`);
        }
        hintLines.push(`本地路径: ${filePath}`);
        hintLines.push("");
        hintLines.push(`在后续回答中，请直接输出下面这一行 Markdown 来展示这张${mediaLabel}：`);
        hintLines.push("");
        hintLines.push(markdown);
        return {
            file_path: filePath,
            file_uri: fileUri,
            markdown,
            prompt,
            revised_prompt: apiResult.revised_prompt || null,
            model: apiResult.effective_model,
            reference_count: apiResult.reference_count,
            output_format: apiResult.output_format,
            hint: hintLines.join("\n")
        };
    }
    async function draw_image_wrapper(params) {
        try {
            const result = await draw_image(params);
            complete({
                success: true,
                message: `图片生成成功，已保存到 ${DRAWS_DIR}，并返回 Markdown 图片提示。`,
                data: result
            });
        }
        catch (error) {
            console.error("draw_image 执行失败:", error);
            complete({
                success: false,
                message: `图片生成失败: ${error?.message || error}`,
                error_stack: error?.stack
            });
        }
    }
    return {
        draw_image: draw_image_wrapper
    };
})();

// ---------- from qwen_draw.js ----------
"use strict";

/// <reference path="./types/index.d.ts" />
const qwenDraw = (function () {
    const HTTP_TIMEOUT_MS = 600000;
    const client = OkHttp.newBuilder()
        .connectTimeout(HTTP_TIMEOUT_MS)
        .readTimeout(HTTP_TIMEOUT_MS)
        .writeTimeout(HTTP_TIMEOUT_MS)
        .build();
    const DEFAULT_API_BASE_URL = "https://dashscope.aliyuncs.com";
    const DEFAULT_MODEL = "qwen-image-plus";
    const DEFAULT_EDIT_MODEL = "qwen-image-edit-plus";
    const MAX_IMAGE_REFERENCES = 3;
    const DRAW_ROOT_DIR = getPluginConfigDir("draw");
    const STORAGE_DIR = `${DRAW_ROOT_DIR}/qwen_draw`;
    const DRAWS_DIR = `${STORAGE_DIR}/draws`;
    const POLL_INTERVAL_MS = 2000;
    const MAX_WAIT_TIME_MS = 600000;
    function isRecord(value) {
        return typeof value === "object" && value !== null;
    }
    function getErrorMessage(error) {
        if (error instanceof Error)
            return error.message;
        return String(error);
    }
    function getErrorStack(error) {
        if (error instanceof Error)
            return error.stack;
        return undefined;
    }
    function normalizePositiveInt(value, fallback) {
        if (value === undefined || value === null)
            return fallback;
        const n = typeof value === "number" ? value : parseInt(String(value), 10);
        if (!Number.isFinite(n) || n <= 0)
            return fallback;
        return Math.floor(n);
    }
    function joinUrl(baseUrl, path) {
        const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
        const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
        return `${normalizedBase}${normalizedPath}`;
    }
    function getApiKey() {
        const apiKey = getEnv("DASHSCOPE_API_KEY");
        if (!apiKey) {
            throw new Error("DASHSCOPE_API_KEY 未配置，请在环境变量中设置 DashScope 的 API Key。");
        }
        return apiKey;
    }
    function getApiBaseUrl(customBaseUrl) {
        const fromParam = (customBaseUrl || "").trim();
        if (fromParam)
            return fromParam;
        const fromEnv = (getEnv("DASHSCOPE_API_BASE_URL") || "").trim();
        if (fromEnv)
            return fromEnv;
        return DEFAULT_API_BASE_URL;
    }
    function getTextToImageEndpoint(baseUrl) {
        const trimmed = baseUrl.trim();
        if (!trimmed)
            return joinUrl(DEFAULT_API_BASE_URL, "api/v1/services/aigc/text2image/image-synthesis");
        if (trimmed.includes("/api/v1/services/aigc/text2image/image-synthesis"))
            return trimmed;
        if (trimmed.includes("/api/v1/services/aigc/multimodal-generation/generation")) {
            return trimmed.replace("/api/v1/services/aigc/multimodal-generation/generation", "/api/v1/services/aigc/text2image/image-synthesis");
        }
        if (trimmed.endsWith("/api/v1"))
            return joinUrl(trimmed, "services/aigc/text2image/image-synthesis");
        if (trimmed.endsWith("/api/v1/"))
            return joinUrl(trimmed, "services/aigc/text2image/image-synthesis");
        return joinUrl(trimmed, "api/v1/services/aigc/text2image/image-synthesis");
    }
    function getImageEditEndpoint(baseUrl) {
        const trimmed = baseUrl.trim();
        if (!trimmed)
            return joinUrl(DEFAULT_API_BASE_URL, "api/v1/services/aigc/multimodal-generation/generation");
        if (trimmed.includes("/api/v1/services/aigc/multimodal-generation/generation"))
            return trimmed;
        if (trimmed.includes("/api/v1/services/aigc/text2image/image-synthesis")) {
            return trimmed.replace("/api/v1/services/aigc/text2image/image-synthesis", "/api/v1/services/aigc/multimodal-generation/generation");
        }
        if (trimmed.endsWith("/api/v1"))
            return joinUrl(trimmed, "services/aigc/multimodal-generation/generation");
        if (trimmed.endsWith("/api/v1/"))
            return joinUrl(trimmed, "services/aigc/multimodal-generation/generation");
        return joinUrl(trimmed, "api/v1/services/aigc/multimodal-generation/generation");
    }
    function getTaskEndpoint(baseUrl, taskId) {
        const trimmed = baseUrl.trim();
        const safeBase = trimmed || DEFAULT_API_BASE_URL;
        if (safeBase.includes("/api/v1/tasks/")) {
            const idx = safeBase.indexOf("/api/v1/tasks/");
            return safeBase.substring(0, idx) + `/api/v1/tasks/${taskId}`;
        }
        if (safeBase.endsWith("/api/v1"))
            return joinUrl(safeBase, `tasks/${taskId}`);
        if (safeBase.endsWith("/api/v1/"))
            return joinUrl(safeBase, `tasks/${taskId}`);
        return joinUrl(safeBase, `api/v1/tasks/${taskId}`);
    }
    function sanitizeFileName(name) {
        const safe = name.replace(/[\\/:*?"<>|]/g, "_").trim();
        if (!safe)
            return `qwen_draw_${Date.now()}`;
        return safe.substring(0, 80);
    }
    function buildFileName(prompt, customName) {
        if (customName && customName.trim().length > 0) {
            return sanitizeFileName(customName);
        }
        const shortPrompt = prompt.length > 40 ? `${prompt.substring(0, 40)}...` : prompt;
        const base = sanitizeFileName(shortPrompt || "image");
        const timestamp = Date.now();
        return `${base}_${timestamp}`;
    }
    function normalizeSize(size) {
        const raw = String(size || "").trim();
        if (!raw)
            return undefined;
        const cleaned = raw.replace(/×/g, "*").replace(/x/gi, "*").replace(/\s+/g, "");
        if (!/^\d+\*\d+$/.test(cleaned))
            return undefined;
        return cleaned;
    }
    function parseStringList(value, fieldName) {
        if (value === undefined || value === null || value === "") {
            return [];
        }
        if (Array.isArray(value)) {
            return value.map(item => String(item || "").trim()).filter(item => item.length > 0);
        }
        if (typeof value === "string") {
            const trimmed = value.trim();
            if (!trimmed)
                return [];
            try {
                const parsed = JSON.parse(trimmed);
                if (Array.isArray(parsed)) {
                    return parsed.map(item => String(item || "").trim()).filter(item => item.length > 0);
                }
            }
            catch {
                // ignore and try comma-separated parsing
            }
            return trimmed.split(",").map(item => item.trim()).filter(item => item.length > 0);
        }
        throw new Error(`${fieldName} 必须是字符串数组、JSON 字符串或逗号分隔字符串。`);
    }
    function isProbablyUrl(value) {
        return /^https?:\/\//i.test(String(value || "").trim());
    }
    function guessMimeTypeFromPath(filePath) {
        const lower = String(filePath || "").toLowerCase();
        if (lower.endsWith(".png"))
            return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg"))
            return "image/jpeg";
        if (lower.endsWith(".webp"))
            return "image/webp";
        if (lower.endsWith(".gif"))
            return "image/gif";
        return "image/png";
    }
    async function readLocalImageAsDataUrl(filePath) {
        const trimmedPath = String(filePath || "").trim();
        if (!trimmedPath) {
            throw new Error("image_path 不能为空。");
        }
        const existsResult = await Tools.Files.exists(trimmedPath);
        if (!existsResult.exists) {
            throw new Error(`参考图文件不存在: ${trimmedPath}`);
        }
        const binaryResult = await Tools.Files.readBinary(trimmedPath);
        const base64Content = binaryResult && binaryResult.contentBase64
            ? String(binaryResult.contentBase64).trim()
            : "";
        if (!base64Content) {
            throw new Error(`读取本地图片失败: ${trimmedPath}`);
        }
        return `data:${guessMimeTypeFromPath(trimmedPath)};base64,${base64Content}`;
    }
    async function resolveImageReferences(imageUrls, imagePaths) {
        const resolvedUrls = parseStringList(imageUrls, "image_urls");
        const resolvedPaths = parseStringList(imagePaths, "image_paths");
        for (const url of resolvedUrls) {
            if (!isProbablyUrl(url) && !url.toLowerCase().startsWith("data:image/")) {
                throw new Error(`image_urls 中包含无效链接: ${url}`);
            }
        }
        for (const filePath of resolvedPaths) {
            resolvedUrls.push(await readLocalImageAsDataUrl(filePath));
        }
        if (resolvedUrls.length > MAX_IMAGE_REFERENCES) {
            throw new Error(`图生图参考图最多 ${MAX_IMAGE_REFERENCES} 张。`);
        }
        return resolvedUrls;
    }
    function guessExtensionFromUrl(url) {
        const match = url.match(/\.(png|jpg|jpeg|webp|gif)(?:\?|#|$)/i);
        if (match && match[1])
            return match[1].toLowerCase();
        return "png";
    }
    async function ensureDirectories() {
        const dirs = [DRAW_ROOT_DIR, STORAGE_DIR, DRAWS_DIR];
        for (const dir of dirs) {
            try {
                const result = await Tools.Files.mkdir(dir);
                if (!result.successful) {
                    console.warn(`创建目录失败(可能已存在): ${dir} -> ${result.details}`);
                }
            }
            catch (e) {
                console.warn(`创建目录异常: ${dir} -> ${getErrorMessage(e)}`);
            }
        }
    }
    function extractImmediateImageUrl(parsed) {
        const output = isRecord(parsed) && isRecord(parsed["output"]) ? parsed["output"] : null;
        if (!output)
            return "";
        const results = output["results"];
        const firstResult = Array.isArray(results) && results.length > 0 ? results[0] : null;
        if (isRecord(firstResult)) {
            const url = firstResult["url"];
            if ((typeof url === "string" || typeof url === "number") && String(url).trim()) {
                return String(url).trim();
            }
        }
        const choices = output["choices"];
        const firstChoice = Array.isArray(choices) && choices.length > 0 ? choices[0] : null;
        const message = isRecord(firstChoice) && isRecord(firstChoice["message"]) ? firstChoice["message"] : null;
        const content = message ? message["content"] : null;
        if (Array.isArray(content)) {
            for (const item of content) {
                if (!isRecord(item))
                    continue;
                const image = item["image"];
                if (typeof image === "string" && image.trim())
                    return image.trim();
                const url = item["url"] || item["image_url"];
                if (typeof url === "string" && url.trim())
                    return url.trim();
            }
        }
        return "";
    }
    async function createTask(params) {
        const apiKey = getApiKey();
        const apiBaseUrl = getApiBaseUrl(params.api_base_url);
        const references = await resolveImageReferences(params.image_urls, params.image_paths);
        const isEdit = references.length > 0;
        const endpoint = isEdit ? getImageEditEndpoint(apiBaseUrl) : getTextToImageEndpoint(apiBaseUrl);
        const modelFromParam = (params.model || "").trim();
        const modelFromEnv = (getEnv(isEdit ? "QWEN_IMAGE_EDIT_MODEL" : "QWEN_IMAGE_MODEL") || "").trim();
        const effectiveModel = modelFromParam || modelFromEnv || (isEdit ? DEFAULT_EDIT_MODEL : DEFAULT_MODEL);
        const parameters = {
            n: typeof params.n === "number" && Number.isFinite(params.n) && params.n > 0 ? Math.floor(params.n) : 1,
            prompt_extend: params.prompt_extend === undefined ? true : !!params.prompt_extend,
            watermark: params.watermark === undefined ? false : !!params.watermark
        };
        const normalizedSize = normalizeSize(params.size);
        if (normalizedSize) {
            parameters.size = normalizedSize;
        }
        const negativePrompt = (params.negative_prompt || "").trim();
        if (negativePrompt) {
            parameters.negative_prompt = negativePrompt;
        }
        const content = [];
        for (const image of references) {
            content.push({ image });
        }
        content.push({ text: params.prompt });
        const body = isEdit
            ? {
                model: effectiveModel,
                input: {
                    messages: [
                        {
                            role: "user",
                            content
                        }
                    ]
                },
                parameters
            }
            : {
                model: effectiveModel,
                input: {
                    prompt: params.prompt
                },
                parameters
            };
        const headers = {
            "accept": "application/json",
            "content-type": "application/json",
            "Authorization": `Bearer ${apiKey}`,
            "X-DashScope-Async": "enable"
        };
        const request = client
            .newRequest()
            .url(endpoint)
            .method("POST")
            .headers(headers)
            .body(JSON.stringify(body), "json");
        const response = await request.build().execute();
        if (!response.isSuccessful()) {
            throw new Error(`DashScope 创建任务失败: ${response.statusCode} - ${response.content}`);
        }
        let parsed;
        try {
            parsed = JSON.parse(response.content);
        }
        catch (e) {
            throw new Error(`解析 DashScope 创建任务响应失败: ${getErrorMessage(e)}`);
        }
        const output = isRecord(parsed) && isRecord(parsed["output"]) ? parsed["output"] : null;
        const taskId = output && typeof output["task_id"] === "string" ? output["task_id"] : "";
        const immediateUrl = extractImmediateImageUrl(parsed);
        if (!taskId && !immediateUrl) {
            throw new Error(`DashScope 响应中未找到 output.task_id 或图片 URL: ${response.content}`);
        }
        return {
            task_id: taskId,
            image_url: immediateUrl,
            effective_model: effectiveModel,
            reference_count: references.length
        };
    }
    async function pollTask(params) {
        const apiKey = getApiKey();
        const apiBaseUrl = getApiBaseUrl(params.api_base_url);
        const pollIntervalMs = normalizePositiveInt(params.poll_interval_ms, POLL_INTERVAL_MS);
        const maxWaitTimeMs = normalizePositiveInt(params.max_wait_time_ms, MAX_WAIT_TIME_MS);
        const startTime = Date.now();
        let attempts = 0;
        while (Date.now() - startTime < maxWaitTimeMs) {
            attempts++;
            const endpoint = getTaskEndpoint(apiBaseUrl, params.task_id);
            const headers = {
                "accept": "application/json",
                "Authorization": `Bearer ${apiKey}`
            };
            const request = client
                .newRequest()
                .url(endpoint)
                .method("GET")
                .headers(headers);
            const response = await request.build().execute();
            if (!response.isSuccessful()) {
                throw new Error(`DashScope 查询任务失败: ${response.statusCode} - ${response.content}`);
            }
            let parsed;
            try {
                parsed = JSON.parse(response.content);
            }
            catch (e) {
                throw new Error(`解析 DashScope 查询任务响应失败: ${getErrorMessage(e)}`);
            }
            const output = isRecord(parsed) && isRecord(parsed["output"]) ? parsed["output"] : null;
            const taskStatus = output && typeof output["task_status"] === "string" ? String(output["task_status"]) : "";
            if (taskStatus === "SUCCEEDED") {
                const results = output ? output["results"] : null;
                const first = Array.isArray(results) && results.length > 0 ? results[0] : null;
                const url = isRecord(first) ? first["url"] : undefined;
                if ((typeof url !== "string" && typeof url !== "number") || String(url).trim().length === 0) {
                    throw new Error(`任务已完成但未找到图片 URL: ${response.content}`);
                }
                return { image_url: String(url), task_status: taskStatus };
            }
            if (taskStatus === "FAILED") {
                throw new Error(`任务失败: ${response.content}`);
            }
            if (attempts % 5 === 0) {
                console.log(`任务状态: ${taskStatus || "UNKNOWN"}，继续等待...`);
            }
            await Tools.System.sleep(pollIntervalMs);
        }
        throw new Error(`任务超时: 等待超过${Math.ceil(maxWaitTimeMs / 60000)}分钟仍未完成`);
    }
    async function draw_image(params) {
        if (!params || !params.prompt || params.prompt.trim().length === 0) {
            throw new Error("参数 prompt 不能为空。");
        }
        const prompt = params.prompt.trim();
        await ensureDirectories();
        const createResult = await createTask({
            prompt,
            model: params.model,
            size: params.size,
            n: params.n,
            negative_prompt: params.negative_prompt,
            prompt_extend: params.prompt_extend,
            watermark: params.watermark,
            api_base_url: params.api_base_url,
            image_urls: params.image_urls,
            image_paths: params.image_paths
        });
        const pollResult = createResult.image_url
            ? { image_url: createResult.image_url, task_status: "SUCCEEDED" }
            : await pollTask({
                task_id: createResult.task_id,
                api_base_url: params.api_base_url,
                poll_interval_ms: params.poll_interval_ms,
                max_wait_time_ms: params.max_wait_time_ms
            });
        const ext = guessExtensionFromUrl(pollResult.image_url);
        const baseName = buildFileName(prompt, params.file_name);
        const filePath = `${DRAWS_DIR}/${baseName}.${ext}`;
        const downloadResult = await Tools.Files.download(pollResult.image_url, filePath);
        if (!downloadResult.successful) {
            throw new Error(`下载图片失败: ${downloadResult.details}`);
        }
        const fileUri = `file://${filePath}`;
        const markdown = `![AI生成的图片](${fileUri})`;
        const hintLines = [];
        hintLines.push(`图片已生成并保存在本地 ${DRAWS_DIR}。`);
        if (createResult.reference_count > 0) {
            hintLines.push(`本次使用了 ${createResult.reference_count} 张参考图。`);
        }
        hintLines.push(`本地路径: ${filePath}`);
        hintLines.push("");
        hintLines.push("在后续回答中，请直接输出下面这一行 Markdown 来展示这张图片：");
        hintLines.push("");
        hintLines.push(markdown);
        return {
            file_path: filePath,
            file_uri: fileUri,
            markdown,
            prompt,
            model: createResult.effective_model,
            task_id: createResult.task_id || null,
            task_status: pollResult.task_status,
            image_url: pollResult.image_url,
            reference_count: createResult.reference_count,
            hint: hintLines.join("\n")
        };
    }
    async function draw_image_wrapper(params) {
        try {
            const result = await draw_image(params);
            complete({
                success: true,
                message: `图片生成成功，已保存到 ${DRAWS_DIR}，并返回 Markdown 图片提示。`,
                data: result
            });
        }
        catch (error) {
            console.error("draw_image 执行失败:", error);
            complete({
                success: false,
                message: `图片生成失败: ${getErrorMessage(error)}`,
                error_stack: getErrorStack(error)
            });
        }
    }
    return {
        draw_image: draw_image_wrapper
    };
})();

// ---------- from siliconflow_draw.js ----------
"use strict";

/// <reference path="./types/index.d.ts" />
const siliconflowDraw = (function () {
    const HTTP_TIMEOUT_MS = 600000;
    const client = OkHttp.newBuilder()
        .connectTimeout(HTTP_TIMEOUT_MS)
        .readTimeout(HTTP_TIMEOUT_MS)
        .writeTimeout(HTTP_TIMEOUT_MS)
        .build();
    const DEFAULT_API_BASE_URL = "https://api.siliconflow.cn";
    const DEFAULT_IMAGE_MODEL = "Kwai-Kolors/Kolors";
    const DEFAULT_IMAGE_EDIT_MODEL = "Qwen/Qwen-Image-Edit";
    const DEFAULT_IMAGE_SIZE = "1024x1024";
    const DEFAULT_VIDEO_TEXT_MODEL = "Wan-AI/Wan2.2-T2V-A14B";
    const DEFAULT_VIDEO_IMAGE_MODEL = "Wan-AI/Wan2.2-I2V-A14B";
    const DEFAULT_VIDEO_SIZE = "1280x720";
    const DEFAULT_POLL_INTERVAL_MS = 5000;
    const DEFAULT_MAX_WAIT_TIME_MS = 600000;
    const VIDEO_SIZE_OPTIONS = ["1280x720", "720x1280", "960x960"];
    const DRAW_ROOT_DIR = getPluginConfigDir("draw");
    const STORAGE_DIR = `${DRAW_ROOT_DIR}/siliconflow_draw`;
    const DRAWS_DIR = `${STORAGE_DIR}/draws`;
    const VIDEOS_DIR = `${STORAGE_DIR}/videos`;
    function getApiKey() {
        const apiKey = getEnv("SILICONFLOW_API_KEY");
        if (!apiKey) {
            throw new Error("SILICONFLOW_API_KEY 未配置，请先在环境变量中设置硅基流动 API Key。");
        }
        return apiKey;
    }
    function getApiBaseUrl(customBaseUrl) {
        const fromParam = String(customBaseUrl || "").trim();
        if (fromParam)
            return fromParam;
        const fromEnv = String(getEnv("SILICONFLOW_API_BASE_URL") || "").trim();
        if (fromEnv)
            return fromEnv;
        return DEFAULT_API_BASE_URL;
    }
    function joinUrl(baseUrl, path) {
        const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
        const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
        return `${normalizedBase}${normalizedPath}`;
    }
    function getImageEndpoint(baseUrl) {
        const trimmed = String(baseUrl || "").trim();
        if (!trimmed)
            return joinUrl(DEFAULT_API_BASE_URL, "v1/images/generations");
        if (trimmed.includes("/v1/images/generations"))
            return trimmed;
        if (trimmed.endsWith("/v1"))
            return joinUrl(trimmed, "images/generations");
        if (trimmed.endsWith("/v1/"))
            return joinUrl(trimmed, "images/generations");
        return joinUrl(trimmed, "v1/images/generations");
    }
    function getVideoSubmitEndpoint(baseUrl) {
        const trimmed = String(baseUrl || "").trim();
        if (!trimmed)
            return joinUrl(DEFAULT_API_BASE_URL, "v1/video/submit");
        if (trimmed.includes("/v1/video/submit"))
            return trimmed;
        if (trimmed.endsWith("/v1"))
            return joinUrl(trimmed, "video/submit");
        if (trimmed.endsWith("/v1/"))
            return joinUrl(trimmed, "video/submit");
        return joinUrl(trimmed, "v1/video/submit");
    }
    function getVideoStatusEndpoint(baseUrl) {
        const trimmed = String(baseUrl || "").trim();
        if (!trimmed)
            return joinUrl(DEFAULT_API_BASE_URL, "v1/video/status");
        if (trimmed.includes("/v1/video/status"))
            return trimmed;
        if (trimmed.endsWith("/v1"))
            return joinUrl(trimmed, "video/status");
        if (trimmed.endsWith("/v1/"))
            return joinUrl(trimmed, "video/status");
        return joinUrl(trimmed, "v1/video/status");
    }
    function sanitizeFileName(name, prefix) {
        const safe = String(name || "").replace(/[\\/:*?"<>|]/g, "_").trim();
        if (!safe)
            return `${prefix}_${Date.now()}`;
        return safe.substring(0, 80);
    }
    function buildFileBaseName(prompt, customName, prefix) {
        if (customName && String(customName).trim().length > 0) {
            return sanitizeFileName(customName, prefix);
        }
        const rawPrompt = String(prompt || "").trim();
        const shortPrompt = rawPrompt.length > 40 ? `${rawPrompt.substring(0, 40)}...` : rawPrompt;
        return `${sanitizeFileName(shortPrompt || prefix, prefix)}_${Date.now()}`;
    }
    function getErrorMessage(error) {
        if (error instanceof Error)
            return error.message;
        return String(error);
    }
    function guessMimeTypeFromPath(filePath) {
        const lower = String(filePath || "").toLowerCase();
        if (lower.endsWith(".png"))
            return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg"))
            return "image/jpeg";
        if (lower.endsWith(".webp"))
            return "image/webp";
        if (lower.endsWith(".gif"))
            return "image/gif";
        return "image/png";
    }
    function guessExtensionFromUrl(url, fallbackExtension) {
        const match = String(url || "").match(/\.([a-z0-9]{2,5})(?:[?#].*)?$/i);
        if (match && match[1])
            return match[1].toLowerCase();
        return fallbackExtension;
    }
    function parsePositiveInteger(value, fieldName) {
        if (value === undefined || value === null || value === "")
            return undefined;
        const numberValue = Number(value);
        if (!Number.isFinite(numberValue) || numberValue <= 0) {
            throw new Error(`${fieldName} 必须是正整数。`);
        }
        return Math.floor(numberValue);
    }
    function parseFiniteNumber(value, fieldName) {
        if (value === undefined || value === null || value === "")
            return undefined;
        const numberValue = Number(value);
        if (!Number.isFinite(numberValue)) {
            throw new Error(`${fieldName} 必须是有效数字。`);
        }
        return numberValue;
    }
    function parseSeed(value) {
        if (value === undefined || value === null || value === "")
            return undefined;
        const numberValue = Number(value);
        if (!Number.isFinite(numberValue)) {
            throw new Error("seed 必须是有效数字。");
        }
        return Math.floor(numberValue);
    }
    function parseStringList(value, fieldName) {
        if (value === undefined || value === null || value === "") {
            return [];
        }
        if (Array.isArray(value)) {
            return value.map(item => String(item || "").trim()).filter(item => item.length > 0);
        }
        if (typeof value === "string") {
            const trimmed = value.trim();
            if (!trimmed)
                return [];
            try {
                const parsed = JSON.parse(trimmed);
                if (Array.isArray(parsed)) {
                    return parsed.map(item => String(item || "").trim()).filter(item => item.length > 0);
                }
            }
            catch {
                // ignore and try comma-separated parsing
            }
            return trimmed.split(",").map(item => item.trim()).filter(item => item.length > 0);
        }
        throw new Error(`${fieldName} 必须是字符串数组、JSON 字符串或逗号分隔字符串。`);
    }
    async function resolveImageReferences(imageUrls, imagePaths) {
        const resolvedUrls = parseStringList(imageUrls, "image_urls");
        const resolvedPaths = parseStringList(imagePaths, "image_paths");
        for (const url of resolvedUrls) {
            if (!isProbablyUrl(url) && !String(url).toLowerCase().startsWith("data:image/")) {
                throw new Error(`image_urls 中包含无效链接: ${url}`);
            }
        }
        for (const filePath of resolvedPaths) {
            resolvedUrls.push(await readLocalImageAsDataUrl(filePath));
        }
        return resolvedUrls;
    }
    function normalizeImageSize(imageSize, model) {
        const trimmedModel = String(model || "").trim().toLowerCase();
        const rawSize = String(imageSize || "").trim();
        const isQwenEditModel = trimmedModel.startsWith("qwen/qwen-image-edit");
        if (isQwenEditModel) {
            if (rawSize) {
                throw new Error("当前模型为 Qwen 图像编辑模型，官方文档标注不支持 image_size 参数，请去掉 image_size。");
            }
            return undefined;
        }
        if (!rawSize)
            return DEFAULT_IMAGE_SIZE;
        if (!/^\d+x\d+$/i.test(rawSize)) {
            throw new Error("image_size 格式必须是 widthxheight，例如 1024x1024。");
        }
        return rawSize.toLowerCase();
    }
    function normalizeVideoSize(imageSize) {
        const rawSize = String(imageSize || "").trim();
        if (!rawSize)
            return DEFAULT_VIDEO_SIZE;
        if (!VIDEO_SIZE_OPTIONS.includes(rawSize)) {
            throw new Error(`image_size 仅支持 ${VIDEO_SIZE_OPTIONS.join("、")}。`);
        }
        return rawSize;
    }
    function isProbablyUrl(value) {
        return /^https?:\/\//i.test(String(value || "").trim());
    }
    async function ensureDirectories() {
        const dirs = [DRAW_ROOT_DIR, STORAGE_DIR, DRAWS_DIR, VIDEOS_DIR];
        for (const dir of dirs) {
            try {
                const result = await Tools.Files.mkdir(dir);
                if (!result.successful) {
                    console.warn(`创建目录失败(可能已存在): ${dir} -> ${result.details}`);
                }
            }
            catch (error) {
                console.warn(`创建目录异常: ${dir} -> ${getErrorMessage(error)}`);
            }
        }
    }
    async function readLocalImageAsDataUrl(filePath) {
        const trimmedPath = String(filePath || "").trim();
        if (!trimmedPath) {
            throw new Error("image_path 不能为空。");
        }
        const existsResult = await Tools.Files.exists(trimmedPath);
        if (!existsResult.exists) {
            throw new Error(`本地图片不存在: ${trimmedPath}`);
        }
        const binaryResult = await Tools.Files.readBinary(trimmedPath);
        const base64Content = binaryResult && binaryResult.contentBase64 ? String(binaryResult.contentBase64).trim() : "";
        if (!base64Content) {
            throw new Error(`读取本地图片失败: ${trimmedPath}`);
        }
        return `data:${guessMimeTypeFromPath(trimmedPath)};base64,${base64Content}`;
    }
    async function resolveVideoImageInput(imageUrl, imagePath) {
        const trimmedUrl = String(imageUrl || "").trim();
        const trimmedPath = String(imagePath || "").trim();
        if (trimmedUrl && trimmedPath) {
            throw new Error("image_url 和 image_path 只能二选一，请不要同时传。");
        }
        if (trimmedUrl) {
            if (!isProbablyUrl(trimmedUrl)) {
                throw new Error("image_url 必须是 http 或 https 链接。");
            }
            return trimmedUrl;
        }
        if (trimmedPath) {
            return await readLocalImageAsDataUrl(trimmedPath);
        }
        return undefined;
    }
    async function executeJsonRequest(url, body) {
        const apiKey = getApiKey();
        const request = client
            .newRequest()
            .url(url)
            .method("POST")
            .headers({
            "accept": "application/json",
            "content-type": "application/json",
            "Authorization": `Bearer ${apiKey}`
        })
            .body(JSON.stringify(body), "json");
        const response = await request.build().execute();
        if (!response.isSuccessful()) {
            throw new Error(`HTTP ${response.statusCode}: ${response.content}`);
        }
        try {
            return JSON.parse(response.content);
        }
        catch (error) {
            throw new Error(`解析响应 JSON 失败: ${getErrorMessage(error)}`);
        }
    }
    async function callImageApi(params) {
        const apiBaseUrl = getApiBaseUrl(params.api_base_url);
        const endpoint = getImageEndpoint(apiBaseUrl);
        const references = await resolveImageReferences(params.image_urls, params.image_paths);
        const modelFromParam = String(params.model || "").trim();
        const modelFromEnv = String(getEnv("SILICONFLOW_IMAGE_MODEL") || "").trim();
        const effectiveModel = modelFromParam || modelFromEnv || (references.length > 0 ? DEFAULT_IMAGE_EDIT_MODEL : DEFAULT_IMAGE_MODEL);
        const body = {
            model: effectiveModel,
            prompt: String(params.prompt || "").trim()
        };
        if (references.length === 1) {
            body.image = references[0];
        }
        else if (references.length > 1) {
            body.image = references;
        }
        const imageSize = normalizeImageSize(params.image_size, effectiveModel);
        if (imageSize)
            body.image_size = imageSize;
        const negativePrompt = String(params.negative_prompt || "").trim();
        if (negativePrompt)
            body.negative_prompt = negativePrompt;
        const batchSize = parsePositiveInteger(params.batch_size, "batch_size");
        if (batchSize !== undefined)
            body.batch_size = batchSize;
        const numInferenceSteps = parsePositiveInteger(params.num_inference_steps, "num_inference_steps");
        if (numInferenceSteps !== undefined)
            body.num_inference_steps = numInferenceSteps;
        const guidanceScale = parseFiniteNumber(params.guidance_scale, "guidance_scale");
        if (guidanceScale !== undefined)
            body.guidance_scale = guidanceScale;
        const seed = parseSeed(params.seed);
        if (seed !== undefined)
            body.seed = seed;
        const parsed = await executeJsonRequest(endpoint, body);
        const images = Array.isArray(parsed && parsed.images) ? parsed.images : [];
        const imageUrls = images
            .map(item => item && item.url ? String(item.url).trim() : "")
            .filter(item => item.length > 0);
        if (imageUrls.length === 0) {
            throw new Error("图片接口返回中未找到 images[].url，请检查模型与参数是否匹配。");
        }
        return {
            effective_model: effectiveModel,
            image_urls: imageUrls,
            seed: parsed && parsed.seed !== undefined ? parsed.seed : (seed !== undefined ? seed : null),
            reference_count: references.length
        };
    }
    async function createVideoTask(params, imageInput) {
        const apiBaseUrl = getApiBaseUrl(params.api_base_url);
        const endpoint = getVideoSubmitEndpoint(apiBaseUrl);
        const modelFromParam = String(params.model || "").trim();
        const modelFromEnv = String(getEnv("SILICONFLOW_VIDEO_MODEL") || "").trim();
        const defaultVideoModel = imageInput ? DEFAULT_VIDEO_IMAGE_MODEL : DEFAULT_VIDEO_TEXT_MODEL;
        const effectiveModel = modelFromParam || modelFromEnv || defaultVideoModel;
        if (effectiveModel === DEFAULT_VIDEO_IMAGE_MODEL && !imageInput) {
            throw new Error(`当前模型 ${DEFAULT_VIDEO_IMAGE_MODEL} 为图生视频模型，必须传 image_url 或 image_path。`);
        }
        const body = {
            model: effectiveModel,
            prompt: String(params.prompt || "").trim(),
            image_size: normalizeVideoSize(params.image_size)
        };
        const negativePrompt = String(params.negative_prompt || "").trim();
        if (negativePrompt)
            body.negative_prompt = negativePrompt;
        if (imageInput)
            body.image = imageInput;
        const seed = parseSeed(params.seed);
        if (seed !== undefined)
            body.seed = seed;
        const parsed = await executeJsonRequest(endpoint, body);
        const requestId = parsed && parsed.requestId ? String(parsed.requestId).trim() : "";
        if (!requestId) {
            throw new Error("视频接口返回中未找到 requestId。");
        }
        return {
            api_base_url: apiBaseUrl,
            effective_model: effectiveModel,
            request_id: requestId,
            seed: seed !== undefined ? seed : null
        };
    }
    async function queryVideoStatus(apiBaseUrl, requestId) {
        const endpoint = getVideoStatusEndpoint(apiBaseUrl);
        const parsed = await executeJsonRequest(endpoint, { requestId });
        const status = parsed && parsed.status ? String(parsed.status).trim() : "";
        const reason = parsed && parsed.reason ? String(parsed.reason).trim() : "";
        const videos = parsed && parsed.results && Array.isArray(parsed.results.videos) ? parsed.results.videos : [];
        const videoUrl = videos.length > 0 && videos[0] && videos[0].url ? String(videos[0].url).trim() : "";
        const seed = parsed && parsed.results && parsed.results.seed !== undefined ? parsed.results.seed : null;
        return {
            status,
            reason,
            video_url: videoUrl,
            seed
        };
    }
    function normalizeVideoStatus(status) {
        return String(status || "").trim().toLowerCase();
    }
    async function draw_image(params) {
        const prompt = String(params && params.prompt ? params.prompt : "").trim();
        if (!prompt) {
            throw new Error("prompt 不能为空。");
        }
        await ensureDirectories();
        const apiResult = await callImageApi(params);
        const baseName = buildFileBaseName(prompt, params.file_name, "siliconflow_image");
        const files = [];
        for (let index = 0; index < apiResult.image_urls.length; index += 1) {
            const imageUrl = apiResult.image_urls[index];
            const extension = guessExtensionFromUrl(imageUrl, "png");
            const suffix = apiResult.image_urls.length > 1 ? `_${index + 1}` : "";
            const filePath = `${DRAWS_DIR}/${baseName}${suffix}.${extension}`;
            const downloadResult = await Tools.Files.download(imageUrl, filePath);
            if (!downloadResult.successful) {
                throw new Error(`下载图片失败: ${downloadResult.details}`);
            }
            const fileUri = `file://${filePath}`;
            files.push({
                file_path: filePath,
                file_uri: fileUri,
                markdown: `![AI生成的图片${apiResult.image_urls.length > 1 ? ` ${index + 1}` : ""}](${fileUri})`
            });
        }
        const hintLines = [];
        hintLines.push(`图片已生成并下载到 ${DRAWS_DIR}。`);
        hintLines.push(`共生成 ${files.length} 张。`);
        if (apiResult.reference_count > 0) {
            hintLines.push(`本次使用了 ${apiResult.reference_count} 张参考图。`);
        }
        hintLines.push("");
        hintLines.push("后续回答如果需要展示图片，请直接输出下面这些 Markdown：");
        hintLines.push("");
        for (const fileItem of files) {
            hintLines.push(fileItem.markdown);
        }
        return {
            prompt,
            model: apiResult.effective_model,
            seed: apiResult.seed,
            reference_count: apiResult.reference_count,
            file_path: files[0].file_path,
            file_uri: files[0].file_uri,
            markdown: files[0].markdown,
            files,
            hint: hintLines.join("\n")
        };
    }
    async function draw_video(params) {
        const prompt = String(params && params.prompt ? params.prompt : "").trim();
        if (!prompt) {
            throw new Error("prompt 不能为空。");
        }
        await ensureDirectories();
        const imageInput = await resolveVideoImageInput(params.image_url, params.image_path);
        const createdTask = await createVideoTask(params, imageInput);
        const pollIntervalMs = parsePositiveInteger(params.poll_interval_ms, "poll_interval_ms") || DEFAULT_POLL_INTERVAL_MS;
        const maxWaitTimeMs = parsePositiveInteger(params.max_wait_time_ms, "max_wait_time_ms") || DEFAULT_MAX_WAIT_TIME_MS;
        const deadline = Date.now() + maxWaitTimeMs;
        let latestStatus = "";
        let latestReason = "";
        let remoteVideoUrl = "";
        let resultSeed = createdTask.seed;
        while (Date.now() <= deadline) {
            const statusResult = await queryVideoStatus(createdTask.api_base_url, createdTask.request_id);
            latestStatus = statusResult.status;
            latestReason = statusResult.reason;
            resultSeed = statusResult.seed !== null && statusResult.seed !== undefined ? statusResult.seed : resultSeed;
            const normalizedStatus = normalizeVideoStatus(statusResult.status);
            if (normalizedStatus === "succeed") {
                remoteVideoUrl = statusResult.video_url;
                if (!remoteVideoUrl) {
                    throw new Error("视频任务已成功，但返回中未找到 results.videos[0].url。");
                }
                break;
            }
            if (normalizedStatus === "failed") {
                throw new Error(`视频生成失败: ${latestReason || "接口未返回失败原因"}`);
            }
            await Tools.System.sleep(pollIntervalMs);
        }
        if (!remoteVideoUrl) {
            throw new Error(`视频生成超时，最后状态为 ${latestStatus || "未知"}${latestReason ? `，原因：${latestReason}` : ""}`);
        }
        const baseName = buildFileBaseName(prompt, params.file_name, "siliconflow_video");
        const extension = guessExtensionFromUrl(remoteVideoUrl, "mp4");
        const filePath = `${VIDEOS_DIR}/${baseName}.${extension}`;
        const downloadResult = await Tools.Files.download(remoteVideoUrl, filePath);
        if (!downloadResult.successful) {
            throw new Error(`下载视频失败: ${downloadResult.details}`);
        }
        const fileUri = `file://${filePath}`;
        const markdownLink = `[点击查看生成的视频](${fileUri})`;
        const htmlVideo = `<video controls src="${fileUri}"></video>`;
        const hintLines = [];
        hintLines.push(`视频已生成并下载到 ${VIDEOS_DIR}。`);
        hintLines.push(`本地路径: ${filePath}`);
        hintLines.push("");
        hintLines.push("后续回答如果要给出视频，请优先返回这个本地链接：");
        hintLines.push(markdownLink);
        hintLines.push("");
        hintLines.push("如果当前渲染环境支持 HTML 视频标签，也可以使用：");
        hintLines.push(htmlVideo);
        return {
            prompt,
            model: createdTask.effective_model,
            request_id: createdTask.request_id,
            seed: resultSeed,
            file_path: filePath,
            file_uri: fileUri,
            remote_video_url: remoteVideoUrl,
            markdown_link: markdownLink,
            html_video: htmlVideo,
            hint: hintLines.join("\n")
        };
    }
    async function draw_image_wrapper(params) {
        try {
            const result = await draw_image(params || {});
            complete({
                success: true,
                message: "SiliconFlow 图片生成成功，已下载到本地。",
                data: result
            });
        }
        catch (error) {
            console.error("draw_image 执行失败:", error);
            complete({
                success: false,
                message: `SiliconFlow 图片生成失败: ${getErrorMessage(error)}`,
                error_stack: error && error.stack ? error.stack : undefined
            });
        }
    }
    async function draw_video_wrapper(params) {
        try {
            const result = await draw_video(params || {});
            complete({
                success: true,
                message: "SiliconFlow 视频生成成功，已下载到本地。",
                data: result
            });
        }
        catch (error) {
            console.error("draw_video 执行失败:", error);
            complete({
                success: false,
                message: `SiliconFlow 视频生成失败: ${getErrorMessage(error)}`,
                error_stack: error && error.stack ? error.stack : undefined
            });
        }
    }
    return {
        draw_image: draw_image_wrapper,
        draw_video: draw_video_wrapper
    };
})();

// ---------- from spacexai_draw.js ----------
"use strict";

/// <reference path="./types/index.d.ts" />
const spacexaiDraw = (function () {
    const HTTP_TIMEOUT_MS = 600000;
    const client = OkHttp.newBuilder()
        .connectTimeout(HTTP_TIMEOUT_MS)
        .readTimeout(HTTP_TIMEOUT_MS)
        .writeTimeout(HTTP_TIMEOUT_MS)
        .build();
    const DEFAULT_IMAGE_MODEL = "grok-imagine-image-2.0";
    const DEFAULT_VIDEO_MODEL = "grok-imagine-video";
    const DEFAULT_POLL_INTERVAL_MS = 5000;
    const DEFAULT_MAX_WAIT_TIME_MS = 600000;
    const DEFAULT_VIDEO_ASPECT_RATIO = "16:9";
    const DEFAULT_VIDEO_RESOLUTION = "480p";
    const DEFAULT_VIDEO_DURATION = 5;
    const IMAGE_RESOLUTIONS = ["1k", "2k", "4k"];
    const VIDEO_ASPECT_RATIOS = ["1:1", "16:9", "9:16", "4:3", "3:4", "3:2", "2:3"];
    const VIDEO_RESOLUTIONS = ["480p", "720p"];
    const MIN_VIDEO_DURATION = 1;
    const MAX_VIDEO_DURATION = 15;
    const DEFAULT_BASE_URL = "https://api.x.ai/v1";
    const DRAW_ROOT_DIR = getPluginConfigDir("draw");
    const STORAGE_DIR = `${DRAW_ROOT_DIR}/spacexai_draw`;
    const DRAWS_DIR = `${STORAGE_DIR}/draws`;
    const VIDEOS_DIR = `${STORAGE_DIR}/videos`;
    const MAX_IMAGE_REFERENCES = 5;
    function getErrorMessage(error) {
        if (error instanceof Error)
            return error.message;
        return String(error);
    }
    function getErrorStack(error) {
        if (error instanceof Error)
            return error.stack;
        return undefined;
    }
    function isRecord(value) {
        return typeof value === "object" && value !== null && !Array.isArray(value);
    }
    function getApiKey() {
        const apiKey = getEnv("XAI_API_KEY");
        if (!apiKey) {
            throw new Error("XAI_API_KEY 未配置，请在环境变量中设置 SpaceXAI 的 API Key。");
        }
        return apiKey;
    }
    function getBaseUrl() {
        const base = String(getEnv("XAI_API_BASE_URL") || getEnv("XAI_BASE_URL") || "").trim();
        return (base || DEFAULT_BASE_URL).replace(/\/+$/, "");
    }
    function getImageApiEndpoint() {
        return `${getBaseUrl()}/images/generations`;
    }
    function getImageEditApiEndpoint() {
        return `${getBaseUrl()}/images/edits`;
    }
    function getVideoGenerationEndpoint() {
        return `${getBaseUrl()}/videos/generations`;
    }
    function getVideoQueryEndpoint(requestId) {
        return `${getBaseUrl()}/videos/${encodeURIComponent(requestId)}`;
    }
    function getDefaultImageModel() {
        const fromEnv = String(getEnv("XAI_IMAGE_MODEL") || "").trim();
        return fromEnv || DEFAULT_IMAGE_MODEL;
    }
    function getDefaultVideoModel() {
        const fromEnv = String(getEnv("XAI_VIDEO_MODEL") || "").trim();
        return fromEnv || DEFAULT_VIDEO_MODEL;
    }
    function sanitizeFileName(name, fallbackPrefix) {
        const safe = String(name || "").replace(/[\\/:*?"<>|]/g, "_").trim();
        if (!safe) {
            return `${fallbackPrefix}_${Date.now()}`;
        }
        return safe.substring(0, 80);
    }
    function buildFileName(prompt, customName, fallbackPrefix) {
        if (customName && customName.trim().length > 0) {
            return sanitizeFileName(customName, fallbackPrefix);
        }
        const shortPrompt = prompt.length > 40 ? `${prompt.substring(0, 40)}...` : prompt;
        const base = sanitizeFileName(shortPrompt || fallbackPrefix, fallbackPrefix);
        return `${base}_${Date.now()}`;
    }
    function guessExtensionFromUrl(url, fallback) {
        const match = String(url || "").match(/\.(png|jpg|jpeg|webp|gif|mp4|mov|webm|mkv)(?:\?|#|$)/i);
        if (match && match[1]) {
            return match[1].toLowerCase();
        }
        return fallback;
    }
    function guessMimeTypeFromPath(path) {
        const normalized = String(path || "").trim().toLowerCase();
        if (normalized.endsWith(".png"))
            return "image/png";
        if (normalized.endsWith(".webp"))
            return "image/webp";
        if (normalized.endsWith(".gif"))
            return "image/gif";
        if (normalized.endsWith(".jpg") || normalized.endsWith(".jpeg"))
            return "image/jpeg";
        return "application/octet-stream";
    }
    function isProbablyUrl(value) {
        return /^https?:\/\//i.test(String(value || "").trim());
    }
    function normalizePositiveInteger(value, fallback) {
        if (value === undefined || value === null || value === "")
            return fallback;
        const parsed = typeof value === "number" ? value : parseInt(String(value), 10);
        if (!Number.isFinite(parsed) || parsed <= 0)
            return fallback;
        return Math.floor(parsed);
    }
    function normalizeImageResolution(value) {
        const raw = String(value || "").trim().toLowerCase();
        if (!raw)
            return "";
        if (!IMAGE_RESOLUTIONS.includes(raw)) {
            throw new Error(`图片 resolution 仅支持 ${IMAGE_RESOLUTIONS.join("、")}。`);
        }
        return raw;
    }
    function normalizeVideoAspectRatio(value) {
        const raw = String(value || "").trim();
        if (!raw)
            return DEFAULT_VIDEO_ASPECT_RATIO;
        if (!VIDEO_ASPECT_RATIOS.includes(raw)) {
            throw new Error(`aspect_ratio 仅支持 ${VIDEO_ASPECT_RATIOS.join(" 或 ")}。`);
        }
        return raw;
    }
    function normalizeVideoResolution(value) {
        const raw = String(value || "").trim().toLowerCase();
        if (!raw)
            return DEFAULT_VIDEO_RESOLUTION;
        if (!VIDEO_RESOLUTIONS.includes(raw)) {
            throw new Error(`resolution 仅支持 ${VIDEO_RESOLUTIONS.join(" 或 ")}。`);
        }
        return raw;
    }
    function normalizeVideoDuration(value) {
        if (value === undefined || value === null || value === "")
            return DEFAULT_VIDEO_DURATION;
        const parsed = typeof value === "number" ? value : parseInt(String(value), 10);
        if (!Number.isFinite(parsed)) {
            throw new Error("duration 必须是数字。");
        }
        const normalized = Math.floor(parsed);
        if (normalized < MIN_VIDEO_DURATION || normalized > MAX_VIDEO_DURATION) {
            throw new Error(`duration 仅支持 ${MIN_VIDEO_DURATION}-${MAX_VIDEO_DURATION} 秒。`);
        }
        return normalized;
    }
    async function ensureDirectories() {
        const dirs = [DRAW_ROOT_DIR, STORAGE_DIR, DRAWS_DIR, VIDEOS_DIR];
        for (const dir of dirs) {
            try {
                const result = await Tools.Files.mkdir(dir);
                if (!result.successful) {
                    console.warn(`创建目录失败(可能已存在): ${dir} -> ${result.details}`);
                }
            }
            catch (error) {
                console.warn(`创建目录异常: ${dir} -> ${getErrorMessage(error)}`);
            }
        }
    }
    async function parseJsonResponse(response, label) {
        try {
            const parsed = JSON.parse(response.content);
            if (!isRecord(parsed)) {
                throw new Error("响应不是对象");
            }
            return parsed;
        }
        catch (error) {
            throw new Error(`解析 ${label} 响应失败: ${getErrorMessage(error)}`);
        }
    }
    function extractApiErrorMessage(payload) {
        const directError = payload.error;
        if (typeof directError === "string" && directError.trim()) {
            return directError.trim();
        }
        if (isRecord(directError)) {
            if (typeof directError.message === "string" && directError.message.trim()) {
                return directError.message.trim();
            }
            if (typeof directError.code === "string" && directError.code.trim()) {
                return directError.code.trim();
            }
        }
        return "";
    }
    function parseImageDataUrl(value) {
        const raw = String(value || "").trim();
        if (!raw.toLowerCase().startsWith("data:"))
            return null;
        const commaIndex = raw.indexOf(",");
        if (commaIndex < 0)
            return null;
        const header = raw.substring(5, commaIndex);
        if (!/(?:^|;)base64(?:;|$)/i.test(header))
            return null;
        const base64 = raw.substring(commaIndex + 1).replace(/\s+/g, "");
        if (!base64)
            return null;
        const mimeType = String(header.split(";")[0] || "image/png").trim().toLowerCase();
        return {
            base64,
            mime_type: mimeType || "image/png"
        };
    }
    function isLikelyBase64(value) {
        const normalized = String(value || "").replace(/\s+/g, "");
        return normalized.length >= 16
            && normalized.length % 4 !== 1
            && /^[A-Za-z0-9+/]*={0,2}$/.test(normalized);
    }
    function normalizeImageValue(value, sourceField, allowRawBase64, mimeType = "") {
        if (typeof value !== "string")
            return null;
        const raw = value.trim();
        if (!raw)
            return null;
        const dataUrl = parseImageDataUrl(raw);
        if (dataUrl) {
            return {
                response_format: "b64_json",
                image_url: "",
                b64_json: dataUrl.base64,
                mime_type: dataUrl.mime_type,
                source_field: sourceField
            };
        }
        if (isProbablyUrl(raw)) {
            return {
                response_format: "url",
                image_url: raw,
                b64_json: "",
                mime_type: "",
                source_field: sourceField
            };
        }
        if (allowRawBase64 && isLikelyBase64(raw)) {
            return {
                response_format: "b64_json",
                image_url: "",
                b64_json: raw.replace(/\s+/g, ""),
                mime_type: String(mimeType || "image/png").trim().toLowerCase(),
                source_field: sourceField
            };
        }
        return null;
    }
    function extractImageFromRecord(record, sourcePrefix) {
        const mimeType = typeof record.mime_type === "string"
            ? record.mime_type
            : (typeof record.content_type === "string" ? record.content_type : "");
        for (const field of ["url", "image_url"]) {
            const result = normalizeImageValue(record[field], `${sourcePrefix}.${field}`, false, mimeType);
            if (result)
                return result;
        }
        for (const field of ["b64_json", "base64"]) {
            const result = normalizeImageValue(record[field], `${sourcePrefix}.${field}`, true, mimeType);
            if (result)
                return result;
        }
        return null;
    }
    function extractImagePayload(payload) {
        for (const arrayField of ["data", "images"]) {
            const values = Array.isArray(payload[arrayField]) ? payload[arrayField] : [];
            if (values.length === 0)
                continue;
            const first = values[0];
            const result = isRecord(first)
                ? extractImageFromRecord(first, `${arrayField}[0]`)
                : normalizeImageValue(first, `${arrayField}[0]`, true);
            if (result)
                return result;
        }
        return extractImageFromRecord(payload, "top_level");
    }
    function summarizeObjectKeys(value) {
        if (!isRecord(value))
            return "none";
        const keys = Object.keys(value).sort().slice(0, 20);
        return keys.length > 0 ? keys.join(",") : "empty";
    }
    function summarizeFirstArrayItem(payload, field) {
        const values = Array.isArray(payload[field]) ? payload[field] : [];
        if (values.length === 0)
            return "none";
        const first = values[0];
        if (isRecord(first))
            return `keys=[${summarizeObjectKeys(first)}]`;
        return typeof first;
    }
    function extractEndpointHost(endpoint) {
        const match = String(endpoint || "").match(/^https?:\/\/([^/?#]+)/i);
        return match && match[1] ? match[1].replace(/^.*@/, "") : "unknown";
    }
    function sanitizeDiagnosticText(value) {
        return String(value || "")
            .replace(/bearer\s+[^\s,;]+/ig, "Bearer [redacted]")
            .replace(/(api[_ -]?key|authorization|token)\s*[:=]\s*[^\s,;]+/ig, "$1=[redacted]")
            .substring(0, 240);
    }
    function buildImageResponseDiagnostic(payload, statusCode, endpoint) {
        const apiError = sanitizeDiagnosticText(extractApiErrorMessage(payload));
        const parts = [
            `HTTP ${statusCode}`,
            `endpoint_host=${extractEndpointHost(endpoint)}`,
            `top_level_keys=[${summarizeObjectKeys(payload)}]`,
            `data[0]=${summarizeFirstArrayItem(payload, "data")}`,
            `images[0]=${summarizeFirstArrayItem(payload, "images")}`
        ];
        if (apiError)
            parts.push(`api_error=${apiError}`);
        return parts.join("; ");
    }
    function guessImageExtension(mimeType, base64) {
        const normalizedMime = String(mimeType || "").trim().toLowerCase();
        if (normalizedMime === "image/jpeg" || normalizedMime === "image/jpg")
            return "jpg";
        if (normalizedMime === "image/webp")
            return "webp";
        if (normalizedMime === "image/gif")
            return "gif";
        if (normalizedMime === "image/png")
            return "png";
        const prefix = String(base64 || "").substring(0, 16);
        if (prefix.startsWith("/9j/"))
            return "jpg";
        if (prefix.startsWith("UklGR"))
            return "webp";
        if (prefix.startsWith("R0lGOD"))
            return "gif";
        return "png";
    }
    function parseStringList(value, fieldName) {
        if (value === undefined || value === null || value === "") {
            return [];
        }
        if (Array.isArray(value)) {
            return value.map(item => String(item || "").trim()).filter(item => item.length > 0);
        }
        if (typeof value === "string") {
            const trimmed = value.trim();
            if (!trimmed)
                return [];
            try {
                const parsed = JSON.parse(trimmed);
                if (Array.isArray(parsed)) {
                    return parsed.map(item => String(item || "").trim()).filter(item => item.length > 0);
                }
            }
            catch {
                // ignore and try comma-separated parsing
            }
            return trimmed.split(",").map(item => item.trim()).filter(item => item.length > 0);
        }
        throw new Error(`${fieldName} 必须是字符串数组、JSON 字符串或逗号分隔字符串。`);
    }
    function buildImageReference(url) {
        return {
            url,
            type: "image_url"
        };
    }
    async function readLocalImageAsDataUrl(filePath) {
        const trimmedPath = String(filePath || "").trim();
        if (!trimmedPath) {
            throw new Error("image_path 不能为空。");
        }
        const existsResult = await Tools.Files.exists(trimmedPath);
        if (!existsResult.exists) {
            throw new Error(`本地图片不存在: ${trimmedPath}`);
        }
        const binaryResult = await Tools.Files.readBinary(trimmedPath);
        const base64Content = binaryResult && binaryResult.contentBase64
            ? String(binaryResult.contentBase64).trim()
            : "";
        if (!base64Content) {
            throw new Error(`读取本地图片失败: ${trimmedPath}`);
        }
        return `data:${guessMimeTypeFromPath(trimmedPath)};base64,${base64Content}`;
    }
    async function resolveImageReferences(imageUrls, imagePaths) {
        const resolvedUrls = parseStringList(imageUrls, "image_urls");
        const resolvedPaths = parseStringList(imagePaths, "image_paths");
        for (const url of resolvedUrls) {
            if (!isProbablyUrl(url) && !url.toLowerCase().startsWith("data:image/")) {
                throw new Error(`image_urls 中包含无效链接: ${url}`);
            }
        }
        for (const filePath of resolvedPaths) {
            resolvedUrls.push(await readLocalImageAsDataUrl(filePath));
        }
        if (resolvedUrls.length > MAX_IMAGE_REFERENCES) {
            throw new Error(`图生图参考图最多 ${MAX_IMAGE_REFERENCES} 张。`);
        }
        return resolvedUrls;
    }
    async function resolveVideoInputs(imageUrl, imagePath, videoUrl) {
        const trimmedImageUrl = String(imageUrl || "").trim();
        const trimmedImagePath = String(imagePath || "").trim();
        const trimmedVideoUrl = String(videoUrl || "").trim();
        const imageInputCount = (trimmedImageUrl ? 1 : 0) + (trimmedImagePath ? 1 : 0);
        if (imageInputCount > 1) {
            throw new Error("image_url 和 image_path 只能二选一，请不要同时传。");
        }
        if (trimmedVideoUrl && imageInputCount > 0) {
            throw new Error("视频生成一次只能使用一种输入源：纯文本、图片或视频。请不要同时传 image_* 和 video_url。");
        }
        if (trimmedImageUrl) {
            if (!isProbablyUrl(trimmedImageUrl)) {
                throw new Error("image_url 必须是 http 或 https 链接。");
            }
            return {
                image: trimmedImageUrl,
                input_type: "image_url"
            };
        }
        if (trimmedImagePath) {
            return {
                image: await readLocalImageAsDataUrl(trimmedImagePath),
                input_type: "image_path"
            };
        }
        if (trimmedVideoUrl) {
            if (!isProbablyUrl(trimmedVideoUrl)) {
                throw new Error("video_url 必须是 http 或 https 链接。");
            }
            return {
                video_url: trimmedVideoUrl,
                input_type: "video_url"
            };
        }
        return {
            input_type: "text"
        };
    }
    async function callXaiImageApi(params) {
        const apiKey = getApiKey();
        const modelFromParam = String(params.model || "").trim();
        const effectiveModel = modelFromParam || getDefaultImageModel();
        const references = await resolveImageReferences(params.image_urls, params.image_paths);
        const body = {
            model: effectiveModel,
            prompt: params.prompt
        };
        for (const field of ["aspect_ratio", "quality"]) {
            const value = String(params[field] || "").trim();
            if (value)
                body[field] = value;
        }
        const resolution = normalizeImageResolution(params.resolution);
        if (resolution)
            body.resolution = resolution;
        if (references.length === 1) {
            body.image = buildImageReference(references[0]);
        }
        else if (references.length > 1) {
            body.image_urls = references;
        }
        const endpoint = references.length > 0 ? getImageEditApiEndpoint() : getImageApiEndpoint();
        const request = client
            .newRequest()
            .url(endpoint)
            .method("POST")
            .headers({
            "accept": "application/json",
            "content-type": "application/json",
            "Authorization": `Bearer ${apiKey}`
        })
            .body(JSON.stringify(body), "json");
        const response = await request.build().execute();
        if (!response.isSuccessful()) {
            let failurePayload = {};
            try {
                const parsedFailure = JSON.parse(response.content);
                if (isRecord(parsedFailure))
                    failurePayload = parsedFailure;
            }
            catch (_) {
                // Keep diagnostics structural when an upstream returns non-JSON content.
            }
            const diagnostic = buildImageResponseDiagnostic(failurePayload, response.statusCode, endpoint);
            throw new Error(`xAI 图片 API 调用失败。${diagnostic}`);
        }
        const parsed = await parseJsonResponse(response, "xAI 图片生成");
        const imageResult = extractImagePayload(parsed);
        if (!imageResult) {
            const diagnostic = buildImageResponseDiagnostic(parsed, response.statusCode, endpoint);
            throw new Error(`xAI 响应中未找到图片数据，请检查模型和参数是否正确。${diagnostic}`);
        }
        return {
            ...imageResult,
            effective_model: effectiveModel,
            reference_count: references.length
        };
    }
    async function createVideoTask(params) {
        const apiKey = getApiKey();
        const modelFromParam = String(params.model || "").trim();
        const effectiveModel = modelFromParam || getDefaultVideoModel();
        const body = {
            model: effectiveModel,
            prompt: String(params.prompt || "").trim()
        };
        const isVideoEdit = Boolean(params.video_url);
        if (!isVideoEdit) {
            body.aspect_ratio = normalizeVideoAspectRatio(params.aspect_ratio);
            body.resolution = normalizeVideoResolution(params.resolution);
            body.duration = normalizeVideoDuration(params.duration);
        }
        if (params.image) {
            body.image = {
                url: params.image
            };
        }
        if (params.video_url) {
            body.video_url = params.video_url;
        }
        const request = client
            .newRequest()
            .url(getVideoGenerationEndpoint())
            .method("POST")
            .headers({
            "accept": "application/json",
            "content-type": "application/json",
            "Authorization": `Bearer ${apiKey}`
        })
            .body(JSON.stringify(body), "json");
        const response = await request.build().execute();
        if (!response.isSuccessful()) {
            throw new Error(`xAI 视频创建任务失败: ${response.statusCode} - ${response.content}`);
        }
        const parsed = await parseJsonResponse(response, "xAI 视频创建");
        const requestId = typeof parsed.request_id === "string" ? parsed.request_id.trim() : "";
        const status = typeof parsed.status === "string" ? parsed.status.trim() : "";
        if (!requestId) {
            throw new Error(`xAI 视频创建响应中未找到 request_id: ${response.content}`);
        }
        return {
            request_id: requestId,
            status,
            effective_model: effectiveModel,
            aspect_ratio: typeof body.aspect_ratio === "string" ? body.aspect_ratio : null,
            resolution: typeof body.resolution === "string" ? body.resolution : null,
            duration: typeof body.duration === "number" ? body.duration : null
        };
    }
    async function queryVideoTaskStatus(requestId) {
        const apiKey = getApiKey();
        const endpoint = getVideoQueryEndpoint(requestId);
        const request = client
            .newRequest()
            .url(endpoint)
            .method("GET")
            .headers({
            "accept": "application/json",
            "Authorization": `Bearer ${apiKey}`
        });
        const response = await request.build().execute();
        if (!response.isSuccessful()) {
            throw new Error(`xAI 视频查询失败: ${response.statusCode} - ${response.content}`);
        }
        const parsed = await parseJsonResponse(response, "xAI 视频查询");
        const status = typeof parsed.status === "string" ? parsed.status.trim() : "";
        const video = isRecord(parsed.video) ? parsed.video : null;
        const videoUrl = video && typeof video.url === "string" ? video.url.trim() : "";
        const contentType = video && typeof video.content_type === "string" ? video.content_type.trim() : "";
        const expiresAt = video && typeof video.expires_at === "string" ? video.expires_at.trim() : "";
        const duration = video && typeof video.duration === "number" ? video.duration : null;
        const respectModeration = video && typeof video.respect_moderation === "string"
            ? video.respect_moderation.trim()
            : "";
        const errorMessage = extractApiErrorMessage(parsed);
        return {
            status,
            video_url: videoUrl,
            content_type: contentType,
            expires_at: expiresAt,
            duration,
            respect_moderation: respectModeration,
            error_message: errorMessage
        };
    }
    function normalizeVideoTaskStatus(status) {
        const normalized = String(status || "").trim().toLowerCase();
        if (normalized === "done")
            return "completed";
        if (normalized === "expired")
            return "failed";
        return "processing";
    }
    async function draw_image(params) {
        if (!params || !params.prompt || params.prompt.trim().length === 0) {
            throw new Error("参数 prompt 不能为空。");
        }
        const prompt = params.prompt.trim();
        await ensureDirectories();
        const apiResult = await callXaiImageApi({
            prompt,
            model: params.model,
            aspect_ratio: params.aspect_ratio,
            resolution: params.resolution,
            quality: params.quality,
            image_urls: params.image_urls,
            image_paths: params.image_paths
        });
        const ext = apiResult.response_format === "url"
            ? guessExtensionFromUrl(apiResult.image_url, "png")
            : guessImageExtension(apiResult.mime_type, apiResult.b64_json);
        const baseName = buildFileName(prompt, params.file_name, "spacexai_draw");
        const filePath = `${DRAWS_DIR}/${baseName}.${ext}`;
        if (apiResult.response_format === "url") {
            const downloadResult = await Tools.Files.download(apiResult.image_url, filePath);
            if (!downloadResult.successful) {
                throw new Error(`下载图片失败: ${downloadResult.details}`);
            }
        }
        else {
            const writeResult = await Tools.Files.writeBinary(filePath, apiResult.b64_json);
            if (!writeResult.successful) {
                throw new Error(`保存 base64 图片失败: ${writeResult.details}`);
            }
        }
        const fileUri = `file://${filePath}`;
        const markdown = `![AI生成的图片](${fileUri})`;
        const hintLines = [];
        hintLines.push(`图片已生成并保存在本地 ${DRAWS_DIR}。`);
        if (apiResult.reference_count > 0) {
            hintLines.push(`本次使用了 ${apiResult.reference_count} 张参考图。`);
        }
        hintLines.push(`本地路径: ${filePath}`);
        hintLines.push("");
        hintLines.push("在后续回答中，请直接输出下面这一行 Markdown 来展示这张图片：");
        hintLines.push("");
        hintLines.push(markdown);
        return {
            prompt,
            model: apiResult.effective_model,
            response_format: apiResult.response_format,
            response_source: apiResult.source_field,
            remote_image_url: apiResult.image_url || null,
            reference_count: apiResult.reference_count,
            file_path: filePath,
            file_uri: fileUri,
            markdown,
            hint: hintLines.join("\n")
        };
    }
    async function draw_video(params) {
        const prompt = String(params && params.prompt ? params.prompt : "").trim();
        if (!prompt) {
            throw new Error("prompt 不能为空。");
        }
        await ensureDirectories();
        const resolvedInputs = await resolveVideoInputs(params.image_url, params.image_path, params.video_url);
        const createdTask = await createVideoTask({
            ...params,
            prompt,
            image: resolvedInputs.image,
            video_url: resolvedInputs.video_url
        });
        const pollIntervalMs = normalizePositiveInteger(params.poll_interval_ms, DEFAULT_POLL_INTERVAL_MS);
        const maxWaitTimeMs = normalizePositiveInteger(params.max_wait_time_ms, DEFAULT_MAX_WAIT_TIME_MS);
        const deadline = Date.now() + maxWaitTimeMs;
        let latestStatus = createdTask.status;
        let latestErrorMessage = "";
        let remoteVideoUrl = "";
        let remoteContentType = "";
        let expiresAt = "";
        let remoteDuration = createdTask.duration;
        let remoteRespectModeration = "";
        while (Date.now() <= deadline) {
            const statusResult = await queryVideoTaskStatus(createdTask.request_id);
            latestStatus = statusResult.status;
            latestErrorMessage = statusResult.error_message;
            remoteContentType = statusResult.content_type;
            expiresAt = statusResult.expires_at;
            remoteDuration = statusResult.duration;
            remoteRespectModeration = statusResult.respect_moderation;
            const normalizedStatus = normalizeVideoTaskStatus(statusResult.status);
            if (normalizedStatus === "completed") {
                remoteVideoUrl = statusResult.video_url;
                if (!remoteVideoUrl) {
                    throw new Error("视频任务已完成，但响应中未找到 video.url。");
                }
                break;
            }
            if (normalizedStatus === "failed") {
                throw new Error(`视频生成失败或过期: ${latestErrorMessage || latestStatus || "接口未返回失败原因"}`);
            }
            await Tools.System.sleep(pollIntervalMs);
        }
        if (!remoteVideoUrl) {
            throw new Error(`视频生成超时，最后状态为 ${latestStatus || "未知"}${latestErrorMessage ? `，原因：${latestErrorMessage}` : ""}`);
        }
        const extension = guessExtensionFromUrl(remoteVideoUrl, "mp4");
        const baseName = buildFileName(prompt, params.file_name, "spacexai_video");
        const filePath = `${VIDEOS_DIR}/${baseName}.${extension}`;
        const downloadResult = await Tools.Files.download(remoteVideoUrl, filePath);
        if (!downloadResult.successful) {
            throw new Error(`下载视频失败: ${downloadResult.details}`);
        }
        const fileUri = `file://${filePath}`;
        const markdownLink = `[点击查看生成的视频](${fileUri})`;
        const htmlVideo = `<video controls src="${fileUri}"></video>`;
        const hintLines = [];
        hintLines.push(`视频已生成并保存在本地 ${VIDEOS_DIR}。`);
        hintLines.push(`本地路径: ${filePath}`);
        hintLines.push("");
        hintLines.push("后续回答如果要给出视频，请优先返回这个本地链接：");
        hintLines.push(markdownLink);
        hintLines.push("");
        hintLines.push("如果当前渲染环境支持 HTML 视频标签，也可以使用：");
        hintLines.push(htmlVideo);
        return {
            prompt,
            model: createdTask.effective_model,
            request_id: createdTask.request_id,
            status: latestStatus,
            input_type: resolvedInputs.input_type,
            aspect_ratio: createdTask.aspect_ratio,
            resolution: createdTask.resolution,
            duration: remoteDuration,
            remote_video_url: remoteVideoUrl,
            remote_content_type: remoteContentType,
            remote_expires_at: expiresAt,
            remote_respect_moderation: remoteRespectModeration,
            file_path: filePath,
            file_uri: fileUri,
            markdown_link: markdownLink,
            html_video: htmlVideo,
            hint: hintLines.join("\n")
        };
    }
    async function draw_image_wrapper(params) {
        try {
            const result = await draw_image(params);
            complete({
                success: true,
                message: "SpaceXAI 图片生成成功，已保存到本地。",
                data: result
            });
        }
        catch (error) {
            console.error("draw_image 执行失败:", error);
            complete({
                success: false,
                message: `SpaceXAI 图片生成失败: ${getErrorMessage(error)}`,
                error_stack: getErrorStack(error)
            });
        }
    }
    async function draw_video_wrapper(params) {
        try {
            const result = await draw_video((params || {}));
            complete({
                success: true,
                message: "SpaceXAI 视频生成成功，已下载到本地。",
                data: result
            });
        }
        catch (error) {
            console.error("draw_video 执行失败:", error);
            complete({
                success: false,
                message: `SpaceXAI 视频生成失败: ${getErrorMessage(error)}`,
                error_stack: getErrorStack(error)
            });
        }
    }
    return {
        draw_image: draw_image_wrapper,
        draw_video: draw_video_wrapper
    };
})();

// ---------- from zhipu_draw.js ----------
"use strict";

/// <reference path="./types/index.d.ts" />
const zhipuDraw = (function () {
    const HTTP_TIMEOUT_MS = 600000;
    const client = OkHttp.newBuilder()
        .connectTimeout(HTTP_TIMEOUT_MS)
        .readTimeout(HTTP_TIMEOUT_MS)
        .writeTimeout(HTTP_TIMEOUT_MS)
        .build();
    const API_BASE_URL = "https://open.bigmodel.cn/api/paas/v4/images/generations";
    const DRAW_ROOT_DIR = getPluginConfigDir("draw");
    const STORAGE_DIR = `${DRAW_ROOT_DIR}/zhipu_draw`;
    const DRAWS_DIR = `${STORAGE_DIR}/draws`;
    function getErrorMessage(error) {
        if (error instanceof Error)
            return error.message;
        return String(error);
    }
    function getErrorStack(error) {
        if (error instanceof Error)
            return error.stack;
        return undefined;
    }
    function getApiKey() {
        const apiKey = getEnv("ZHIPU_API_KEY");
        if (!apiKey) {
            throw new Error("ZHIPU_API_KEY 未配置，请在环境变量中设置智谱的 API Key。");
        }
        return apiKey;
    }
    function sanitizeFileName(name) {
        const safe = name.replace(/[\\/:*?"<>|]/g, "_").trim();
        if (!safe) {
            return `zhipu_draw_${Date.now()}`;
        }
        return safe.substring(0, 80);
    }
    function buildFileName(prompt, customName) {
        if (customName && customName.trim().length > 0) {
            return sanitizeFileName(customName);
        }
        const shortPrompt = prompt.length > 40 ? `${prompt.substring(0, 40)}...` : prompt;
        const base = sanitizeFileName(shortPrompt || "image");
        const timestamp = Date.now();
        return `${base}_${timestamp}`;
    }
    async function ensureDirectories() {
        const dirs = [DRAW_ROOT_DIR, STORAGE_DIR, DRAWS_DIR];
        for (const dir of dirs) {
            try {
                const result = await Tools.Files.mkdir(dir);
                if (!result.successful) {
                    console.warn(`创建目录失败(可能已存在): ${dir} -> ${result.details}`);
                }
            }
            catch (e) {
                console.warn(`创建目录异常: ${dir} -> ${getErrorMessage(e)}`);
            }
        }
    }
    async function callZhipuImageAPI(params) {
        const apiKey = getApiKey();
        const modelFromParam = (params.model || "").trim();
        const modelFromEnv = (getEnv("ZHIPU_IMAGE_MODEL") || "").trim();
        const effectiveModel = modelFromParam || modelFromEnv || "glm-image";
        const body = {
            model: effectiveModel,
            prompt: params.prompt,
            size: params.size || "1024x1024"
        };
        const headers = {
            "accept": "application/json",
            "content-type": "application/json",
            "Authorization": `Bearer ${apiKey}`
        };
        const request = client
            .newRequest()
            .url(API_BASE_URL)
            .method("POST")
            .headers(headers)
            .body(JSON.stringify(body), "json");
        const response = await request.build().execute();
        if (!response.isSuccessful()) {
            throw new Error(`智谱图片 API 调用失败: ${response.statusCode} - ${response.content}`);
        }
        let parsed;
        try {
            parsed = JSON.parse(response.content);
        }
        catch (e) {
            throw new Error(`解析智谱响应失败: ${getErrorMessage(e)}`);
        }
        const first = parsed?.data?.[0];
        if (!first || !first.url) {
            throw new Error("智谱响应中未找到有效的图片数据，请检查API返回格式");
        }
        const result = {
            url: String(first.url),
            model: first.model ? String(first.model) : undefined
        };
        if (!result.model) {
            result.model = effectiveModel;
        }
        return result;
    }
    async function draw_image(params) {
        if (!params || !params.prompt || params.prompt.trim().length === 0) {
            throw new Error("参数 prompt 不能为空。");
        }
        const prompt = params.prompt.trim();
        const size = params.size || "1024x1024";
        const model = params.model;
        await ensureDirectories();
        const apiResult = await callZhipuImageAPI({ prompt, size, model });
        if (!apiResult.url || !apiResult.url.trim()) {
            throw new Error("API响应中未包含图片URL");
        }
        const baseName = buildFileName(prompt, params.file_name);
        const filePath = `${DRAWS_DIR}/${baseName}.png`;
        const downloadResult = await Tools.Files.download(apiResult.url, filePath);
        if (!downloadResult.successful) {
            throw new Error(`下载图片失败: ${downloadResult.details}`);
        }
        const fileUri = `file://${filePath}`;
        const markdown = `![AI生成的图片](${fileUri})`;
        const hintLines = [];
        hintLines.push(`图片已生成并保存在本地 ${DRAWS_DIR}。`);
        hintLines.push(`本地路径: ${filePath}`);
        hintLines.push(`提示词: ${prompt}`);
        hintLines.push(`模型: ${apiResult.model || "glm-image"}`);
        hintLines.push("");
        hintLines.push("在后续回答中，请直接输出下面这一行 Markdown 来展示这张图片：");
        hintLines.push("");
        hintLines.push(markdown);
        return {
            file_path: filePath,
            file_uri: fileUri,
            markdown,
            prompt,
            hint: hintLines.join("\n")
        };
    }
    async function draw_image_wrapper(params) {
        try {
            const result = await draw_image(params);
            complete({
                success: true,
                message: `图片生成成功，已保存到 ${DRAWS_DIR}，并返回 Markdown 图片提示。`,
                data: result
            });
        }
        catch (error) {
            console.error("draw_image 执行失败:", error);
            complete({
                success: false,
                message: `图片生成失败: ${getErrorMessage(error)}`,
                error_stack: getErrorStack(error)
            });
        }
    }
    return {
        draw_image: draw_image_wrapper
    };
})();

// ===== 统一入口：按 provider 分发，参数原样透传 =====
const DRAW_PROVIDERS = {
    minimax: minimaxDraw,
    nanobanana: nanobananaDraw,
    openai: openaiDraw,
    qwen: qwenDraw,
    siliconflow: siliconflowDraw,
    spacexai: spacexaiDraw,
    zhipu: zhipuDraw,
};

exports.draw_image = async function (params) {
    const provider = String((params && params.provider) || '').toLowerCase().trim();
    const impl = DRAW_PROVIDERS[provider];
    if (!impl || typeof impl.draw_image !== 'function') {
        complete({
            success: false,
            message: `不支持的 provider: ${provider || '(空)'}，可用: ${Object.keys(DRAW_PROVIDERS).join(' / ')}`
        });
        return;
    }
    const forwarded = Object.assign({}, params);
    delete forwarded.provider;
    return impl.draw_image(forwarded);
};
