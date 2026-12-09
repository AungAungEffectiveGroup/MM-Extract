// Full documentation extraction pipeline for MM Extract.
// Keeps source structure, crawls same-origin HTML pages, and translates full content to Myanmar.

export type PageLink = { url: string; title: string };

export type PageDoc = {
  url: string;
  title: string;
  markdown: string;
  translated: string;
  status: "pending" | "working" | "done" | "error";
  error?: string;
};

export type CrawlProgress = {
  visited: number;
  queued: number;
  currentUrl: string;
};

export type CrawlResult = {
  pages: Array<{ url: string; title: string; markdown: string; links: PageLink[] }>;
  failures: Array<{ url: string; error: string }>;
};

const CRAWL_CONCURRENCY = 8;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const decodeEntities = (value: string) =>
  value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&copy;/gi, "©")
    .replace(/&#(\d+);/g, (_match, code) => String.fromCharCode(Number(code)));

const stripTags = (value: string) =>
  decodeEntities(value.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

const normalizeUrl = (value: string) => {
  const url = new URL(value);
  url.hash = "";
  return url.href.replace(/\/$/, "") || url.origin;
};

export async function fetchHtml(url: string, timeoutMs = 15000): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      headers: { Accept: "text/html,application/xhtml+xml" },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const contentType = response.headers.get("content-type") || "";
    const body = await response.text();
    if (contentType.includes("json") && /^\s*</.test(body)) {
      throw new Error("JSON Parse error: Unexpected character: <");
    }
    return body;
  } finally {
    clearTimeout(timer);
  }
}

const SKIP_TITLES =
  /^(sign in|sign up|log in|login|logout|submit a request|skip to main content|home|español|deutsch|français|português|english)$/i;
const SKIP_PATHS =
  /(^|\/)(login|logout|signin|signup|register|search|wp-admin)(\/|$)/i;
const SKIP_EXTENSIONS =
  /\.(png|jpe?g|gif|svg|webp|avif|pdf|zip|css|js|ico|xml|json|txt|csv|mp[34]|woff2?|ttf|docx?|xlsx?|pptx?)$/i;

export function extractLinks(html: string, baseUrl: string, pathPrefix = "/"): PageLink[] {
  let base: URL;
  try {
    base = new URL(baseUrl);
  } catch {
    return [];
  }

  const seen = new Set<string>();
  const out: PageLink[] = [];
  const re = /<a\s[^>]*?href\s*=\s*["']([^"'#]+)(?:#[^"']*)?["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of html.matchAll(re)) {
    const href = match[1].trim();
    if (/^(mailto:|tel:|javascript:|data:)/i.test(href)) continue;
    let target: URL;
    try {
      target = new URL(href, base);
    } catch {
      continue;
    }
    if (target.protocol !== "http:" && target.protocol !== "https:") continue;
    if (target.origin !== base.origin) continue;
    const scopeRoot = pathPrefix === "/" ? "/" : pathPrefix.replace(/\/$/, "");
    if (pathPrefix !== "/" && target.pathname !== scopeRoot && !target.pathname.startsWith(pathPrefix)) continue;
    if (SKIP_PATHS.test(target.pathname) || SKIP_EXTENSIONS.test(target.pathname)) continue;
    target.hash = "";
    const key = normalizeUrl(target.href);
    if (seen.has(key)) continue;
    const title = stripTags(match[2]);
    if (!title || SKIP_TITLES.test(title)) continue;
    seen.add(key);
    out.push({ url: key, title: title.slice(0, 120) });
  }
  return out;
}

export function htmlToMarkdown(html: string): { title: string; markdown: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? stripTags(titleMatch[1]) : "";

  let body = html
    .replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  const main = body.match(/<main[\s\S]*?<\/main>/i) || body.match(/<article[\s\S]*?<\/article>/i);
  body = main ? main[0] : body.replace(/<(nav|header|footer|aside|form)[\s\S]*?<\/\1>/gi, " ");

  body = body
    .replace(/<h1[^>]*>/gi, "\n\n# ")
    .replace(/<h2[^>]*>/gi, "\n\n## ")
    .replace(/<h3[^>]*>/gi, "\n\n### ")
    .replace(/<h[4-6][^>]*>/gi, "\n\n#### ")
    .replace(/<\/h[1-6]>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/((p|div|section|article|ul|ol|tr|table|blockquote))>/gi, "\n")
    .replace(/<p[^>]*>/gi, "\n")
    .replace(/<pre[^>]*>/gi, "\n\n```\n")
    .replace(/<\/pre>/gi, "\n```\n")
    .replace(/<code[^>]*>/gi, "`")
    .replace(/<\/code>/gi, "`")
    .replace(/<[^>]+>/g, " ");

  const lines = decodeEntities(body)
    .split("\n")
    .map((line) => line.replace(/[ \t\u00a0]+/g, " ").trim());
  const out: string[] = [];
  for (const line of lines) {
    if (!line || line === "-" || line === "#" || line === "##" || line === "###") {
      if (out.length && out[out.length - 1] !== "") out.push("");
    } else {
      out.push(line);
    }
  }
  return { title, markdown: out.join("\n").trim() };
}

