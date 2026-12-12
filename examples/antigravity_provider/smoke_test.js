// 离线冒烟测试：不联网，验证注册、token 读取、请求体与 SSE 解析、stream chunk 输出。
const fs = require("fs");
const path = require("path");
const os = require("os");

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "agpkg-"));
const tokenPath = path.join(dir, "antigravity_auth.json");
fs.writeFileSync(
  tokenPath,
  JSON.stringify({
    access_token: "fake-access",
    refresh_token: "fake-refresh",
    expires_at: Date.now() + 3600 * 1000,
    project: "test-project",
    tier: "free-tier",
    email: "tester@example.com"
  })
);

let captured = null;
const chunks = [];
global.sendIntermediateResult = (value) => chunks.push(value);
global.ToolPkg = {
  registerAiProvider: (def) => {
    captured = def;
  },
  registerToolboxUiModule: () => {},
  getConfigDir: () => dir
};
global.Tools = {
  Files: {
    mkdir: async () => ({}),
    exists: async (p) => ({ exists: fs.existsSync(p) }),
    read: async (p) => ({ content: fs.readFileSync(p, "utf8") }),
    write: async (p, c) => {
      fs.writeFileSync(p, c);
      return {};
    },
    deleteFile: async (p) => {
      try {
        fs.unlinkSync(p);
      } catch (e) {}
      return {};
    }
  },
  System: { intent: async () => ({}) }
};

const sse =
  'data: {"response":{"candidates":[{"content":{"parts":[{"text":"你好，"}]}}]}}\n\n' +
  'data: {"response":{"candidates":[{"content":{"parts":[{"text":"主人。"}]}}],"usageMetadata":{"promptTokenCount":12,"candidatesTokenCount":5}}}\n\n';

let lastRequest = null;
global.OkHttp = {
  newBuilder: () => {
    const chain = {
      connectTimeout: () => chain,
      readTimeout: () => chain,
      writeTimeout: () => chain,
      build: () => ({
        newRequest: () => {
          const req = {
            url: (u) => {
              req._url = u;
              return req;
            },
            method: (m) => {
              req._method = m;
              return req;
            },
            headers: (h) => {
              req._headers = h;
              return req;
            },
            body: (b, t) => {
              req._body = b;
              req._bodyType = t;
              return req;
            },
            build: () => ({
              execute: async (options) => {
                lastRequest = req;
                if (req._url.indexOf("streamGenerateContent") >= 0) {
                  if (options && options.onIntermediateResult) {
                    options.onIntermediateResult({ type: "chunk", chunk: sse.slice(0, 90) });
                    options.onIntermediateResult({ type: "chunk", chunk: sse.slice(90) });
                  }
                  return { statusCode: 200, content: "" };
                }
                return { statusCode: 200, content: "{}" };
              }
            })
          };
          return req;
        }
      })
    };
    return chain;
  }
};

const main = require("./dist/main.js");

(async () => {
  const ok = main.registerToolPkg();
  console.log("registerToolPkg:", ok);
  console.log("provider id:", captured && captured.id);
  console.log("models:", captured.listModels.function().models.length);

  const result = await main.sendMessage({
    config: { modelName: "gemini-3-pro-high" },
    chatHistory: [
      { kind: "SYSTEM", content: "你是助手" },
      { kind: "USER", content: "在吗" }
    ],
    modelParameters: [{ id: "temperature", value: 0.6, enabled: true }],
    enableThinking: false,
    stream: true
  });

  console.log("stream chunks:", JSON.stringify(chunks));
  console.log("result text:", result.text);
  console.log("usage:", JSON.stringify(result.usage));
  console.log("request url:", lastRequest && lastRequest._url);
  console.log("request headers:", JSON.stringify(lastRequest && lastRequest._headers));
  const body = JSON.parse(lastRequest._body);
  console.log("body keys:", Object.keys(body).join(","));
  console.log("model/project:", body.model, body.project);
  console.log("contents:", JSON.stringify(body.contents));
  console.log("systemInstruction:", JSON.stringify(body.systemInstruction));
  console.log("generationConfig:", JSON.stringify(body.generationConfig));

  const estimate = main.calculateInputTokens({ chatHistory: [{ kind: "USER", content: "中文测试abc" }] });
  console.log("estimated tokens:", estimate.tokens);

  const conn = await main.testConnection({ config: {} });
  console.log("testConnection:", JSON.stringify(conn));
})();