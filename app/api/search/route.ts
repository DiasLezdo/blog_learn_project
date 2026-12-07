import { NextRequest, NextResponse } from "next/server";
import type { Types } from "mongoose";
import { isPopulatedUser, type LeanPost, type LeanUser } from "@/libs/types";
import dbConnect from "@/libs/dbConn";
import Post from "@/models/post";
import User from "@/models/user";
import { getSessionUserFromRequest } from "@/libs/auth";

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * GET /api/search?q=&tag=&category=&sort=latest|trending|oldest&page=1&limit=12&author=
 * Public. Returns published, public posts.
 */
export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const sp = req.nextUrl.searchParams;
    const q = (sp.get("q") || "").trim().slice(0, 100);
    const tag = (sp.get("tag") || "").trim().toLowerCase();
    const category = (sp.get("category") || "").trim();
    const author = (sp.get("author") || "").trim();
    const sort = sp.get("sort") || "latest";
    const page = Math.max(1, parseInt(sp.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(sp.get("limit") || "12", 10) || 12));

    const filter: Record<string, unknown> = { status: "published", visible: "public" };

    // Optional: only posts from authors the signed-in user follows
    if (sp.get("following") === "1") {
      const session = await getSessionUserFromRequest(req);
      if (!session) return NextResponse.json({ posts: [], total: 0, page, limit, hasMore: false });
      const me = await User.findById(session._id).select("following").lean<Pick<LeanUser, "following">>();
      const ids = (me?.following ?? []).map((f: Types.ObjectId) => String(f));
      if (ids.length === 0) return NextResponse.json({ posts: [], total: 0, page, limit, hasMore: false });
      filter.createdUser = { $in: ids };
    }

    if (tag) filter.tags = tag;
    if (category) filter.category = category;
    if (author && /^[a-f\d]{24}$/i.test(author)) filter.createdUser = author;
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ title: rx }, { description: rx }, { subtitle: rx }, { tags: rx }, { category: rx }];
    }

    const sortSpec: Record<string, 1 | -1> =
      sort === "trending"
        ? { views: -1, publishedAt: -1 }
        : sort === "oldest"
        ? { publishedAt: 1, createdAt: 1 }
        : { publishedAt: -1, createdAt: -1 };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort(sortSpec)
        .skip((page - 1) * limit)
        .limit(limit)
        .select("title description thumbnail coverAlt tags category readingTime views likes comments publishedAt createdAt createdUser")
        .populate({ path: "createdUser", select: "firstName lastName avatar" })
        .lean<LeanPost[]>(),
      Post.countDocuments(filter),
    ]);

    const out = posts.map((p) => ({
      _id: String(p._id),
      title: p.title,
      description: p.description,
      thumbnail: p.thumbnail,
      coverAlt: p.coverAlt ?? "",
      tags: p.tags ?? [],
      category: p.category ?? "",
      readingTime: p.readingTime ?? 1,
      views: p.views ?? 0,
      likesCount: Array.isArray(p.likes) ? p.likes.length : 0,
      commentsCount: Array.isArray(p.comments) ? p.comments.length : 0,
      publishedAt: p.publishedAt ?? p.createdAt,
      author: isPopulatedUser(p.createdUser)
        ? { _id: String(p.createdUser._id), firstName: p.createdUser.firstName, lastName: p.createdUser.lastName, avatar: p.createdUser.avatar }
        : null,
    }));

    return NextResponse.json({ posts: out, total, page, limit, hasMore: page * limit < total });
  } catch (error) {
    console.error("search error", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
