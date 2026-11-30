import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/libs/dbConn";
import { getSessionUserFromRequest } from "@/libs/auth";
import { uploadImage } from "@/libs/cloudinary";
import { applyPostFields, readPostFields, validatePublishable } from "@/libs/posts";
import { isValidObjectId } from "@/libs/utils";
import Post from "@/models/post";

const MAX_VERSIONS = 15;

/** GET /api/post/[id] — owner or admin only. Returns { post, message }. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await dbConnect();
  const postId = (await params).id;
  if (!isValidObjectId(postId)) return NextResponse.json({ error: "Post not valid" }, { status: 400 });

  const session = await getSessionUserFromRequest(req);
  if (!session) return NextResponse.json({ error: "Not Authorized" }, { status: 400 });

  const post = await Post.findById(postId);
  if (!post) return NextResponse.json({ error: "Post not valid" }, { status: 400 });

  if (post.createdUser.toString() == session._id || session.role == 1) {
    return NextResponse.json({ post: post, message: "User Verified" }, { status: 200 });
  }
  return NextResponse.json({ error: "Not Auth" }, { status: 400 });
}

/**
 * PUT /api/post/[id]  (multipart form) — owner or admin only.
 * Same fields as POST /api/post. Any omitted field keeps its current value.
 * Also accepts `restoreVersion` (index) to roll back title/content from history.
 * Response: { message: "Post Updated" }
 */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const postId = (await params).id;
    if (!isValidObjectId(postId)) return NextResponse.json({ error: "Post not valid" }, { status: 400 });

    const session = await getSessionUserFromRequest(req);
    if (!session) return NextResponse.json({ error: "Not Authorized" }, { status: 400 });

    const post = await Post.findById(postId);
    if (!post) return NextResponse.json({ error: "Post not valid" }, { status: 400 });
    if (post.createdUser.toString() !== session._id && session.role !== 1) {
      return NextResponse.json({ error: "Not Auth" }, { status: 403 });
    }

    const data = await req.formData();
    const input = readPostFields(data);

    // Version history: snapshot before content/title changes
    const restoreIdx = data.get("restoreVersion");
    if (typeof restoreIdx === "string" && restoreIdx !== "") {
      const idx = parseInt(restoreIdx, 10);
      const v = post.versions?.[idx];
      if (!v) return NextResponse.json({ error: "Version not found" }, { status: 400 });
      post.versions.unshift({ title: post.title, content: post.content, savedAt: new Date() });
      post.title = v.title || post.title;
      post.content = v.content || post.content;
      input.title = undefined;
      input.content = undefined;
    } else {
      const contentChanged = input.content !== undefined && input.content !== post.content;
      const titleChanged = input.title !== undefined && input.title.trim() !== post.title;
      if ((contentChanged || titleChanged) && post.content) {
        post.versions.unshift({ title: post.title, content: post.content, savedAt: new Date() });
      }
    }
    if (post.versions.length > MAX_VERSIONS) post.versions = post.versions.slice(0, MAX_VERSIONS);

    const file = data.get("thumbnail");
    const thumbnailUrl = data.get("thumbnailUrl");
    if (file instanceof File && file.size > 0) {
      try {
        const uploaded = await uploadImage(file, "next-beloogo");
        post.thumbnail = uploaded.secure_url;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Thumbnail Not Uploaded";
        return NextResponse.json({ error: message }, { status: 401 });
      }
    } else if (typeof thumbnailUrl === "string" && /^https:\/\//.test(thumbnailUrl)) {
      post.thumbnail = thumbnailUrl;
    }

    applyPostFields(post, input, { isNew: false });

    if (post.status !== "draft") {
      const problem = validatePublishable({
        title: post.title,
        description: post.description,
        content: post.content,
        thumbnail: post.thumbnail,
      });
      if (problem) return NextResponse.json({ error: problem }, { status: 400 });
    }

    try {
      await post.save();
    } catch (error) {
      return NextResponse.json({ error: "Post Not updated", errorCatch: error }, { status: 401 });
    }
    return NextResponse.json({ message: "Post Updated", status: post.status }, { status: 200 });
  } catch (error) {
    console.error("Update post error:", error);
    return NextResponse.json({ error: "Not Auth", errorCatch: error }, { status: 500 });
  }
}

/** DELETE /api/post/[id] — owner or admin only. */
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const postId = (await params).id;
  if (!isValidObjectId(postId)) return NextResponse.json({ error: "Post not valid" }, { status: 400 });

  const session = await getSessionUserFromRequest(req);
  if (!session) return NextResponse.json({ error: "Not Authorized" }, { status: 400 });

  await dbConnect();
  const post = await Post.findById(postId).select("createdUser");
  if (!post) return NextResponse.json({ error: "Post not valid" }, { status: 400 });

  if (post.createdUser.toString() == session._id || session.role == 1) {
    try {
      await Post.findByIdAndDelete(postId);
    } catch (error) {
      return NextResponse.json({ error: "post not Deleted", errorCatch: error }, { status: 400 });
    }
    return NextResponse.json({ message: "Post Deleted" }, { status: 200 });
  }
  return NextResponse.json({ error: "Not Auth" }, { status: 400 });
}
