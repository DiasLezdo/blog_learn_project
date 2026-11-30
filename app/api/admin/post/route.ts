import dbConnect from "@/libs/dbConn";
import { getSessionUserFromRequest } from "@/libs/auth";
import Post from "@/models/post";
import "@/models/user";
import { NextRequest, NextResponse } from "next/server";

/** GET /api/admin/post?page=1&limit=20 — admin only. All posts regardless of status. */
export async function GET(req: NextRequest) {
  const session = await getSessionUserFromRequest(req);
  if (!session || session.role !== 1) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  await dbConnect();
  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, parseInt(sp.get("page") || "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(sp.get("limit") || "20", 10) || 20));
  const [posts, total] = await Promise.all([
    Post.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("title status visible thumbnail views createdAt createdUser")
      .populate({ path: "createdUser", select: "firstName lastName email" })
      .lean(),
    Post.countDocuments(),
  ]);
  return NextResponse.json({ posts, total, page, limit }, { status: 200 });
}
