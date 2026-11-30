import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/libs/dbConn";
import { getSessionUserFromRequest } from "@/libs/auth";
import User from "@/models/user";

/** PUT /api/user/preferences  body: { notificationPrefs?: {comments,follows,likes,email}, username?: string } */
export async function PUT(req: NextRequest) {
  try {
    const session = await getSessionUserFromRequest(req);
    if (!session) return NextResponse.json({ error: "Not authorized" }, { status: 401 });
    await dbConnect();
    const body = await req.json().catch(() => ({}));
    const user = await User.findById(session._id).select("notificationPrefs username");
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    if (body.notificationPrefs && typeof body.notificationPrefs === "object") {
      const p = body.notificationPrefs;
      user.notificationPrefs = {
        comments: p.comments ?? user.notificationPrefs?.comments ?? true,
        follows: p.follows ?? user.notificationPrefs?.follows ?? true,
        likes: p.likes ?? user.notificationPrefs?.likes ?? true,
        email: p.email ?? user.notificationPrefs?.email ?? false,
      };
    }
    if (typeof body.username === "string") {
      const u = body.username.trim().toLowerCase();
      if (u && !/^[a-z0-9_]{3,24}$/.test(u)) {
        return NextResponse.json({ error: "Username must be 3-24 characters: letters, numbers, underscores." }, { status: 400 });
      }
      if (u) {
        const taken = await User.findOne({ username: u, _id: { $ne: session._id } }).select("_id");
        if (taken) return NextResponse.json({ error: "That username is already taken." }, { status: 409 });
      }
      user.username = u || undefined;
    }
    await user.save();
    return NextResponse.json({ message: "Preferences saved", notificationPrefs: user.notificationPrefs, username: user.username ?? "" });
  } catch (error) {
    console.error("preferences error", error);
    return NextResponse.json({ error: "Could not save preferences" }, { status: 500 });
  }
}
