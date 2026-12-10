import "server-only";
import sanitizeHtml from "sanitize-html";
import { NEWS_RICH_PREFIX } from "./rich-text";

export function sanitizeNewsHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "h2", "h3", "ul", "ol", "li", "blockquote", "a", "span", "mark"],
    allowedAttributes: {
      a: ["href"],
      span: ["style"],
      mark: ["style", "data-color"],
      p: ["style"],
      h2: ["style"],
      h3: ["style"],
    },
    allowedStyles: {
      span: {
        color: [/^#[0-9a-f]{6}$/i],
        "font-size": [/^(12|14|16|18|20|24|28|32)px$/],
      },
      mark: {
        "background-color": [/^#[0-9a-f]{6}$/i],
        color: [/^inherit$/],
      },
      p: { "text-align": [/^(left|center|right)$/] },
      h2: { "text-align": [/^(left|center|right)$/] },
      h3: { "text-align": [/^(left|center|right)$/] },
    },
    allowedSchemes: ["https", "http", "mailto"],
    allowProtocolRelative: false,
  });
}
export function parseNewsContent(value: string): string[] {
  if (!value.startsWith(NEWS_RICH_PREFIX)) return value.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  if (value.length > 200_000) return [];
  const html = sanitizeNewsHtml(value.slice(NEWS_RICH_PREFIX.length));
  const text = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/&nbsp;|&#160;/g, " ").trim();
  return text ? [NEWS_RICH_PREFIX + html] : [];
}
