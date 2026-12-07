import "server-only";
import dbConnect from "@/libs/dbConn";
import Post from "@/models/post";
import User from "@/models/user";
import "@/models/user";
import { isPopulatedUser, type LeanPost, type LeanUser } from "@/libs/types";

export interface PostRow {
  _id: string;
  title: string;
  status: "draft" | "published" | "scheduled";
  visible: "public" | "private" | "unlisted";
  thumbnail: string;
  category: string;
  tags: string[];
  views: number;
  reads: number;
  likesCount: number;
  commentsCount: number;
  bookmarksCount: number;
  readingTime: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  scheduledAt: string | null;
  versionsCount: number;
  author?: { _id: string; firstName: string; lastName?: string; email?: string; avatar?: string } | null;
}

export interface CommentRow {
  _id: string;
  postId: string;
  postTitle: string;
  text: string;
  parent: string | null;
  createdAt: string;
  user: { _id: string; firstName: string; lastName?: string; avatar?: string } | null;
}

const iso = (d: Date | string | number | null | undefined) => (d ? new Date(d).toISOString() : null);

export function toPostRow(p: LeanPost): PostRow {
  const u = p.createdUser;
  return {
    _id: String(p._id),
    title: p.title ?? "Untitled",
    status: p.status ?? "published",
    visible: p.visible ?? "public",
    thumbnail: p.thumbnail ?? "",
    category: p.category ?? "",
    tags: p.tags ?? [],
    views: p.views ?? 0,
    reads: p.reads ?? 0,
    likesCount: Array.isArray(p.likes) ? p.likes.length : 0,
    commentsCount: Array.isArray(p.comments) ? p.comments.length : 0,
    bookmarksCount: p.bookmarksCount ?? 0,
    readingTime: p.readingTime ?? 1,
    createdAt: iso(p.createdAt) ?? new Date().toISOString(),
    updatedAt: iso(p.updatedAt) ?? new Date().toISOString(),
    publishedAt: iso(p.publishedAt),
    scheduledAt: iso(p.scheduledAt),
    versionsCount: Array.isArray(p.versions) ? p.versions.length : 0,
    author:
      isPopulatedUser(u) && u.firstName
        ? { _id: String(u._id), firstName: u.firstName, lastName: u.lastName, email: (u as LeanUser).email, avatar: u.avatar }
        : null,
  };
}

const POST_FIELDS =
  "title status visible thumbnail category tags views reads likes comments bookmarksCount readingTime createdAt updatedAt publishedAt scheduledAt versions createdUser";

/** All posts for an author (or every post when authorId is null, admin use). Raw lean docs. */
export async function loadPosts(authorId: string | null) {
  await dbConnect();
  const filter = authorId ? { createdUser: authorId } : {};
  return Post.find(filter)
    .sort({ createdAt: -1 })
    .select(POST_FIELDS)
    .populate({ path: "createdUser", select: "firstName lastName email avatar" })
    .lean<LeanPost[]>();
}

export interface Totals {
  posts: number;
  published: number;
  drafts: number;
  scheduled: number;
  views: number;
  reads: number;
  likes: number;
  comments: number;
  bookmarks: number;
}

export function summarize(posts: LeanPost[]): Totals {
  return posts.reduce<Totals>(
    (acc, p) => {
      acc.posts += 1;
      if (p.status === "draft") acc.drafts += 1;
      else if (p.status === "scheduled") acc.scheduled += 1;
      else acc.published += 1;
      acc.views += p.views ?? 0;
      acc.reads += p.reads ?? 0;
      acc.likes += Array.isArray(p.likes) ? p.likes.length : 0;
      acc.comments += Array.isArray(p.comments) ? p.comments.length : 0;
      acc.bookmarks += p.bookmarksCount ?? 0;
      return acc;
    },
    { posts: 0, published: 0, drafts: 0, scheduled: 0, views: 0, reads: 0, likes: 0, comments: 0, bookmarks: 0 }
  );
}

export interface ViewsByPostDatum {
  id: string;
  name: string;
  views: number;
  reads: number;
}

export function viewsByPost(posts: LeanPost[], limit = 8): ViewsByPostDatum[] {
  return [...posts]
    .filter((p) => (p.views ?? 0) > 0 || (p.reads ?? 0) > 0)
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .slice(0, limit)
    .map((p) => ({
      id: String(p._id),
      name: (p.title ?? "Untitled").length > 28 ? (p.title ?? "Untitled").slice(0, 27) + "…" : p.title ?? "Untitled",
      views: p.views ?? 0,
      reads: p.reads ?? 0,
    }));
}

export interface MonthDatum {
  month: string;
  posts: number;
}

export function publishingActivity(posts: LeanPost[], months = 12): MonthDatum[] {
  const now = new Date();
  const buckets: MonthDatum[] = [];
  const keys: string[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(`${d.getFullYear()}-${d.getMonth()}`);
    buckets.push({ month: d.toLocaleDateString("en-US", { month: "short", year: "2-digit" }), posts: 0 });
  }
  for (const p of posts) {
    const d = new Date(p.publishedAt ?? p.createdAt ?? 0);
    const idx = keys.indexOf(`${d.getFullYear()}-${d.getMonth()}`);
    if (idx >= 0) buckets[idx].posts += 1;
  }
  return buckets;
}

export interface DayDatum {
  day: string;
  likes: number;
}

export function likesOverTime(posts: LeanPost[], days = 30): DayDatum[] {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1));
  const buckets: DayDatum[] = [];
  const keys: string[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    keys.push(d.toDateString());
    buckets.push({ day: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), likes: 0 });
  }
  for (const p of posts) {
    for (const l of p.likes ?? []) {
      const idx = keys.indexOf(new Date(l.createdAt).toDateString());
      if (idx >= 0) buckets[idx].likes += 1;
    }
  }
  return buckets;
}

/** Comments across the given author's posts (or all posts for admin), newest first. */
export async function loadComments(authorId: string | null, limit = 200): Promise<CommentRow[]> {
  await dbConnect();
  const filter = authorId ? { createdUser: authorId, "comments.0": { $exists: true } } : { "comments.0": { $exists: true } };
  const posts = await Post.find(filter)
    .select("title comments")
    .populate({ path: "comments.user", select: "firstName lastName avatar" })
    .lean<LeanPost[]>();
  const rows: CommentRow[] = [];
  for (const p of posts) {
    for (const c of p.comments ?? []) {
      rows.push({
        _id: String(c._id),
        postId: String(p._id),
        postTitle: p.title ?? "Untitled",
        text: c.text ?? "",
        parent: c.parent ? String(c.parent) : null,
        createdAt: iso(c.createdAt) ?? new Date().toISOString(),
        user:
          isPopulatedUser(c.user) && c.user.firstName
            ? { _id: String(c.user._id), firstName: c.user.firstName, lastName: c.user.lastName, avatar: c.user.avatar }
            : null,
      });
    }
  }
  rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return rows.slice(0, limit);
}

export async function followerCount(userId: string): Promise<number> {
  await dbConnect();
  const u = await User.findById(userId).select("followers").lean<Pick<LeanUser, "followers">>();
  return Array.isArray(u?.followers) ? u.followers.length : 0;
}
