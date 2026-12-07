import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/libs/dbConn";
import { getSessionUserFromRequest } from "@/libs/auth";
import Post from "@/models/post";
import { isValidObjectId } from "@/libs/utils";

type Action = "delete" | "publish" | "unpublish" | "private" | "public";

/**
 * POST /api/post/bulk  body: { ids: string[]; action: Action }
 * Applies to posts the user owns (admins may act on any post).
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUserFromRequest(req);
    if (!session) return NextResponse.json({ error: "Not authorized" }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const ids: string[] = Array.isArray(body.ids) ? body.ids.filter(isValidObjectId).slice(0, 100) : [];
    const action: Action = body.action;
    if (!ids.length) return NextResponse.json({ error: "No posts selected" }, { status: 400 });
    if (!["delete", "publish", "unpublish", "private", "public"].includes(action)) {
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
    await dbConnect();

    const filter: Record<string, unknown> = { _id: { $in: ids } };
    if (session.role !== 1) filter.createdUser = session._id;

    let result;
    switch (action) {
      case "delete":
        result = await Post.deleteMany(filter);
        return NextResponse.json({ message: "Deleted", count: result.deletedCount });
      case "publish":
        result = await Post.updateMany(filter, { $set: { status: "published", publishedAt: new Date(), scheduledAt: null } });
        return NextResponse.json({ message: "Published", count: result.modifiedCount });
      case "unpublish":
        result = await Post.updateMany(filter, { $set: { status: "draft" } });
        return NextResponse.json({ message: "Moved to drafts", count: result.modifiedCount });
      case "private":
        result = await Post.updateMany(filter, { $set: { visible: "private" } });
        return NextResponse.json({ message: "Made private", count: result.modifiedCount });
      case "public":
        result = await Post.updateMany(filter, { $set: { visible: "public" } });
        return NextResponse.json({ message: "Made public", count: result.modifiedCount });
    }
  } catch (error) {
    console.error("bulk error", error);
    return NextResponse.json({ error: "Bulk action failed" }, { status: 500 });
  }
}
