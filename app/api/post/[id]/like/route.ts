import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/libs/dbConn";
import { getSessionUserFromRequest } from "@/libs/auth";
import { notify } from "@/libs/notify";
import Post, { type ILike } from "@/models/post";
import { isValidObjectId } from "@/libs/utils";

/** POST /api/post/[id]/like — toggles the current user's like. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUserFromRequest(req);
    if (!session) return NextResponse.json({ error: "Not authorized" }, { status: 401 });
    const { id } = await params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid post" }, { status: 400 });
    await dbConnect();

    const post = await Post.findById(id).select("likes createdUser");
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    const already = post.likes.some((l: ILike) => String(l.user) === session._id);
    if (already) {
      await Post.updateOne({ _id: id }, { $pull: { likes: { user: session._id } } });
    } else {
      await Post.updateOne({ _id: id }, { $push: { likes: { user: session._id, createdAt: new Date() } } });
      notify({ recipient: String(post.createdUser), actor: session._id, type: "like", post: id });
    }
    const count = post.likes.length + (already ? -1 : 1);
    return NextResponse.json({ liked: !already, count });
  } catch (error) {
    console.error("like error", error);
    return NextResponse.json({ error: "Could not update like" }, { status: 500 });
  }
}
