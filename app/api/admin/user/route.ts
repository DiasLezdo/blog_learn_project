import dbConnect from "@/libs/dbConn";
import { getSessionUserFromRequest } from "@/libs/auth";
import { isValidObjectId } from "@/libs/utils";
import User from "@/models/user";
import Post from "@/models/post";
import { NextRequest, NextResponse } from "next/server";

/** GET /api/admin/user — admin only. Lightweight user list. */
export async function GET(req: NextRequest) {
  const session = await getSessionUserFromRequest(req);
  if (!session || session.role !== 1) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  await dbConnect();
  const users = await User.find().select("firstName lastName email role verify avatar createdAt").sort({ createdAt: -1 }).lean();
  return NextResponse.json({ users }, { status: 200 });
}

/** DELETE /api/admin/user  body: { id } — admin only. Removes the user and their posts. */
export async function DELETE(req: NextRequest) {
  try {
    const session = await getSessionUserFromRequest(req);
    if (!session || session.role !== 1) return NextResponse.json({ error: "Not authorized" }, { status: 403 });

    const { id } = await req.json();
    if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid user" }, { status: 400 });
    if (id === session._id) return NextResponse.json({ error: "You cannot delete your own account here" }, { status: 400 });

    await dbConnect();
    await Promise.all([User.findByIdAndDelete(id), Post.deleteMany({ createdUser: id })]);

    return NextResponse.json({ message: "Deleted" }, { status: 200 });
  } catch (error) {
    console.error("Delete user error:", error);
    return NextResponse.json({ error: "Internal Server Error." }, { status: 500 });
  }
}
