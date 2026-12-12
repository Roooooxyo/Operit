# Antigravity 供应商（ToolPkg 插件）

把 Google **Antigravity / Cloud Code Assist** 的 OAuth 登录与 Gemini 直连能力接入 Operit，
注册成模型配置里可选的一个 `apiProviderType`：`antigravity`。

## 目录

```
antigravity_provider/
├── manifest.json           # ToolPkg 清单
├── src/
│   ├── antigravity_core.ts # OAuth / token / loadCodeAssist / SSE 解析（无内存态）
│   ├── main.ts             # registerAiProvider + toolbox UI 注册
│   └── ui/login.ui.ts      # 登录页（内置 WebView / 系统浏览器 / 粘贴回调）
├── dist/                   # tsc 产物（manifest.main 指向 dist/main.js）
└── smoke_test.js           # 离线冒烟测试（mock OkHttp/ToolPkg）
```

## 构建

```bash
cd examples/antigravity_provider
tsc -p tsconfig.json          # 需要 TypeScript 5.x / 6.x
```

## 打包 / 安装

```bash
python3 - <<'EOF'
import zipfile, os
out = "antigravity_provider.toolpkg"
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    z.write("manifest.json", "manifest.json")
    for root, _, files in os.walk("dist"):
        for f in files:
            p = os.path.join(root, f)
            z.write(p, p)
print(out)
EOF
```

把 `.toolpkg` 拷到手机，在 Operit 的插件/工具包页面导入并启用。
`enabled_by_default` 故意设为 `false`，避免未登录时污染模型列表。

## 使用

1. 打开工具箱里的 **Antigravity 登录** 页面。
2. 点「开始登录（内置浏览器）」，在内嵌 WebView 完成 Google 登录；
   若 Google 拦截 WebView（提示浏览器不安全），点「用系统浏览器登录」，
   登录后浏览器会跳到 `http://localhost:51121/oauth-callback?...`（显示无法访问是正常的），
   复制地址栏整条链接，粘贴到页面输入框点「用回调链接完成登录」。
3. 登录成功后会调用 `loadCodeAssist` 拿 `cloudaicompanionProject`，
   缺失时自动 `onboardUser` 并轮询。
4. 到「模型配置」新建配置：供应商类型选 **Antigravity**，
   模型名填 `gemini-3-pro-high` / `gemini-3-flash` 等，API Key 留空即可
   （凭证来自插件配置目录的 `antigravity_auth.json`）。

## 实现要点

- OAuth：Google 桌面客户端 + `redirect_uri=http://localhost:51121/oauth-callback`，
  `access_type=offline`，`prompt=consent`，scope 含 `cloud-platform`、`aicode`、`cclog`、
  `experimentsandconfigs`。
- 请求：`POST https://cloudcode-pa.googleapis.com/v1internal:streamGenerateContent?alt=sse`
  body 为扁平结构：`{model, userAgent:"antigravity", requestType:"agent", project, contents,
  systemInstruction, generationConfig}`。
- 响应：SSE `data: {...}`，正文在 `candidates[].content.parts[].text`，
  也兼容外层包 `{"response": ...}`；usage 取自 `usageMetadata`。
- 工具调用沿用 Operit 的 XML 协议，插件不注入原生 functionDeclarations，
  宿主工具提示仍在 `SYSTEM` turn 里原样透传。
- token 自动刷新：距过期 60 秒内用 `refresh_token` 续期并写回。

## 已知限制

- Google 会检测 WebView UA；插件已设 Chrome UA，但仍可能被拒，请用「系统浏览器 + 粘贴回调」兜底。
- 尚未做 `aicode` v1alpha 路由、签名 envelope、thinkingLevel 精细映射；
  若上游返回 403/签名错误，需要把 `cli-proxy-api` 的 Hub envelope 逻辑补进
  `antigravity_core.ts` 的 `streamGenerateContent`。
- 图片/音频多模态尚未转换，目前只发文本 parts。
