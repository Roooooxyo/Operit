"use strict";
/* METADATA
{
  "name": "search",
  "enabledByDefault": true,
  "display_name": { "zh": "搜索（聚合）", "en": "Search (unified)" },
  "description": {
    "zh": "把 DuckDuckGo、Google、Tavily、智谱、必应/百度/搜狗/夸克聚合到 5 个工具里，用 provider / platform 参数切换。原有 API Key 环境变量全部保留。",
    "en": "DuckDuckGo, Google, Tavily, Zhipu and Bing/Baidu/Sogou/Quark unified into 5 tools selected by provider/platform. All existing API key env vars are preserved."
  },
  "env": [
  {
    "name": "TAVILY_API_KEY",
    "description": {
      "zh": "TAVILY_API_KEY",
      "en": "TAVILY_API_KEY"
    },
    "required": false
  },
  {
    "name": "ZHIPU_SEARCH_API_KEY",
    "description": {
      "zh": "智谱搜索专用 API Key（与生图 Key 独立）",
      "en": "Zhipu Search API Key (independent from draw Key)"
    },
    "required": false
  }
],
  "category": "Search",
  "tools": [
    {
      "name": "web_search",
      "description": { "zh": "网页搜索。provider: duckduckgo / google / tavily / zhipu。", "en": "Web search. provider: duckduckgo / google / tavily / zhipu." },
      "parameters": [
        { "name": "provider", "description": { "zh": "搜索源，默认 duckduckgo", "en": "Provider, defaults to duckduckgo" }, "type": "string", "required": false },
        { "name": "query", "description": { "zh": "搜索词", "en": "Query" }, "type": "string", "required": true },
        { "name": "count", "description": { "zh": "返回条数", "en": "Result count" }, "type": "number", "required": false }
      ]
    },
    {
      "name": "scholar_search",
      "description": { "zh": "学术搜索（Google Scholar，可用镜像）。", "en": "Academic search via Google Scholar (mirror supported)." },
      "parameters": [
        { "name": "query", "description": { "zh": "检索词", "en": "Query" }, "type": "string", "required": true },
        { "name": "mirror", "description": { "zh": "是否用镜像站", "en": "Use mirror site" }, "type": "boolean", "required": false }
      ]
    },
    {
      "name": "fetch_content",
      "description": { "zh": "抓取网页正文。provider: duckduckgo / tavily。", "en": "Fetch page content. provider: duckduckgo / tavily." },
      "parameters": [
        { "name": "provider", "description": { "zh": "抓取实现，默认 duckduckgo", "en": "Implementation, defaults to duckduckgo" }, "type": "string", "required": false },
        { "name": "url", "description": { "zh": "目标网址", "en": "Target URL" }, "type": "string", "required": true }
      ]
    },
    {
      "name": "tavily_extra",
      "description": { "zh": "Tavily 扩展能力：action=extract / crawl / map。", "en": "Tavily extras: action=extract / crawl / map." },
      "parameters": [
        { "name": "action", "description": { "zh": "extract / crawl / map", "en": "extract / crawl / map" }, "type": "string", "required": true },
        { "name": "url", "description": { "zh": "目标网址", "en": "Target URL" }, "type": "string", "required": false },
        { "name": "urls", "description": { "zh": "批量网址（extract 用）", "en": "URL list for extract" }, "type": "array", "required": false }
      ]
    },
    {
      "name": "image_search",
      "description": { "zh": "图片搜索。platform: duckduckgo / wikimedia / ecosia / pexels / pixabay / bing。", "en": "Image search. platform: duckduckgo / wikimedia / ecosia / pexels / pixabay / bing." },
      "parameters": [
        { "name": "platform", "description": { "zh": "图片源", "en": "Platform" }, "type": "string", "required": true },
        { "name": "query", "description": { "zh": "检索词", "en": "Query" }, "type": "string", "required": true }
      ]
    }
  ]
}
*/

