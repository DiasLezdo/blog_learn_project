import sanitize, { type IOptions } from "sanitize-html";

/**
 * Sanitize user-authored HTML before rendering.
 *
 * Uses sanitize-html, a pure-JavaScript sanitizer with no DOM dependency, so
 * it runs identically in the browser, in Node, and inside serverless
 * functions (DOMPurify needs jsdom on the server, which is heavy and fragile
 * in that environment).
 *
 * Keeps the rich content the editor produces (headings, lists, tables, code
 * blocks with highlight spans, images with captions, callouts, task lists,
 * allow-listed embeds) and strips scripts, event handlers, inline styles and
 * iframes from unknown hosts.
 */

const ALLOWED_IFRAME_HOSTS = [
  "www.youtube.com",
  "www.youtube-nocookie.com",
  "youtube.com",
  "player.vimeo.com",
  "codepen.io",
  "codesandbox.io",
  "stackblitz.com",
  "platform.twitter.com",
];

const ALLOWED_TAGS = [
  "h1", "h2", "h3", "h4", "h5", "h6",
  "p", "br", "hr", "div", "span", "section", "article", "aside", "details", "summary",
  "blockquote", "pre", "code", "kbd", "mark", "sub", "sup", "small", "abbr", "cite", "q", "time",
  "strong", "b", "em", "i", "u", "s", "del", "ins",
  "a", "img", "figure", "figcaption", "picture", "source", "video", "audio", "iframe",
  "ul", "ol", "li", "dl", "dt", "dd",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption", "colgroup", "col",
  "input", "label",
];

const GLOBAL_ATTRS = ["class", "id", "title", "lang", "dir", "data-*", "aria-*", "role"];

const options: IOptions = {
  allowedTags: ALLOWED_TAGS,
  allowedAttributes: {
    "*": GLOBAL_ATTRS,
    a: ["href", "name", "target", "rel"],
    img: ["src", "srcset", "sizes", "alt", "width", "height", "loading", "decoding"],
    source: ["src", "srcset", "type", "media"],
    video: ["src", "poster", "controls", "width", "height", "preload", "playsinline"],
    audio: ["src", "controls", "preload"],
    iframe: ["src", "width", "height", "allow", "allowfullscreen", "frameborder", "scrolling", "loading", "referrerpolicy"],
    td: ["colspan", "rowspan", "colwidth"],
    th: ["colspan", "rowspan", "colwidth", "scope"],
    col: ["span", "width"],
    ol: ["start", "type", "reversed"],
    li: ["value"],
    input: ["type", "checked", "disabled", "readonly"],
    label: ["for"],
    time: ["datetime"],
    abbr: ["title"],
    details: ["open"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https", "data"], iframe: ["https"] },
  allowedIframeHostnames: ALLOWED_IFRAME_HOSTS,
  allowProtocolRelative: false,
  // Keep text of removed tags (e.g. a stray <font>), drop these entirely:
  nonTextTags: ["style", "script", "textarea", "option", "noscript", "object", "embed", "form", "button", "select"],
  disallowedTagsMode: "discard",
  parser: { lowerCaseAttributeNames: true },
  // Drop iframes whose src was stripped (disallowed host) instead of leaving an empty frame.
  exclusiveFilter: (frame) => frame.tag === "iframe" && !frame.attribs.src,
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: {
        ...attribs,
        rel: "noopener noreferrer nofollow",
        target: attribs.target || "_blank",
      },
    }),
    img: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, loading: attribs.loading || "lazy", decoding: attribs.decoding || "async" },
    }),
    iframe: (tagName, attribs) => ({
      tagName,
      attribs: {
        ...attribs,
        loading: "lazy",
        allowfullscreen: "true",
        referrerpolicy: "strict-origin-when-cross-origin",
      },
    }),
    input: (tagName, attribs) => {
      // Only checkbox inputs (task lists) are meaningful in rendered content.
      if (attribs.type !== "checkbox") return { tagName: "span", attribs: {} };
      return { tagName, attribs: { ...attribs, disabled: "disabled" } };
    },
  },
};

export function sanitizeHtml(html: string | undefined | null): string {
  if (!html) return "";
  return sanitize(html, options);
}
