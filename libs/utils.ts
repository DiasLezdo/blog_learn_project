import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind class names safely. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Strip HTML tags and collapse whitespace. */
export function stripHtml(html: string | undefined | null): string {
  if (!html) return "";
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(text: string): number {
  const t = text.trim();
  if (!t) return 0;
  return t.split(/\s+/).length;
}

/** Estimated reading time in whole minutes (minimum 1). */
export function readingTimeFromHtml(html: string | undefined | null): number {
  const words = countWords(stripHtml(html));
  return Math.max(1, Math.round(words / 220));
}

export function truncate(str: string, max = 140): string {
  if (!str) return "";
  if (str.length <= max) return str;
  const cut = str.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd() + "…";
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .slice(0, 80)
    .replace(/^-+|-+$/g, "");
}

export function formatDate(
  value: Date | string | number | undefined | null,
  opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }
): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", opts);
}

export function formatDateTime(value: Date | string | number | undefined | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function timeAgo(value: Date | string | number | undefined | null): string {
  if (!value) return "";
  const d = new Date(value).getTime();
  if (Number.isNaN(d)) return "";
  const diff = Date.now() - d;
  const s = Math.floor(diff / 1000);
  if (s < 45) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return formatDate(value);
}

export function formatCompact(n: number | undefined | null): string {
  const v = n ?? 0;
  if (v < 1000) return String(v);
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v);
}

export function initials(first?: string, last?: string): string {
  const a = (first ?? "").trim()[0] ?? "";
  const b = (last ?? "").trim()[0] ?? "";
  return (a + b).toUpperCase() || "?";
}

export function fullName(first?: string, last?: string): string {
  return [first, last].filter(Boolean).join(" ").trim();
}

/** Extract headings from HTML for a table of contents. Adds ids if missing. */
export function extractHeadings(html: string): {
  html: string;
  headings: { id: string; text: string; level: number }[];
} {
  const headings: { id: string; text: string; level: number }[] = [];
  const seen = new Map<string, number>();
  const out = html.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (match, level, attrs, inner) => {
      const text = stripHtml(inner);
      let id = slugify(text) || "section";
      const n = seen.get(id) ?? 0;
      seen.set(id, n + 1);
      if (n > 0) id = `${id}-${n + 1}`;
      const hasId = /\sid=["'][^"']*["']/i.test(attrs);
      headings.push({ id, text, level: Number(level) });
      if (hasId) return match;
      return `<h${level}${attrs} id="${id}">${inner}</h${level}>`;
    }
  );
  return { html: out, headings };
}

/** Message from an Error or an error-like object (e.g. Cloudinary's plain-object errors). */
export function errorMessage(err: unknown, fallback = "Something went wrong"): string {
  if (err instanceof Error && err.message) return err.message;
  if (err && typeof err === "object" && "message" in err) {
    const message = (err as { message?: unknown }).message;
    if (typeof message === "string" && message) return message;
  }
  if (typeof err === "string" && err) return err;
  return fallback;
}

export function isValidObjectId(id: string | undefined | null): boolean {
  return !!id && /^[a-f\d]{24}$/i.test(id);
}

export function absoluteUrl(path = ""): string {
  const base = (process.env.NEXT_PUBLIC_URL || "http://localhost:3000").replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export const POST_CATEGORIES = [
  "Technology",
  "Sports",
  "Programming",
  "Design",
  "Business",
  "Science",
  "Lifestyle",
  "Culture",
  "Health",
  "Other",
] as const;

export type PostCategory = (typeof POST_CATEGORIES)[number];

export function parseTags(input: unknown): string[] {
  if (!input) return [];
  const arr = Array.isArray(input) ? input : String(input).split(",");
  const clean = arr
    .map((t) => String(t).trim().toLowerCase().replace(/^#/, ""))
    .filter((t) => t.length > 0 && t.length <= 30);
  return Array.from(new Set(clean)).slice(0, 8);
}