export async function crawlSameOrigin(
  startUrl: string,
  onProgress?: (progress: CrawlProgress) => void,
  initialHtml?: string,
  onPage?: (page: CrawlResult["pages"][number], progress: CrawlProgress) => void,
): Promise<CrawlResult> {
  const start = normalizeUrl(startUrl);
  const startObject = new URL(start);
  const origin = startObject.origin;
  const firstPathSegment = startObject.pathname.split("/").filter(Boolean)[0];
  const pathPrefix = firstPathSegment ? `/${firstPathSegment}/` : "/";
  const queue = [start];
  const queued = new Set(queue);
  const visited = new Set<string>();
  const pages: CrawlResult["pages"] = [];
  const failures: CrawlResult["failures"] = [];

  let processed = 0;
  while (queue.length > 0) {
    const batch = queue.splice(0, CRAWL_CONCURRENCY);
    batch.forEach((currentUrl) => visited.add(currentUrl));
    onProgress?.({ visited: processed, queued: queue.length, currentUrl: batch[0] });

    const results = await Promise.all(
      batch.map(async (currentUrl) => {
        try {
          const html = currentUrl === start && initialHtml ? initialHtml : await fetchHtml(currentUrl);
          const parsed = htmlToMarkdown(html);
          if (parsed.markdown.length < 20) throw new Error("ဖတ်လို့ရတဲ့ စာသား မတွေ့ပါ");
          const links = extractLinks(html, currentUrl, pathPrefix).filter((link) => new URL(link.url).origin === origin);
          return {
            page: {
              url: currentUrl,
              title: parsed.title || currentUrl,
              markdown: parsed.markdown,
              links,
            },
          };
        } catch (error) {
          return {
            failure: {
              url: currentUrl,
              error: error instanceof Error ? error.message : "Unknown crawl error",
            },
          };
        }
      }),
    );

    for (const result of results) {
      processed += 1;
      if (result.page) {
        pages.push(result.page);
        onPage?.(result.page, {
          visited: processed,
          queued: queue.length,
          currentUrl: result.page.url,
        });
        for (const link of result.page.links) {
          const normalized = normalizeUrl(link.url);
          if (!visited.has(normalized) && !queued.has(normalized)) {
            queued.add(normalized);
            queue.push(normalized);
          }
        }
      } else if (result.failure) {
        failures.push(result.failure);
      }
    }
    onProgress?.({ visited: processed, queued: queue.length, currentUrl: batch[batch.length - 1] });
  }

  return { pages, failures };
}

const GT_URL = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=my&dt=t";
const PROTECTED_TERMS = [
  "Property",
  "Verify ownership",
  "Click",
  "Impression",
  "CTR",
  "Crawl",
  "Fetch",
  "Index",
  "Googlebot",
  "Canonical",
  "robots.txt",
  "Sitemap",
  "Render",
  "Manual action",
  "URL Inspection",
  "Core Web Vitals",
];

function protectTranslationTokens(text: string) {
  const protectedValues: string[] = [];
  let result = text;
  const protect = (value: string) => {
    const token = `MMTERM${protectedValues.length}X`;
    protectedValues.push(value);
    result = result.split(value).join(token);
  };

  for (const term of PROTECTED_TERMS) protect(term);
  result = result.replace(/`[^`]+`/g, (value) => {
    protect(value);
    return `MMTERM${protectedValues.length - 1}X`;
  });
  result = result.replace(/https?:\/\/[^\s)]+/g, (value) => {
    protect(value);
    return `MMTERM${protectedValues.length - 1}X`;
  });
  return { text: result, protectedValues };
}

function restoreTranslationTokens(text: string, protectedValues: string[]) {
  return text.replace(/MMTERM(\d+)X/g, (_match, index) => protectedValues[Number(index)] ?? _match);
}

async function translateChunk(chunk: string, attempt = 0): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(GT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `q=${encodeURIComponent(chunk)}`,
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Translate HTTP ${response.status}`);
    const data = (await response.json()) as unknown;
    const segments = Array.isArray(data) && Array.isArray(data[0]) ? (data[0] as unknown[]) : [];
    const text = segments
      .map((segment) => (Array.isArray(segment) && typeof segment[0] === "string" ? segment[0] : ""))
      .join("");
    if (!text) throw new Error("Empty translation");
    return text;
  } catch (error) {
    if (attempt < 2) {
      await sleep(700 * (attempt + 1));
      return translateChunk(chunk, attempt + 1);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function translateToMyanmar(
  text: string,
  onProgress?: (done: number, total: number) => void,
): Promise<string> {
  const protectedText = protectTranslationTokens(text);
  const chunks: string[] = [];
  let current = "";
  const pushLine = (line: string) => {
    if (current && current.length + line.length + 1 > 3000) {
      chunks.push(current);
      current = line;
    } else {
      current = current ? `${current}\n${line}` : line;
    }
  };
  for (const line of protectedText.text.split("\n")) {
    if (line.length > 2800) {
      for (let i = 0; i < line.length; i += 2600) pushLine(line.slice(i, i + 2600));
    } else {
      pushLine(line);
    }
  }
  if (current) chunks.push(current);

  const results: string[] = [];
  for (let i = 0; i < chunks.length; i++) {
    results.push(chunks[i].trim() ? await translateChunk(chunks[i]) : chunks[i]);
    onProgress?.(i + 1, chunks.length);
    await sleep(200);
  }
  return restoreTranslationTokens(results.join("\n"), protectedText.protectedValues);
}

export function composeMarkdown(doc: PageDoc): string {
  const parts: string[] = [`> Source: ${doc.url}`, "", `# ${doc.title}`, ""];
  if (doc.translated) {
    parts.push(doc.translated, "", "---", "", "## Original (English)", "", doc.markdown);
  } else {
    parts.push(doc.markdown);
  }
  return parts.join("\n");
}

export function fileNameFor(url: string, index: number): string {
  let slug = "page";
  try {
    const u = new URL(url);
    slug = (u.pathname.replace(/\/+$/, "").split("/").pop() || u.hostname)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "page";
  } catch {
    // Keep the default slug.
  }
  return `${String(index).padStart(3, "0")}-${slug}.md`;
}
