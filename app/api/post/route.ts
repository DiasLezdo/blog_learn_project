import { errorMessage } from "@/libs/utils";
import { NextRequest, NextResponse } from "next/server";
import { HydratedDocument } from "mongoose";
import dbConnect from "@/libs/dbConn";
import { getSessionUserFromRequest } from "@/libs/auth";
import { uploadImage } from "@/libs/cloudinary";
import { applyPostFields, readPostFields, validatePublishable } from "@/libs/posts";
import Post, { IPost } from "@/models/post";

/**
 * POST /api/post  (multipart form)
 * Original fields: title, description, visible, content, thumbnail (File)
 * Added (all optional): subtitle, status (draft|published|scheduled), scheduledAt,
 *   tags (comma separated), category, slug, seoTitle, seoDescription, coverAlt,
 *   thumbnailUrl (already-uploaded cover URL instead of a File)
 * Response: { message: "Post Added", id }
 */
export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const data = await req.formData();

    const session = await getSessionUserFromRequest(req);
    if (!session) {
      return NextResponse.json({ message: "Session not found", error: "Session not found" }, { status: 401 });
    }

    const input = readPostFields(data);
    const file = data.get("thumbnail");
    const thumbnailUrl = data.get("thumbnailUrl");

    let thumbnail = "";
    if (file instanceof File && file.size > 0) {
      const uploaded = await uploadImage(file, "next-beloogo");
      thumbnail = uploaded.secure_url;
    } else if (typeof thumbnailUrl === "string" && /^https:\/\//.test(thumbnailUrl)) {
      thumbnail = thumbnailUrl;
    }

    const post: HydratedDocument<IPost> = new Post({ createdUser: session._id, thumbnail });
    applyPostFields(post, input, { isNew: true });

    if (post.status !== "draft") {
      const problem = validatePublishable({
        title: post.title,
        description: post.description,
        content: post.content,
        thumbnail: post.thumbnail,
      });
      if (problem) return NextResponse.json({ error: problem }, { status: 400 });
    } else if (!post.title) {
      post.title = "Untitled draft";
    }

    await post.save();
    return NextResponse.json({ message: "Post Added", id: String(post._id), status: post.status }, { status: 200 });
  } catch (error) {
    const message = errorMessage(error, "Internal Server Error.");
    console.error("Create post error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
