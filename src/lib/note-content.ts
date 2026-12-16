import type { NoteAnalysis } from "./types";

const MAX_HTML_LENGTH = 10_000_000;
const ALLOWED_TAGS = new Set([
  "p",
  "div",
  "br",
  "b",
  "strong",
  "i",
  "em",
  "u",
  "s",
  "ul",
  "ol",
  "li",
  "blockquote",
  "h1",
  "h2",
  "h3",
  "mark",
  "span",
  "img",
]);

function escapeAttribute(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function normalizeBackgroundColor(attributes: string) {
  const style =
    attributes.match(/\bstyle\s*=\s*(["'])(.*?)\1/i)?.[2] ?? "";
  const match = style.match(
    /(?:^|;)\s*background-color\s*:\s*(#[0-9a-f]{3,8}|rgba?\([^)]{3,80}\))\s*(?:;|$)/i,
  );
  return match?.[1]?.trim().toLowerCase() ?? "";
}

function sanitizeImageAttributes(attributes: string) {
  const src =
    attributes.match(
      /\bsrc\s*=\s*["'](data:image\/(?:png|jpe?g|webp|gif);base64,[a-z0-9+/=\s]+)["']/i,
    )?.[1] ?? "";
  if (!src || src.length > 8_000_000) return "";
  const alt = attributes.match(/\balt\s*=\s*["']([^"']{0,200})["']/i)?.[1] ?? "笔记图片";
  return `<img src="${escapeAttribute(src.replace(/\s+/g, ""))}" alt="${escapeAttribute(alt)}">`;
}

export function sanitizeNoteHtml(input: string) {
  if (!input) return "";

  let html = input.slice(0, MAX_HTML_LENGTH);
  html = html.replace(
    /<(script|style|iframe|object|embed|svg|math|form|input|button|textarea|select|video|audio)[^>]*>[\s\S]*?<\/\1\s*>/gi,
    "",
  );
  html = html.replace(/<(script|style|iframe|object|embed|svg|math)[^>]*\/?>/gi, "");
  html = html.replace(/<!--[\s\S]*?-->/g, "");
  html = html.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  html = html.replace(
    /\s(?:href|srcset|formaction)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
    "",
  );

  return html.replace(
    /<(\/?)([a-z0-9]+)([^>]*)>/gi,
    (_match, closing: string, rawTag: string, attributes: string) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) return "";
      if (closing) return `</${tag}>`;
      if (tag === "br") return "<br>";
      if (tag === "img") return sanitizeImageAttributes(attributes);

      if (tag === "span" || tag === "mark") {
        const color = normalizeBackgroundColor(attributes);
        return color ? `<${tag} style="background-color:${color}">` : `<${tag}>`;
      }
      return `<${tag}>`;
    },
  );
}

export function htmlToPlainText(html: string) {
  if (!html) return "";
  return html
    .replace(/<img\b[^>]*alt=["']([^"']*)["'][^>]*>/gi, " [图片：$1] ")
    .replace(/<img\b[^>]*>/gi, " [图片] ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(
      /<\/(?:p|div|li|blockquote|h1|h2|h3)>/gi,
      "\n",
    )
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function plainTextToHtml(text: string) {
  if (!text.trim()) return "";
  return text
    .split(/\n{2,}/)
    .map(
      (paragraph) =>
        `<p>${paragraph
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/\n/g, "<br>")}</p>`,
    )
    .join("");
}

export function noteHtml(contentHtml: string, content: string) {
  return contentHtml || plainTextToHtml(content);
}

export function parseNoteAnalysis(value: string): NoteAnalysis | null {
  try {
    const parsed = JSON.parse(value) as Partial<NoteAnalysis>;
    if (
      typeof parsed.framework !== "string" ||
      !Array.isArray(parsed.knowledgePoints) ||
      !Array.isArray(parsed.questionFocus)
    ) {
      return null;
    }
    return {
      framework: parsed.framework,
      knowledgePoints: parsed.knowledgePoints.map(String).filter(Boolean),
      questionFocus: parsed.questionFocus.map(String).filter(Boolean),
      analyzedAt:
        typeof parsed.analyzedAt === "number" ? parsed.analyzedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

