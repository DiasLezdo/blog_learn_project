import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/libs/dbConn";
import { getSessionUserFromRequest } from "@/libs/auth";
import Notification from "@/models/notification";
import "@/models/user";
import "@/models/post";
import { isPopulatedUser, type LeanNotification } from "@/libs/types";

/** GET /api/notifications?limit=20 */
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionUserFromRequest(req);
    if (!session) return NextResponse.json({ error: "Not authorized" }, { status: 401 });
    await dbConnect();
    const limit = Math.min(50, Math.max(1, parseInt(req.nextUrl.searchParams.get("limit") || "20", 10) || 20));
    const [notifications, unread] = await Promise.all([
      Notification.find({ user: session._id })
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate({ path: "actor", select: "firstName lastName avatar" })
        .populate({ path: "post", select: "title" })
        .lean<LeanNotification[]>(),
      Notification.countDocuments({ user: session._id, read: false }),
    ]);
    return NextResponse.json({
      notifications: notifications.map((n) => ({
        _id: String(n._id),
        type: n.type,
        read: n.read,
        createdAt: n.createdAt,
        actor: isPopulatedUser(n.actor) ? { _id: String(n.actor._id), firstName: n.actor.firstName, lastName: n.actor.lastName, avatar: n.actor.avatar } : null,
        post: n.post && "title" in n.post ? { _id: String(n.post._id), title: n.post.title } : null,
      })),
      unread,
    });
  } catch (error) {
    console.error("notifications GET", error);
    return NextResponse.json({ error: "Could not load notifications" }, { status: 500 });
  }
}

/** PUT /api/notifications  body: { ids?: string[]; all?: boolean } */
export async function PUT(req: NextRequest) {
  try {
    const session = await getSessionUserFromRequest(req);
    if (!session) return NextResponse.json({ error: "Not authorized" }, { status: 401 });
    await dbConnect();
    const body = await req.json().catch(() => ({}));
    if (body.all) {
      await Notification.updateMany({ user: session._id, read: false }, { $set: { read: true } });
    } else if (Array.isArray(body.ids) && body.ids.length) {
      await Notification.updateMany({ user: session._id, _id: { $in: body.ids } }, { $set: { read: true } });
    }
    const unread = await Notification.countDocuments({ user: session._id, read: false });
    return NextResponse.json({ message: "Updated", unread });
  } catch (error) {
    console.error("notifications PUT", error);
    return NextResponse.json({ error: "Could not update notifications" }, { status: 500 });
  }
}