// ---------- from duckduckgo.js ----------
/*
METADATA
{
    "name": "duckduckgo",

    "display_name": {
        "zh": "DuckDuckGo 搜索",
        "en": "DuckDuckGo Search"
    },
    "description": { "zh": "使用DuckDuckGo进行网络搜索和内容抓取。", "en": "Use DuckDuckGo for web search and content extraction." },
    "category": "Search",
    "tools": [
        {
            "name": "search",
            "description": { "zh": "执行DuckDuckGo搜索并返回格式化的结果。", "en": "Run a DuckDuckGo search and return formatted results." },
            "parameters": [
                {
                    "name": "query",
                    "description": { "zh": "搜索查询字符串", "en": "Search query string." },
                    "type": "string",
                    "required": true
                },
                {
                    "name": "max_results",
                    "description": { "zh": "返回的最大结果数 (默认: 10)", "en": "Maximum number of results to return (default: 10)." },
                    "type": "string",
                    "required": false
                }
            ]
        },
        {
            "name": "fetch_content",
            "description": { "zh": "从网页URL抓取和解析内容。", "en": "Fetch and parse content from a webpage URL." },
            "parameters": [
                {
                    "name": "url",
                    "description": { "zh": "要抓取内容的网页URL", "en": "Webpage URL to fetch and parse." },
                    "type": "string",
                    "required": true
                }
            ]
        }
    ]
}*/
const duckduckgo = (function () {
    const client = OkHttp.newClient();
    const BASE_URL = "https://html.duckduckgo.com/html/";
    /**
     * A simple rate limiter to avoid sending too many requests.
     */
    class RateLimiter {
        constructor(requestsPerMinute = 30) {
            this.requestsPerMinute = requestsPerMinute;
            this.requests = [];
        }
        async acquire() {
            const now = Date.now();
            // Remove requests older than 1 minute (60000 ms)
            this.requests = this.requests.filter(reqTime => now - reqTime < 60000);
            if (this.requests.length >= this.requestsPerMinute) {
                const timeSinceFirstRequest = now - this.requests[0];
                const waitTime = 60000 - timeSinceFirstRequest;
                if (waitTime > 0) {
                    await new Promise(resolve => setTimeout(resolve, waitTime));
                }
            }
            this.requests.push(Date.now());
        }
    }
    const searchRateLimiter = new RateLimiter(30);
    const fetchRateLimiter = new RateLimiter(20);
    /**
     * Decodes basic HTML entities.
     * @param text The text to decode.
     * @returns Decoded text.
     */
    function decodeHtmlEntities(text) {
        return text.replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'");
    }
    /**
     * Search DuckDuckGo and return formatted results.
     * @param params Search parameters including query and max_results.
     * @returns A formatted string of search results.
     */
    async function search(params) {
        const { query } = params;
        let max_results = 10;
        if (params.max_results) {
            const parsedMaxResults = parseInt(params.max_results, 10);
            if (!isNaN(parsedMaxResults)) {
                max_results = parsedMaxResults;
            }
        }
        if (!query) {
            throw new Error("查询不能为空");
        }
        await searchRateLimiter.acquire();
        console.log(`正在从DuckDuckGo搜索: ${query}`);
        const request = client.newRequest()
            .url(BASE_URL)
            .method('POST')
            .body({ q: query, b: '', kl: '' }, 'form')
            .headers({
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        });
        const response = await request.build().execute();
        if (!response.isSuccessful()) {
            throw new Error(`HTTP 错误! 状态码: ${response.statusCode}`);
        }
        const html = response.content;
        const results = [];
        const resultRegex = /<h2 class="result__title">[\s\S]*?<a.*?href="([^"]+)".*?>([\s\S]+?)<\/a>[\s\S]*?<\/h2>[\s\S]*?<a class="result__snippet".*?>([\s\S]+?)<\/a>/g;
        let match;
        while ((match = resultRegex.exec(html)) !== undefined) {
            if (results.length >= max_results) {
                break;
            }
            let link = match[1];
            if (link.includes('y.js')) {
                continue; // Skip ads
            }
            if (link.startsWith('//duckduckgo.com/l/?uddg=')) {
                try {
                    link = decodeURIComponent(link.split('uddg=')[1].split('&')[0]);
                }
                catch (e) {
                    console.error(`URL 解码失败: ${link}`);
                }
            }
            const title = decodeHtmlEntities(match[2].replace(/<[^>]*>/g, '').trim());
            const snippet = decodeHtmlEntities(match[3].replace(/<[^>]*>/g, '').trim());
            results.push({ title, link, snippet, position: results.length + 1 });
        }
        console.log(`成功找到 ${results.length} 个结果`);
        return format_results_for_llm(results);
    }
    /**
     * Fetch and parse content from a webpage URL.
     * @param params Parameters including the URL to fetch.
     * @returns The cleaned text content of the webpage.
     */
    async function fetch_content(params) {
        const { url } = params;
        if (!url) {
            throw new Error("URL不能为空");
        }
        await fetchRateLimiter.acquire();
        console.log(`正在抓取内容: ${url}`);
        try {
            const request = client.newRequest()
                .url(url)
                .method('GET')
                .headers({ "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" });
            const response = await request.build().execute();
            if (!response.isSuccessful()) {
                throw new Error(`无法访问网页 (${response.statusCode})`);
            }
            let text = response.content;
            text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
            text = text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
            text = text.replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '');
            text = text.replace(/<header[^>]*>[\s\S]*?<\/header>/gi, '');
            text = text.replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '');
            text = text.replace(/<[^>]+>/g, ' ');
            text = text.replace(/\s+/g, ' ').trim();
            if (text.length > 8000) {
                text = text.substring(0, 8000) + "... [内容被截断]";
            }
            console.log(`成功抓取并解析内容 (${text.length} 字符)`);
            return text;
        }
        catch (error) {
            console.error(`从 ${url} 抓取内容时出错: ${error.message}`);
            return `错误: 从网页抓取内容时发生意外错误 (${error.message})`;
        }
    }
    /**
     * Formats search results into a readable string for LLMs.
     * @param results The list of search results.
     * @returns A formatted string.
     */
    function format_results_for_llm(results) {
        if (!results || results.length === 0) {
            return "没有为您的搜索查询找到结果。这可能是由于DuckDuckGo的机器人检测或查询没有匹配项。请尝试重新措辞您的搜索或在几分钟后重试。";
        }
        const output = results.map(r => `${r.position}. ${r.title}\n   URL: ${r.link}\n   摘要: ${r.snippet}`);
        return `找到 ${results.length} 个搜索结果:\n\n${output.join('\n\n')}`;
    }
    /**
     * Wraps function calls for standardized success/error handling.
     */
    async function duckduckgo_wrap(func, params, successMessage, failMessage) {
        try {
            console.log(`开始执行函数: ${func.name || '匿名函数'}`);
            const result = await func(params);
            complete({ success: true, message: successMessage, data: result });
        }
        catch (error) {
            console.error(`函数 ${func.name || '匿名函数'} 执行失败! 错误: ${error.message}`);
            complete({ success: false, message: `${failMessage}: ${error.message}`, error_stack: error.stack });
        }
    }
    return {
        search: (params) => duckduckgo_wrap(search, params, '搜索完成', '搜索失败'),
        fetch_content: (params) => duckduckgo_wrap(fetch_content, params, '内容抓取完成', '内容抓取失败'),
    };
})();

