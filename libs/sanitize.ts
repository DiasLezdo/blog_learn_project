import DOMPurify from "isomorphic-dompurify";

const ALLOWED_IFRAME_HOSTS = [
  "www.youtube.com",
  "www.youtube-nocookie.com",
  "youtube.com",
  "player.vimeo.com",
  "codepen.io",
  "platform.twitter.com",
  "codesandbox.io",
  "stackblitz.com",
];

let hooked = false;

function ensureHooks() {
  if (hooked) return;
  hooked = true;
  DOMPurify.addHook("uponSanitizeElement", (node, data) => {
    if (data.tagName === "iframe") {
      const src = (node as Element).getAttribute("src") || "";
      try {
        const host = new URL(src).hostname;
        if (!ALLOWED_IFRAME_HOSTS.includes(host)) {
          node.parentNode?.removeChild(node);
        }
      } catch {
        node.parentNode?.removeChild(node);
      }
    }
  });
  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A") {
      node.setAttribute("rel", "noopener noreferrer nofollow");
      if (!node.getAttribute("target")) node.setAttribute("target", "_blank");
    }
    if (node.tagName === "IFRAME") {
      node.setAttribute("loading", "lazy");
      node.setAttribute("allowfullscreen", "true");
      node.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    }
    if (node.tagName === "IMG") {
      node.setAttribute("loading", "lazy");
      node.setAttribute("decoding", "async");
    }
  });
}

/**
 * Sanitize user-authored HTML before rendering.
 * Keeps the rich content the editor produces (headings, lists, tables,
 * code blocks with highlight spans, images with captions, callouts,
 * allow-listed embeds) and strips scripts, event handlers, and unknown iframes.
 */
export function sanitizeHtml(html: string | undefined | null): string {
  if (!html) return "";
  ensureHooks();
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    ADD_TAGS: ["iframe", "figure", "figcaption", "mark", "kbd", "input", "label"],
    ADD_ATTR: [
      "allow",
      "allowfullscreen",
      "frameborder",
      "scrolling",
      "target",
      "data-type",
      "data-align",
      "data-checked",
      "data-language",
      "data-width",
      "data-youtube-video",
      "start",
      "colspan",
      "rowspan",
      "colwidth",
      "checked",
      "loading",
      "decoding",
    ],
    FORBID_TAGS: ["style", "script", "object", "embed", "form", "button", "textarea", "select"],
    FORBID_ATTR: ["onerror", "onload", "onclick", "style"],
    ALLOW_DATA_ATTR: true,
  });
}
