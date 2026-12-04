import { NextRequest, NextResponse } from "next/server";
import { getSessionUserFromRequest } from "@/libs/auth";
import { uploadImage } from "@/libs/cloudinary";
import { errorMessage } from "@/libs/utils";

/**
 * POST /api/upload  (multipart: file)
 * Uploads an image for use inside the editor. Returns { url, width, height }.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUserFromRequest(req);
    if (!session) return NextResponse.json({ error: "Not authorized" }, { status: 401 });

    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "No file provided" }, { status: 400 });

    const result = await uploadImage(file, "next-beloogo/content");
    return NextResponse.json({ url: result.secure_url, width: result.width, height: result.height });
  } catch (error) {
    const message = errorMessage(error, "Upload failed");
    console.error("upload error", error);
    return NextResponse.json({ error: `Image upload failed: ${message}` }, { status: 400 });
  }
}
