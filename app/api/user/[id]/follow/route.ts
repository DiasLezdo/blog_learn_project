import { NextRequest, NextResponse } from "next/server";
import type { Types } from "mongoose";
import dbConnect from "@/libs/dbConn";
import { getSessionUserFromRequest } from "@/libs/auth";
import { notify } from "@/libs/notify";
import User from "@/models/user";
import { isValidObjectId } from "@/libs/utils";

/** POST /api/user/[id]/follow — toggles following the given author. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUserFromRequest(req);
    if (!session) return NextResponse.json({ error: "Not authorized" }, { status: 401 });
    const { id } = await params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid user" }, { status: 400 });
    if (id === session._id) return NextResponse.json({ error: "You cannot follow yourself" }, { status: 400 });
    await dbConnect();

    const [target, me] = await Promise.all([
      User.findById(id).select("followers"),
      User.findById(session._id).select("following"),
    ]);
    if (!target || !me) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const already = (me.following ?? []).some((f: Types.ObjectId) => String(f) === id);
    if (already) {
      await Promise.all([
        User.updateOne({ _id: session._id }, { $pull: { following: id } }),
        User.updateOne({ _id: id }, { $pull: { followers: session._id } }),
      ]);
    } else {
      await Promise.all([
        User.updateOne({ _id: session._id }, { $addToSet: { following: id } }),
        User.updateOne({ _id: id }, { $addToSet: { followers: session._id } }),
      ]);
      notify({ recipient: id, actor: session._id, type: "follow" });
    }
    const followers = (target.followers?.length ?? 0) + (already ? -1 : 1);
    return NextResponse.json({ following: !already, followers: Math.max(0, followers) });
  } catch (error) {
    console.error("follow error", error);
    return NextResponse.json({ error: "Could not update follow" }, { status: 500 });
  }
}
