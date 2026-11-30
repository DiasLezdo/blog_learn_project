import { createLowlight, common } from "lowlight";

const lowlight = createLowlight(common);

interface HastNode {
  type: string;
  value?: string;
  tagName?: string;
  properties?: { className?: string[] | string };
  children?: HastNode[];
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const decodeEntities = (s: string) =>
  s
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&");

function toHtml(node: HastNode): string {
  if (node.type === "text") return escapeHtml(node.value ?? "");
  const children = (node.children ?? []).map(toHtml).join("");
  if (node.type === "element" && node.tagName) {
    const cls = node.properties?.className;
    const className = Array.isArray(cls) ? cls.join(" ") : cls ?? "";
    return `<${node.tagName}${className ? ` class="${escapeHtml(className)}"` : ""}>${children}</${node.tagName}>`;
  }
  return children;
}

/**
 * Server-side syntax highlighting for `<pre><code class="language-x">` blocks
 * that were not highlighted by the editor (seeded, pasted, or legacy HTML).
 * Output uses hljs-* classes styled in globals.css. Safe to run before sanitizing.
 */
export function highlightCodeBlocks(html: string | undefined | null): string {
  if (!html) return "";
  return html.replace(
    /<pre([^>]*)>\s*<code([^>]*)>([\s\S]*?)<\/code>\s*<\/pre>/gi,
    (match, preAttrs: string, codeAttrs: string, inner: string) => {
      if (/hljs-/.test(inner)) return match; // already highlighted
      const langMatch = codeAttrs.match(/language-([\w+#.-]+)/i);
      const lang = langMatch?.[1]?.toLowerCase();
      const text = decodeEntities(inner);
      if (!text.trim()) return match;
      let tree: HastNode;
      try {
        tree = (lang && lowlight.registered(lang) ? lowlight.highlight(lang, text) : lowlight.highlightAuto(text)) as HastNode;
      } catch {
        return match;
      }
      const highlighted = toHtml(tree);
      const hasClass = /\sclass=/.test(codeAttrs);
      const newCodeAttrs = hasClass
        ? codeAttrs.replace(/class="([^"]*)"/, (_m, c: string) => `class="${c.includes("hljs") ? c : `${c} hljs`.trim()}"`)
        : `${codeAttrs} class="hljs${lang ? ` language-${lang}` : ""}"`;
      return `<pre${preAttrs}><code${newCodeAttrs}>${highlighted}</code></pre>`;
    }
  );
}
