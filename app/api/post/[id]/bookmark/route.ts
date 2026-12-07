import { NextRequest, NextResponse } from "next/server";
import type { Types } from "mongoose";
import dbConnect from "@/libs/dbConn";
import { getSessionUserFromRequest } from "@/libs/auth";
import { notify } from "@/libs/notify";
import Post from "@/models/post";
import User from "@/models/user";
import { isValidObjectId } from "@/libs/utils";

/** POST /api/post/[id]/bookmark — toggles a bookmark for the current user. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUserFromRequest(req);
    if (!session) return NextResponse.json({ error: "Not authorized" }, { status: 401 });
    const { id } = await params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid post" }, { status: 400 });
    await dbConnect();

    const [post, user] = await Promise.all([
      Post.findById(id).select("createdUser bookmarksCount"),
      User.findById(session._id).select("bookmarks"),
    ]);
    if (!post || !user) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const already = (user.bookmarks ?? []).some((b: Types.ObjectId) => String(b) === id);
    if (already) {
      await Promise.all([
        User.updateOne({ _id: session._id }, { $pull: { bookmarks: id } }),
        Post.updateOne({ _id: id, bookmarksCount: { $gt: 0 } }, { $inc: { bookmarksCount: -1 } }),
      ]);
    } else {
      await Promise.all([
        User.updateOne({ _id: session._id }, { $addToSet: { bookmarks: id } }),
        Post.updateOne({ _id: id }, { $inc: { bookmarksCount: 1 } }),
      ]);
      notify({ recipient: String(post.createdUser), actor: session._id, type: "bookmark", post: id });
    }
    return NextResponse.json({ bookmarked: !already });
  } catch (error) {
    console.error("bookmark error", error);
    return NextResponse.json({ error: "Could not update bookmark" }, { status: 500 });
  }
}