// ---------- from google_search.js ----------
const googleSearch = (function () {
    const GOOGLE_SEARCH_URL = "https://www.google.com/search";
    const GOOGLE_SCHOLAR_URL = "https://scholar.google.com/scholar";
    const GOOGLE_SCHOLAR_MIRRORS = [
        "https://xs.cntpj.com/scholar",
    ];
    const MAX_RESULTS = 20;
    function buildUrl(base, params) {
        const queryString = Object.entries(params)
            .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
            .join("&");
        return `${base}?${queryString}`;
    }
    function getHostname(rawUrl) {
        const match = rawUrl.trim().match(/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\/([^/?#]+)/);
        if (!match || !match[1]) {
            return rawUrl;
        }
        const authority = match[1];
        const host = authority.includes("@") ? authority.split("@").pop() || authority : authority;
        return host.replace(/:\d+$/, "");
    }
    async function fetchHtmlViaWebVisit(url) {
        const result = await Tools.Net.visit(url);
        // The result can be a string if the underlying tool returns a simple string.
        // We'll normalize it to a VisitWebResultData object.
        if (typeof result === "string") {
            return {
                url: url,
                title: "",
                content: result,
                links: [],
                toString: () => result,
            };
        }
        return result;
    }
    // 解析相关逻辑已移除，直接返回 visit 的纯文本结果
    async function performSearch(url, includeLinks = false, sourceName) {
        try {
            const result = await fetchHtmlViaWebVisit(url);
            const content = result.content || '';
            let parts = [];
            if (result.visitKey) {
                parts.push(`visit_key: ${result.visitKey}`);
            }
            if (includeLinks && result.links && result.links.length > 0) {
                const linksLines = result.links.map((link, index) => `[${index + 1}] ${link.text}`);
                parts.push(linksLines.join('\n'));
            }
            parts.push(content);
            return {
                success: true,
                message: `${sourceName} 搜索成功`,
                data: parts.join('\n\n')
            };
        }
        catch (error) {
            return {
                success: false,
                message: `${sourceName} 搜索失败: ${error.message}`
            };
        }
    }
    async function searchWeb(params) {
        if (!params.query || params.query.trim() === "") {
            throw new Error("请提供有效的 query 参数。");
        }
        const maxResults = Math.min(Math.max(params.max_results || 10, 1), MAX_RESULTS);
        const language = params.language || "en";
        const region = params.region || "us";
        const url = buildUrl(GOOGLE_SEARCH_URL, {
            q: params.query,
            hl: language,
            gl: region,
            num: String(maxResults),
            pws: "0",
        });
        return performSearch(url, params.includeLinks, "Google");
    }
    async function searchScholar(params) {
        if (!params.query || params.query.trim() === "") {
            throw new Error("请提供有效的 query 参数。");
        }
        const maxResults = Math.min(Math.max(params.max_results || 10, 1), MAX_RESULTS);
        const language = params.language || "en";
        const url = buildUrl(GOOGLE_SCHOLAR_URL, {
            q: params.query,
            hl: language,
            as_sdt: "0,5",
            num: String(maxResults)
        });
        return performSearch(url, params.includeLinks, "Google Scholar");
    }
    async function searchScholarMirror(params) {
        if (!params.query || params.query.trim() === "") {
            throw new Error("请提供有效的 query 参数。");
        }
        const maxResults = Math.min(Math.max(params.max_results || 10, 1), MAX_RESULTS);
        const language = params.language || "en";
        const mirrorUrls = GOOGLE_SCHOLAR_MIRRORS.map(mirror => buildUrl(mirror, {
            q: params.query,
            hl: language,
            as_sdt: "0,5",
            num: String(maxResults)
        }));
        if (mirrorUrls.length === 0) {
            return {
                success: false,
                message: "没有可用的 Google Scholar 镜像地址。"
            };
        }
        let lastError = null;
        for (const currentUrl of mirrorUrls) {
            try {
                const searchResult = await performSearch(currentUrl, params.includeLinks, `Google Scholar 镜像 (${getHostname(currentUrl)})`);
                if (searchResult.success && searchResult.data) {
                    // Check for CAPTCHA in the content
                    if (searchResult.data.includes("recaptcha") || searchResult.data.includes("人机身份验证")) {
                        throw new Error("CAPTCHA required");
                    }
                    return searchResult;
                }
                // If performSearch itself fails, it will throw and be caught below.
            }
            catch (error) {
                lastError = error;
                console.log(`Attempt with ${currentUrl} failed: ${error.message}`);
            }
        }
        return {
            success: false,
            message: `Google Scholar 镜像搜索在尝试所有镜像后失败: ${lastError?.message || 'Unknown error'}`
        };
    }
    async function main() {
        console.log("--- Testing Web Search ---");
        const webResult = await searchWeb({ query: "TypeScript" });
        console.log(JSON.stringify(webResult, null, 2));
        console.log("\n--- Testing Scholar Search ---");
        const scholarResult = await searchScholar({ query: "Large Language Models" });
        console.log(JSON.stringify(scholarResult, null, 2));
        console.log("\n--- Testing Scholar Mirror Search ---");
        const scholarMirrorResult = await searchScholarMirror({ query: "Quantum Computing" });
        console.log(JSON.stringify(scholarMirrorResult, null, 2));
    }
    function wrap(coreFunction) {
        return async (params) => {
            // The core function expects the params object directly.
            return coreFunction(params);
        };
    }
    return {
        search_web: searchWeb,
        search_scholar: searchScholar,
        search_scholar_mirror: searchScholarMirror,
        main,
        wrap,
    };
})();

// ---------- from tavily.js ----------
const tavily = (function () {
    const client = OkHttp.newClient();
    const BASE_URLS = {
        search: 'https://api.tavily.com/search',
        extract: 'https://api.tavily.com/extract',
        crawl: 'https://api.tavily.com/crawl',
        map: 'https://api.tavily.com/map'
    };
    async function makeTavilyRequest(endpoint, params) {
        const apiKey = getEnv("TAVILY_API_KEY");
        if (!apiKey) {
            throw new Error("Tavily API key is not set. Please configure it in the environment variables.");
        }
        const requestBody = { ...params };
        const headers = {
            'accept': 'application/json',
            'content-type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        };
        try {
            const request = client.newRequest()
                .url(endpoint)
                .method('POST')
                .headers(headers)
                .body(JSON.stringify(requestBody), 'json');
            const response = await request.build().execute();
            if (!response.isSuccessful()) {
                throw new Error(`Tavily API Error: ${response.statusCode} - ${response.content}`);
            }
            return JSON.parse(response.content);
        }
        catch (error) {
            console.error(`Tavily request failed: ${error.message}`);
            throw error;
        }
    }
    function formatSearchResults(response) {
        const output = [];
        if (response.answer) {
            output.push(`Answer: ${response.answer}`);
        }
        output.push('Detailed Results:');
        response.results.forEach((result) => {
            output.push(`\nTitle: ${result.title}`);
            output.push(`URL: ${result.url}`);
            output.push(`Content: ${result.content}`);
            if (result.raw_content) {
                output.push(`Raw Content: ${result.raw_content}`);
            }
        });
        return output.join('\n');
    }
    function formatCrawlResults(response) {
        const output = [];
        output.push(`Crawl Results:`);
        output.push(`Base URL: ${response.base_url}`);
        output.push('\nCrawled Pages:');
        response.results.forEach((page, index) => {
            output.push(`\n[${index + 1}] URL: ${page.url}`);
            if (page.raw_content) {
                const contentPreview = page.raw_content.length > 200
                    ? page.raw_content.substring(0, 200) + "..."
                    : page.raw_content;
                output.push(`Content: ${contentPreview}`);
            }
        });
        return output.join('\n');
    }
    function formatMapResults(response) {
        const output = [];
        output.push(`Site Map Results:`);
        output.push(`Base URL: ${response.base_url}`);
        output.push('\nMapped Pages:');
        response.results.forEach((page, index) => {
            output.push(`\n[${index + 1}] URL: ${page}`);
        });
        return output.join('\n');
    }
    async function search(params) {
        const response = await makeTavilyRequest(BASE_URLS.search, params);
        return formatSearchResults(response);
    }
    async function extract(params) {
        const response = await makeTavilyRequest(BASE_URLS.extract, params);
        // Extract uses the same format as search
        return formatSearchResults(response);
    }
    async function crawl(params) {
        const response = await makeTavilyRequest(BASE_URLS.crawl, params);
        return formatCrawlResults(response);
    }
    async function map(params) {
        const response = await makeTavilyRequest(BASE_URLS.map, params);
        return formatMapResults(response);
    }
    async function wrap(func, params, successMessage, failMessage) {
        try {
            const result = await func(params);
            complete({ success: true, message: successMessage, data: result });
        }
        catch (error) {
            console.error(`Function ${func.name} failed! Error: ${error.message}`);
            complete({ success: false, message: `${failMessage}: ${error.message}`, error_stack: error.stack });
        }
    }
    return {
        search: (p) => wrap(search, p, '搜索成功', '搜索失败'),
        extract: (p) => wrap(extract, p, '提取成功', '提取失败'),
        crawl: (p) => wrap(crawl, p, '爬取成功', '爬取失败'),
        map: (p) => wrap(map, p, '映射成功', '映射失败')
    };
})();

// ---------- from zhipu_search.js ----------
/// <reference path="./types/index.d.ts" />
const zhipuSearch = (function () {
    const API_URL = "https://open.bigmodel.cn/api/paas/v4/web_search";
    const TIMEOUT = 60000;
    const client = OkHttp.newBuilder()
        .connectTimeout(TIMEOUT)
        .readTimeout(TIMEOUT)
        .writeTimeout(TIMEOUT)
        .build();
    function getApiKey(providedKey) {
        if (providedKey)
            return providedKey;
        let key = getEnv("ZHIPU_SEARCH_API_KEY");
        if (key)
            return key;
        key = getEnv("DEFAULT_API_KEY");
        return key || "";
    }
    async function httpPost(body, apiKey) {
        const key = getApiKey(apiKey || undefined);
        if (!key) {
            throw new Error("未设置 API Key，请配置 ZHIPU_SEARCH_API_KEY 环境变量或在调用时传入 api_key 参数");
        }
        const request = client
            .newRequest()
            .url(API_URL)
            .method("POST")
            .header("Authorization", "Bearer " + key)
            .header("Content-Type", "application/json")
            .body(JSON.stringify(body), "json");
        const response = await request.build().execute();
        const content = response.content;
        if (!response.isSuccessful()) {
            throw new Error("HTTP " + response.statusCode + ": " + content);
        }
        return JSON.parse(content);
    }
    async function search(params) {
        const body = {
            search_query: params.query,
            search_engine: params.engine || "search_std",
            search_intent: true,
            count: params.count || 10,
            content_size: params.content_size || "medium"
        };
        if (params.recency) {
            body.search_recency_filter = params.recency;
        }
        const result = await httpPost(body, params.api_key);
        let results = [];
        if (result.search_result && Array.isArray(result.search_result)) {
            results = result.search_result.map((item) => ({
                title: item.title,
                content: item.content,
                link: item.link,
                media: item.media,
                icon: item.icon,
                publish_date: item.publish_date,
                refer: item.refer
            }));
        }
        let intent = null;
        if (result.search_intent && result.search_intent.length > 0) {
            intent = result.search_intent[0] || null;
        }
        return {
            success: true,
            query: params.query,
            id: result.id,
            intent,
            results,
            count: results.length
        };
    }
    async function test() {
        const body = {
            search_query: "hi",
            search_engine: "search_std",
            search_intent: false,
            count: 1
        };
        const start = Date.now();
        const result = await httpPost(body, null);
        const latency = Date.now() - start;
        return {
            success: true,
            latency,
            id: result.id
        };
    }
    async function searchWrapper(params) {
        try {
            const result = await search(params);
            complete({
                success: true,
                message: "搜索完成，找到 " + result.count + " 条结果",
                data: result
            });
        }
        catch (error) {
            complete({
                success: false,
                message: "搜索失败：" + error.message,
                error_stack: error.stack
            });
        }
    }
    async function testWrapper() {
        try {
            const result = await test();
            complete({
                success: true,
                message: "连接成功，延迟 " + result.latency + "ms",
                data: result
            });
        }
        catch (error) {
            complete({
                success: false,
                message: "测试失败：" + error.message,
                error_stack: error.stack
            });
        }
    }
    return {
        search: searchWrapper,
        test: testWrapper
    };
})();

// ---------- from various_search.js ----------
const various_search = (function () {
    function normalizeText(input) {
        if (!input)
            return "";
        return String(input).toLowerCase().replace(/[\s\-_.,;:!?()[\]{}"'`~@#$%^&*+=|\\/<>]+/g, "");
    }
    const OUTBOUND_PATH_HINTS = [
        "/link",
        "/url",
        "/redirect",
        "/jump",
        "/out",
        "/outlink",
        "/ulink",
        "/aladdin.php"
    ];
    const OUTBOUND_QUERY_KEYS = [
        "url",
        "u",
        "target",
        "targeturl",
        "target_url",
        "to",
        "dest",
        "destination",
        "redirect",
        "redirect_url"
    ];
    const MULTI_PART_TLDS = [
        "ac.uk",
        "co.jp",
        "co.uk",
        "com.au",
        "com.cn",
        "com.hk",
        "gov.cn",
        "net.au",
        "net.cn",
        "org.au",
        "org.cn",
        "org.uk"
    ];
    function normalizePath(pathname) {
        const normalized = String(pathname || "").replace(/\/+$/g, "");
        return normalized || "/";
    }
    function parseUrlParts(rawUrl, baseUrl) {
        const rawText = String(rawUrl || "").trim();
        if (!rawText) {
            return null;
        }
        let absoluteText = rawText;
        if (absoluteText.startsWith("//")) {
            absoluteText = `https:${absoluteText}`;
        }
        else if (!/^[a-z]+:\/\//i.test(absoluteText)) {
            if (!absoluteText.startsWith("/")) {
                return null;
            }
            const base = baseUrl ? parseUrlParts(baseUrl, "") : null;
            if (!base) {
                return null;
            }
            absoluteText = `${base.protocol}//${base.host}${absoluteText}`;
        }
        const match = absoluteText.match(/^(https?):\/\/([^\/?#]+)([^?#]*)(\?[^#]*)?(?:#.*)?$/i);
        if (!match) {
            return null;
        }
        const protocol = `${match[1].toLowerCase()}:`;
        const host = match[2].toLowerCase();
        const hostname = host.replace(/:\d+$/, "");
        const pathname = normalizePath(match[3] || "/");
        const search = match[4] || "";
        return {
            href: `${protocol}//${host}${pathname}${search}`,
            protocol,
            host,
            hostname,
            pathname,
            search
        };
    }
    function normalizeUrl(rawUrl, baseUrl) {
        const parsed = parseUrlParts(rawUrl, baseUrl);
        return parsed ? parsed.href : "";
    }
    function parseSearchEntries(searchText) {
        const search = String(searchText || "").replace(/^\?/, "");
        if (!search) {
            return [];
        }
        return search
            .split("&")
            .map((item) => item.trim())
            .filter(Boolean)
            .map((item) => {
            const equalIndex = item.indexOf("=");
            if (equalIndex === -1) {
                return [item, ""];
            }
            return [item.slice(0, equalIndex), item.slice(equalIndex + 1)];
        });
    }
    function getSiteDomain(hostname) {
        const parts = String(hostname || "").toLowerCase().split(".").filter(Boolean);
        if (parts.length <= 2) {
            return String(hostname || "").toLowerCase();
        }
        const lastTwo = parts.slice(-2).join(".");
        if (MULTI_PART_TLDS.includes(lastTwo) && parts.length >= 3) {
            return parts.slice(-3).join(".");
        }
        return lastTwo;
    }
    function countPathSegments(pathname) {
        return normalizePath(pathname).split("/").filter(Boolean).length;
    }
    function getSortedSearch(searchText) {
        return parseSearchEntries(searchText)
            .sort((left, right) => {
            if (left[0] === right[0]) {
                return left[1].localeCompare(right[1]);
            }
            return left[0].localeCompare(right[0]);
        })
            .map(([key, value]) => `${key}=${value}`)
            .join("&");
    }
    function toComparableUrl(rawUrl) {
        if (!rawUrl)
            return "";
        const parsed = parseUrlParts(rawUrl, "");
        if (!parsed) {
            return String(rawUrl).trim();
        }
        const search = getSortedSearch(parsed.search);
        return `${parsed.protocol}//${parsed.host}${parsed.pathname}${search ? `?${search}` : ""}`;
    }
    function getLinkText(link) {
        const text = link && (link.text || link.title || link.name);
        return text ? String(text).replace(/\s+/g, " ").trim() : "";
    }
    function looksLikeUiText(text) {
        const raw = String(text || "").replace(/\s+/g, " ").trim();
        const normalized = normalizeText(text);
        if (!normalized)
            return true;
        if (/^\d+$/.test(normalized))
            return true;
        if (!/[a-z0-9\u4e00-\u9fa5]/i.test(raw))
            return true;
        if (normalized.length === 1)
            return true;
        if (normalized.length === 2 && /^[a-z0-9]+$/i.test(normalized))
            return true;
        return false;
    }
    function looksLikeSearchLandingUrl(rawUrl, sourceUrl) {
        if (!rawUrl || !sourceUrl)
            return false;
        const candidate = parseUrlParts(rawUrl, sourceUrl);
        const source = parseUrlParts(sourceUrl, "");
        if (!candidate || !source)
            return false;
        if (toComparableUrl(candidate.href) === toComparableUrl(source.href)) {
            return true;
        }
        if (candidate.host !== source.host) {
            return false;
        }
        const candidateSearch = getSortedSearch(candidate.search);
        const sourceSearch = getSortedSearch(source.search);
        if (candidate.pathname === "/" && !candidateSearch) {
            return true;
        }
        return candidate.pathname === source.pathname && (!candidateSearch || candidateSearch === sourceSearch);
    }
    function looksLikeOutboundWrapper(rawUrl, sourceUrl) {
        const candidate = parseUrlParts(rawUrl, sourceUrl);
        const source = parseUrlParts(sourceUrl, "");
        if (!candidate || !source || candidate.host !== source.host) {
            return false;
        }
        const path = candidate.pathname.toLowerCase();
        if (OUTBOUND_PATH_HINTS.some((hint) => path === hint || path.endsWith(hint))) {
            return true;
        }
        const search = candidate.search.replace(/^\?/, "");
        return OUTBOUND_QUERY_KEYS.some((key) => new RegExp(`(?:^|&)${key}(?:=|&|$)`, "i").test(search));
    }
    function looksLikeSameSiteSectionUrl(rawUrl, sourceUrl) {
        const candidate = parseUrlParts(rawUrl, sourceUrl);
        const source = parseUrlParts(sourceUrl, "");
        if (!candidate || !source) {
            return false;
        }
        if (candidate.host === source.host) {
            return false;
        }
        if (getSiteDomain(candidate.hostname) !== getSiteDomain(source.hostname)) {
            return false;
        }
        if (looksLikeOutboundWrapper(candidate.href, source.href)) {
            return false;
        }
        return countPathSegments(candidate.pathname) <= 1;
    }
    function classifyLinkTarget(rawUrl, sourceUrl) {
        const text = String(rawUrl || "").trim();
        if (!text) {
            return "invalid";
        }
        const lowered = text.toLowerCase();
        if (lowered.startsWith("javascript:") || lowered.startsWith("#")) {
            return "invalid";
        }
        const candidate = parseUrlParts(rawUrl, sourceUrl);
        const source = parseUrlParts(sourceUrl, "");
        if (!candidate || !source) {
            return "invalid";
        }
        if (looksLikeSearchLandingUrl(candidate.href, source.href)) {
            return "landing";
        }
        if (looksLikeOutboundWrapper(candidate.href, source.href)) {
            return "wrapper";
        }
        if (candidate.host === source.host) {
            return "internal";
        }
        if (looksLikeSameSiteSectionUrl(candidate.href, source.href)) {
            return "internal";
        }
        if (getSiteDomain(candidate.hostname) === getSiteDomain(source.hostname)) {
            return "internal";
        }
        return "external";
    }
    function looksLikeInternalNavigationUrl(rawUrl, sourceUrl) {
        const type = classifyLinkTarget(rawUrl, sourceUrl);
        return type === "invalid" || type === "landing" || type === "internal";
    }
    function extractUrlsFromText(rawText) {
        if (!rawText)
            return [];
        const text = String(rawText);
        const matches = text.match(/https?:\/\/[^\s)\]>"']+/g) || [];
        const unique = [];
        for (const url of matches) {
            if (!unique.includes(url))
                unique.push(url);
        }
        return unique;
    }
    function extractBestUrlFromText(rawText, sourceUrl) {
        const urls = extractUrlsFromText(rawText);
        const meaningful = urls.find((item) => {
            const type = classifyLinkTarget(item, sourceUrl);
            return type === "external" || type === "wrapper";
        });
        return meaningful || urls[0] || "";
    }
    function stripLeadingLinkDump(rawContent) {
        const lines = String(rawContent || "").split(/\r?\n/);
        let index = 0;
        while (index < lines.length && !lines[index].trim()) {
            index++;
        }
        let dumpedLinkCount = 0;
        while (index < lines.length && /^\[\d+\]\s/.test(lines[index].trim())) {
            dumpedLinkCount++;
            index++;
        }
        if (dumpedLinkCount === 0) {
            return String(rawContent || "");
        }
        while (index < lines.length && !lines[index].trim()) {
            index++;
        }
        return lines.slice(index).join('\n');
    }
    function collectLinkCandidates(link, sourceUrl) {
        const values = [
            link?.realUrl,
            link?.real_url,
            link?.targetUrl,
            link?.target_url,
            link?.originUrl,
            link?.origin_url,
            link?.href,
            link?.url,
            link?.target,
            link?.rawUrl,
            link?.link
        ];
        const unique = [];
        for (const value of values) {
            const normalized = normalizeUrl(value ? String(value).trim() : "", sourceUrl);
            if (normalized && !unique.includes(normalized)) {
                unique.push(normalized);
            }
        }
        return unique;
    }
    function pickBestLinkUrl(link, sourceUrl) {
        const candidates = collectLinkCandidates(link, sourceUrl);
        const meaningful = candidates.find((item) => {
            const type = classifyLinkTarget(item, sourceUrl);
            return type === "external" || type === "wrapper";
        });
        if (meaningful)
            return meaningful;
        const fromText = extractBestUrlFromText(getLinkText(link), sourceUrl);
        if (fromText)
            return fromText;
        return candidates[0] || "";
    }
    function scoreStructuralCandidate(text, url, sourceUrl, relativeIndex) {
        let score = 0;
        if (!text || looksLikeUiText(text)) {
            score -= 6;
        }
        else {
            score += 2;
        }
        const type = classifyLinkTarget(url, sourceUrl);
        if (type === "external") {
            score += 5;
        }
        else if (type === "wrapper") {
            score += 4;
        }
        else if (type === "landing" || type === "internal") {
            score -= 8;
        }
        else {
            score -= 4;
        }
        score -= relativeIndex * 0.15;
        return score;
    }
    function findResultBlockStart(links, sourceUrl, scanLimit = 48, windowSize = 6, minCandidates = 3) {
        const upperBound = Math.min(links.length, scanLimit);
        for (let start = 0; start < upperBound; start++) {
            let candidateCount = 0;
            const hosts = [];
            for (let offset = 0; offset < windowSize && start + offset < upperBound; offset++) {
                const link = links[start + offset];
                const text = getLinkText(link);
                const url = pickBestLinkUrl(link, sourceUrl);
                if (!text || looksLikeUiText(text)) {
                    continue;
                }
                const type = classifyLinkTarget(url, sourceUrl);
                if (type !== "external" && type !== "wrapper") {
                    continue;
                }
                candidateCount++;
                const parsed = parseUrlParts(url, sourceUrl);
                const host = parsed ? parsed.hostname : "";
                if (host && !hosts.includes(host)) {
                    hosts.push(host);
                }
            }
            if (candidateCount >= minCandidates && hosts.length >= 2) {
                return start;
            }
        }
        return 0;
    }
    function isClusteredResultLink(links, sourceUrl, targetIndex, radius = 3, minCandidates = 3) {
        let candidateCount = 0;
        const hosts = [];
        const start = Math.max(0, targetIndex - radius);
        const end = Math.min(links.length - 1, targetIndex + radius);
        for (let index = start; index <= end; index++) {
            const link = links[index];
            const text = getLinkText(link);
            const url = pickBestLinkUrl(link, sourceUrl);
            if (!text || looksLikeUiText(text)) {
                continue;
            }
            const type = classifyLinkTarget(url, sourceUrl);
            if (type !== "external" && type !== "wrapper") {
                continue;
            }
            candidateCount++;
            const parsed = parseUrlParts(url, sourceUrl);
            const host = parsed ? parsed.hostname : "";
            if (host && !hosts.includes(host)) {
                hosts.push(host);
            }
        }
        return candidateCount >= minCandidates && hosts.length >= 2;
    }
    function buildProbeIndexes(links, sourceUrl, maxCount = 8, probeWindow = 24) {
        const resultStart = findResultBlockStart(links, sourceUrl);
        return links
            .slice(resultStart, resultStart + probeWindow)
            .map((link, relativeIndex) => {
            const index = resultStart + relativeIndex;
            const text = getLinkText(link);
            const url = pickBestLinkUrl(link, sourceUrl);
            return {
                index,
                score: scoreStructuralCandidate(text, url, sourceUrl, relativeIndex)
            };
        })
            .filter((item) => item.score > -4 && isClusteredResultLink(links, sourceUrl, item.index))
            .slice(0, maxCount)
            .map((item) => item.index);
    }
    async function resolveLinkUrlsByVisitKey(response, sourceUrl, maxCount = 8) {
        if (!response || !response.visitKey || !response.links || !Array.isArray(response.links)) {
            return {};
        }
        const resolved = {};
        const indexes = buildProbeIndexes(response.links, sourceUrl, maxCount);
        const tasks = indexes.map(async (index) => {
            try {
                const follow = await Tools.Net.visit({
                    visit_key: response.visitKey,
                    link_number: index + 1
                });
                const followUrl = follow && follow.url ? normalizeUrl(String(follow.url), sourceUrl) : "";
                const followContent = follow && follow.content ? String(follow.content) : "";
                const contentUrl = extractBestUrlFromText(followContent, sourceUrl);
                resolved[index] = {
                    url: chooseBestUrl("", followUrl, sourceUrl) || chooseBestUrl("", contentUrl, sourceUrl)
                };
            }
            catch (error) {
                console.error(`[resolveLinkUrlsByVisitKey] link ${index + 1} failed: ${error.message}`);
                resolved[index] = { url: "" };
            }
        });
        await Promise.all(tasks);
        return resolved;
    }
    function chooseBestUrl(directUrl, resolvedUrl, sourceUrl) {
        const candidates = [resolvedUrl, directUrl].filter(Boolean);
        for (const candidate of candidates) {
            if (classifyLinkTarget(candidate, sourceUrl) === "external") {
                return normalizeUrl(candidate, sourceUrl);
            }
        }
        return "";
    }
    function shouldKeepLink(links, index, text, url, sourceUrl) {
        if (!url)
            return false;
        if (!text || looksLikeUiText(text))
            return false;
        if (classifyLinkTarget(url, sourceUrl) !== "external") {
            return false;
        }
        return isClusteredResultLink(links, sourceUrl, index);
    }
    async function buildLinkLines(response, sourceUrl, maxItems = 20) {
        const resultStart = findResultBlockStart(response.links, sourceUrl);
        const resolvedByIndex = await resolveLinkUrlsByVisitKey(response, sourceUrl);
        const lines = [];
        const seen = new Set();
        for (let index = resultStart; index < response.links.length; index++) {
            const link = response.links[index];
            const text = getLinkText(link);
            const directUrl = pickBestLinkUrl(link, sourceUrl);
            const resolved = resolvedByIndex[index];
            const bestUrl = chooseBestUrl(directUrl, resolved && resolved.url ? resolved.url : "", sourceUrl);
            if (!shouldKeepLink(response.links, index, text, bestUrl, sourceUrl)) {
                continue;
            }
            const key = toComparableUrl(bestUrl);
            if (!key || seen.has(key)) {
                continue;
            }
            seen.add(key);
            lines.push(`[${index + 1}] ${text} - ${bestUrl}`);
            if (lines.length >= maxItems) {
                break;
            }
        }
        return lines;
    }
    async function performSearch(platform, url, includeLinks = false) {
        try {
            const response = await Tools.Net.visit({ url });
            if (!response) {
                throw new Error(`无法获取 ${platform} 搜索结果`);
            }
            let parts = [];
            let hasFilteredLinks = false;
            if (response.visitKey !== undefined) {
                parts.push(String(response.visitKey));
            }
            if (includeLinks && response.links && Array.isArray(response.links) && response.links.length > 0) {
                const linksLines = await buildLinkLines(response, url);
                if (linksLines.length > 0) {
                    parts.push(linksLines.join('\n'));
                    hasFilteredLinks = true;
                }
            }
            else if (includeLinks && response.content) {
                const extractedUrls = extractUrlsFromText(response.content);
                if (extractedUrls.length > 0) {
                    const lines = extractedUrls.slice(0, 20).map((item, index) => `[${index + 1}] ${item}`);
                    parts.push(lines.join('\n'));
                }
            }
            if (response.content !== undefined && (!includeLinks || !hasFilteredLinks)) {
                const contentText = includeLinks && response.links && Array.isArray(response.links)
                    ? stripLeadingLinkDump(response.content)
                    : String(response.content);
                parts.push(String(contentText));
            }
            return {
                platform,
                content: parts.join('\n')
            };
        }
        catch (error) {
            return {
                platform,
                content: `${platform} 搜索失败: ${error.message}`
            };
        }
    }
    async function performImageSearch(platform, url) {
        try {
            const response = await Tools.Net.visit({ url, include_image_links: true });
            if (!response) {
                throw new Error(`无法获取 ${platform} 图片搜索结果`);
            }
            let parts = [];
            if (response.visitKey !== undefined) {
                parts.push(String(response.visitKey));
            }
            if (response.imageLinks && Array.isArray(response.imageLinks) && response.imageLinks.length > 0) {
                const maxItems = 20;
                const imagesLines = response.imageLinks.slice(0, maxItems).map((link, index) => {
                    const lastSeg = String(link).split('/').pop() || 'image';
                    const name = lastSeg.split('?')[0] || 'image';
                    return `[${index + 1}] ${name}`;
                });
                parts.push("Images:");
                parts.push(imagesLines.join('\n'));
            }
            if (response.content !== undefined) {
                parts.push(String(response.content));
            }
            return {
                platform,
                content: parts.join('\n')
            };
        }
        catch (error) {
            return {
                platform,
                content: `${platform} 图片搜索失败: ${error.message}`
            };
        }
    }
    async function search_bing(query, includeLinks = false) {
        const encodedQuery = encodeURIComponent(query);
        const url = `https://cn.bing.com/search?q=${encodedQuery}&FORM=HDRSC1`;
        return performSearch('bing', url, includeLinks);
    }
    async function search_baidu(query, pageStr, includeLinks = false) {
        let page = 1;
        if (pageStr) {
            page = parseInt(pageStr, 10);
        }
        const pn = (page - 1) * 10;
        const encodedQuery = encodeURIComponent(query);
        const url = `https://www.baidu.com/s?wd=${encodedQuery}&pn=${pn}`;
        return performSearch('baidu', url, includeLinks);
    }
    async function search_sogou(query, pageStr, includeLinks = false) {
        let page = 1;
        if (pageStr) {
            page = parseInt(pageStr, 10);
        }
        const encodedQuery = encodeURIComponent(query);
        const url = `https://www.sogou.com/web?query=${encodedQuery}&page=${page}`;
        return performSearch('sogou', url, includeLinks);
    }
    async function search_quark(query, pageStr, includeLinks = false) {
        let page = 1;
        if (pageStr) {
            page = parseInt(pageStr, 10);
        }
        const encodedQuery = encodeURIComponent(query);
        const url = `https://quark.sm.cn/s?q=${encodedQuery}&page=${page}`;
        return performSearch('quark', url, includeLinks);
    }
    async function search_bing_images(query) {
        const encodedQuery = encodeURIComponent(query);
        const url = `https://www.bing.com/images/search?q=${encodedQuery}`;
        return performImageSearch('bing_images', url);
    }
    async function search_wikimedia_images(query) {
        const encodedQuery = encodeURIComponent(query);
        const url = `https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=${encodedQuery}`;
        return performImageSearch('wikimedia_images', url);
    }
    async function search_duckduckgo_images(query) {
        const encodedQuery = encodeURIComponent(query);
        const url = `https://duckduckgo.com/?q=${encodedQuery}&iax=images&ia=images`;
        return performImageSearch('duckduckgo_images', url);
    }
    async function search_ecosia_images(query) {
        const encodedQuery = encodeURIComponent(query);
        const url = `https://www.ecosia.org/images?q=${encodedQuery}`;
        return performImageSearch('ecosia_images', url);
    }
    async function search_pexels_images(query) {
        const encodedQuery = encodeURIComponent(query);
        const url = `https://www.pexels.com/search/${encodedQuery}/`;
        return performImageSearch('pexels_images', url);
    }
    async function search_pixabay_images(query) {
        const encodedQuery = encodeURIComponent(query);
        const url = `https://pixabay.com/images/search/${encodedQuery}/`;
        return performImageSearch('pixabay_images', url);
    }
    const searchFunctions = {
        bing: search_bing,
        baidu: search_baidu,
        sogou: search_sogou,
        quark: search_quark
    };
    async function combined_search(query, platforms, includeLinks = true) {
        const platformKeysRaw = platforms.split(',');
        const platformKeys = [];
        for (const platform of platformKeysRaw) {
            const trimmedPlatform = platform.trim();
            if (trimmedPlatform) {
                platformKeys.push(trimmedPlatform);
            }
        }
        const searchPromises = [];
        for (const platform of platformKeys) {
            const searchFn = searchFunctions[platform];
            if (searchFn) {
                if (platform === 'bing') {
                    searchPromises.push(searchFn(query, includeLinks));
                }
                else {
                    // 注意：这里我们假设组合搜索总是从第一页开始
                    searchPromises.push(searchFn(query, '1', includeLinks));
                }
            }
            else {
                searchPromises.push(Promise.resolve({ platform, success: false, message: `不支持的搜索平台: ${platform}` }));
            }
        }
        return Promise.all(searchPromises);
    }
    async function search(query, platforms, includeLinks = false) {
        return combined_search(query, platforms || "bing,baidu,sogou,quark", includeLinks);
    }
    async function search_web(query, platforms, includeLinks = false) {
        return search(query, platforms, includeLinks);
    }
    async function main() {
        const result = await combined_search('如何学习编程', 'bing,baidu,sogou,quark');
        console.log(JSON.stringify(result, null, 2));
    }
    function wrap(coreFunction, parameterNames) {
        return async (params) => {
            const args = parameterNames.map((name) => params[name]);
            return coreFunction(...args);
        };
    }
    return {
        search_bing,
        search_baidu,
        search_sogou,
        search_quark,
        search,
        search_web,
        search_bing_images,
        search_wikimedia_images,
        search_duckduckgo_images,
        search_ecosia_images,
        search_pexels_images,
        search_pixabay_images,
        combined_search,
        wrap,
        main
    };
})();

// ===== 统一入口 =====
function normalizeSearchParams(params) {
    const forwarded = Object.assign({}, params || {});
    delete forwarded.provider;
    const n = forwarded.count != null ? forwarded.count : (forwarded.max_results != null ? forwarded.max_results : forwarded.num);
    if (n != null) {
        forwarded.count = n;
        forwarded.max_results = n;
        forwarded.num = n;
        forwarded.page_size = n;
    }
    return forwarded;
}

exports.web_search = async function (params) {
    const provider = String((params && params.provider) || 'duckduckgo').toLowerCase();
    const forwarded = normalizeSearchParams(params);
    if (!forwarded.query) {
        complete({ success: false, message: 'query 不能为空' });
        return;
    }
    switch (provider) {
        case 'duckduckgo':
        case 'ddg':
            return duckduckgo.search(forwarded);
        case 'google':
            return googleSearch.search_web(forwarded);
        case 'tavily':
            return tavily.search(forwarded);
        case 'zhipu':
        case 'zhipu_search':
            return zhipuSearch.search(forwarded);
        default:
            complete({
                success: false,
                message: `不支持的 provider: ${provider}，可用: duckduckgo / google / tavily / zhipu`
            });
    }
};

exports.scholar_search = async function (params) {
    const forwarded = normalizeSearchParams(params);
    if (params && (params.mirror === true || params.mirror === 'true')) {
        return googleSearch.search_scholar_mirror(forwarded);
    }
    return googleSearch.search_scholar(forwarded);
};

exports.fetch_content = async function (params) {
    const provider = String((params && params.provider) || 'duckduckgo').toLowerCase();
    const forwarded = normalizeSearchParams(params);
    if (!forwarded.url) {
        complete({ success: false, message: 'url 不能为空' });
        return;
    }
    if (provider === 'tavily') {
        return tavily.extract(forwarded);
    }
    return duckduckgo.fetch_content(forwarded);
};

exports.tavily_extra = async function (params) {
    const action = String((params && params.action) || '').toLowerCase();
    const forwarded = normalizeSearchParams(params);
    delete forwarded.action;
    if (action === 'extract') return tavily.extract(forwarded);
    if (action === 'crawl') return tavily.crawl(forwarded);
    if (action === 'map') return tavily.map(forwarded);
    complete({ success: false, message: `tavily_extra 不支持的 action: ${action}，可用: extract / crawl / map` });
};

exports.image_search = async function (params) {
    const platform = String((params && params.platform) || '').toLowerCase();
    const query = params && params.query;
    if (!query) {
        complete({ success: false, message: 'query 不能为空' });
        return;
    }
    switch (platform) {
        case 'duckduckgo':
            return various_search.search_duckduckgo_images(query);
        case 'wikimedia':
            return various_search.search_wikimedia_images(query);
        case 'ecosia':
            return various_search.search_ecosia_images(query);
        case 'pexels':
            return various_search.search_pexels_images(query);
        case 'pixabay':
            return various_search.search_pixabay_images(query);
        case 'bing':
            return various_search.search_bing_images(query);
        default:
            complete({
                success: false,
                message: `不支持的 platform: ${platform}，可用: duckduckgo / wikimedia / ecosia / pexels / pixabay / bing`
            });
    }
};
