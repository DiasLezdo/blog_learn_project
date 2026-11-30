import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/libs/dbConn";
import { getSessionUserFromRequest } from "@/libs/auth";
import Post from "@/models/post";
import User from "@/models/user";
import { isValidObjectId } from "@/libs/utils";

/**
 * POST /api/post/[id]/view  body: { type: "view" | "read" }
 * Public (works without a session). Increments counters; for signed-in
 * readers a "read" also records reading history.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid post" }, { status: 400 });
    const body = await req.json().catch(() => ({}));
    const type = body?.type === "read" ? "read" : "view";
    await dbConnect();

    const inc = type === "read" ? { reads: 1 } : { views: 1 };
    const post = await Post.findOneAndUpdate({ _id: id }, { $inc: inc }, { new: true }).select("views reads");
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    if (type === "read") {
      const session = await getSessionUserFromRequest(req);
      if (session) {
        // Keep history unique per post and capped at 100 entries
        await User.updateOne({ _id: session._id }, { $pull: { readingHistory: { post: id } } });
        await User.updateOne(
          { _id: session._id },
          { $push: { readingHistory: { $each: [{ post: id, readAt: new Date() }], $position: 0, $slice: 100 } } }
        );
      }
    }
    return NextResponse.json({ ok: true, views: post.views, reads: post.reads });
  } catch (error) {
    console.error("view error", error);
    return NextResponse.json({ error: "Could not record view" }, { status: 500 });
  }
}
