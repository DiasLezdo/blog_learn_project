import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import dbConnect from "@/libs/dbConn";
import { getSessionUserFromRequest } from "@/libs/auth";
import { notify } from "@/libs/notify";
import { isValidObjectId } from "@/libs/utils";
import Post, { type IComment } from "@/models/post";
import User from "@/models/user";
import type { LeanUserRef } from "@/libs/types";

/**
 * POST /api/post/comment  body: { comment, postId, parentId? }
 * Response: { message, comment } — `comment` is new (populated user) for optimistic UIs.
 */
export async function POST(req: NextRequest) {
  try {
    const { comment, postId, parentId } = await req.json();
    if (!isValidObjectId(postId)) return NextResponse.json({ message: "Post not found" }, { status: 401 });
    const text = typeof comment === "string" ? comment.trim() : "";
    if (!text) return NextResponse.json({ error: "Comment cannot be empty" }, { status: 400 });
    if (text.length > 2000) return NextResponse.json({ error: "Comment is too long (max 2000 characters)" }, { status: 400 });

    await dbConnect();
    const post = await Post.findById(postId).select("createdUser comments");
    if (!post) return NextResponse.json({ message: "Post not found" }, { status: 401 });

    const session = await getSessionUserFromRequest(req);
    if (!session) return NextResponse.json({ error: "Session not found", message: "Invalid session" }, { status: 400 });

    let parent: Types.ObjectId | null = null;
    let parentAuthor: string | null = null;
    if (parentId && isValidObjectId(parentId)) {
      const parentComment = post.comments.find((c: IComment) => String(c._id) === parentId);
      if (!parentComment) return NextResponse.json({ error: "Parent comment not found" }, { status: 400 });
      // Keep threads one level deep: replying to a reply attaches to the root
      parent = parentComment.parent ? parentComment.parent : parentComment._id;
      parentAuthor = String(parentComment.user);
    }

    const newComment = { _id: new Types.ObjectId(), user: session._id, text, parent, createdAt: new Date() };

    try {
      await Post.findByIdAndUpdate(post._id, { $push: { comments: newComment } }, { new: true });
    } catch (error) {
      return NextResponse.json({ errorCatch: error, error: "Comment Not Update" }, { status: 401 });
    }

    if (parent && parentAuthor) {
      notify({ recipient: parentAuthor, actor: session._id, type: "reply", post: postId, commentId: String(newComment._id) });
    }
    notify({ recipient: String(post.createdUser), actor: session._id, type: "comment", post: postId, commentId: String(newComment._id) });

    const author = await User.findById(session._id).select("firstName lastName avatar profession").lean<LeanUserRef>();

    return NextResponse.json(
      {
        message: "User Comment added Successfully",
        comment: {
          _id: String(newComment._id),
          text,
          parent: parent ? String(parent) : null,
          createdAt: newComment.createdAt,
          user: author
            ? { _id: String(author._id), firstName: author.firstName, lastName: author.lastName, avatar: author.avatar, profession: author.profession }
            : { _id: session._id },
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Comment error:", error);
    return NextResponse.json({ errorCatch: error, error: "Internal Server Error." }, { status: 500 });
  }
}

/** DELETE /api/post/comment  body: { commentId, postId } — comment author, post owner, or admin. */
export async function DELETE(req: NextRequest) {
  try {
    const { commentId, postId } = await req.json();
    if (!isValidObjectId(postId) || !isValidObjectId(commentId)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    const session = await getSessionUserFromRequest(req);
    if (!session) return NextResponse.json({ message: "Session not found" }, { status: 401 });

    await dbConnect();
    const post = await Post.findById(postId).select("createdUser comments");
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    const target = post.comments.find((c: IComment) => String(c._id) === commentId);
    if (!target) return NextResponse.json({ error: "Comment not found" }, { status: 404 });

    const allowed = String(target.user) === session._id || String(post.createdUser) === session._id || session.role === 1;
    if (!allowed) return NextResponse.json({ error: "Not allowed" }, { status: 403 });

    // Remove the comment and any replies to it
    await Post.findByIdAndUpdate(postId, {
      $pull: { comments: { $or: [{ _id: commentId }, { parent: commentId }] } },
    });

    return NextResponse.json({ message: "Comment deleted" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting comment:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
