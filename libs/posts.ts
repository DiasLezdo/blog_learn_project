import type { HydratedDocument } from "mongoose";
import Post, { type IPost } from "@/models/post";
import { parseTags, readingTimeFromHtml, slugify, stripHtml, POST_CATEGORIES } from "./utils";

/** Filter for posts that readers may see. */
export const PUBLIC_POST_FILTER = { status: "published", visible: { $in: ["public"] } } as const;

/** Flip scheduled posts whose time has come to published. Cheap; call before public queries. */
export async function publishDuePosts() {
  try {
    await Post.updateMany(
      { status: "scheduled", scheduledAt: { $lte: new Date() } },
      [{ $set: { status: "published", publishedAt: { $ifNull: ["$scheduledAt", "$$NOW"] }, scheduledAt: null } }]
    );
  } catch (err) {
    console.error("publishDuePosts failed", err);
  }
}

export interface PostInput {
  title?: string;
  subtitle?: string;
  description?: string;
  content?: string;
  visible?: string;
  status?: string;
  scheduledAt?: string;
  tags?: string;
  category?: string;
  slug?: string;
  seoTitle?: string;
  seoDescription?: string;
  coverAlt?: string;
}

export function readPostFields(data: FormData): PostInput {
  const get = (k: string) => {
    const v = data.get(k);
    return typeof v === "string" ? v : undefined;
  };
  return {
    title: get("title"),
    subtitle: get("subtitle"),
    description: get("description"),
    content: get("content"),
    visible: get("visible"),
    status: get("status"),
    scheduledAt: get("scheduledAt"),
    tags: get("tags"),
    category: get("category"),
    slug: get("slug"),
    seoTitle: get("seoTitle"),
    seoDescription: get("seoDescription"),
    coverAlt: get("coverAlt"),
  };
}

export function normalizeStatus(input?: string): "draft" | "published" | "scheduled" {
  return input === "draft" || input === "scheduled" ? input : "published";
}

export function normalizeVisibility(input?: string): "public" | "private" | "unlisted" {
  return input === "private" || input === "unlisted" ? input : "public";
}

/** Validate fields for a non-draft post. Returns an error message or null. */
export function validatePublishable(fields: { title?: string; description?: string; content?: string; thumbnail?: string }) {
  if (!fields.title || fields.title.trim().length < 3) return "Give your story a title (at least 3 characters).";
  if (!fields.description || fields.description.trim().length < 6) return "Add a short excerpt (at least 6 characters).";
  if (!fields.content || stripHtml(fields.content).length < 10) return "Your story needs a little more content before publishing.";
  if (!fields.thumbnail) return "Add a cover image before publishing.";
  return null;
}

/** Apply normalized optional fields from the form to a post document. */
export function applyPostFields(post: HydratedDocument<IPost>, input: PostInput, opts: { isNew: boolean }) {
  if (input.title !== undefined) post.title = input.title.trim();
  if (input.subtitle !== undefined) post.subtitle = input.subtitle.trim().slice(0, 200);
  if (input.description !== undefined) post.description = input.description.trim();
  if (input.content !== undefined) post.content = input.content;
  if (input.visible !== undefined) post.visible = normalizeVisibility(input.visible);
  if (input.tags !== undefined) post.tags = parseTags(input.tags);
  if (input.category !== undefined) {
    post.category = (POST_CATEGORIES as readonly string[]).includes(input.category) ? input.category : input.category ? "Other" : "";
  }
  if (input.seoTitle !== undefined) post.seoTitle = input.seoTitle.trim().slice(0, 70);
  if (input.seoDescription !== undefined) post.seoDescription = input.seoDescription.trim().slice(0, 170);
  if (input.coverAlt !== undefined) post.coverAlt = input.coverAlt.trim().slice(0, 200);
  if (input.slug !== undefined || (opts.isNew && !post.slug)) {
    const base = input.slug?.trim() ? input.slug : post.title || "";
    post.slug = slugify(base);
  }

  const status = input.status !== undefined ? normalizeStatus(input.status) : post.status || "published";
  const when = input.scheduledAt ? new Date(input.scheduledAt) : null;
  if (status === "scheduled" && when && !Number.isNaN(when.getTime()) && when.getTime() > Date.now()) {
    post.status = "scheduled";
    post.scheduledAt = when;
  } else if (status === "draft") {
    post.status = "draft";
    post.scheduledAt = null;
  } else {
    post.status = "published";
    post.scheduledAt = null;
    if (!post.publishedAt) post.publishedAt = new Date();
  }

  post.readingTime = readingTimeFromHtml(post.content);
}
