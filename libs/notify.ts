import Notification, { NotificationType } from "@/models/notification";
import User from "@/models/user";
import type { LeanUser } from "./types";

/**
 * Create a notification for `recipient` unless they triggered it themselves
 * or have turned that type off in their preferences. Never throws.
 */
export async function notify(opts: {
  recipient: string;
  actor: string;
  type: NotificationType;
  post?: string | null;
  commentId?: string | null;
}) {
  try {
    if (!opts.recipient || !opts.actor) return;
    if (String(opts.recipient) === String(opts.actor)) return;

    const prefKey = opts.type === "follow" ? "follows" : opts.type === "like" || opts.type === "bookmark" ? "likes" : "comments";
    const recipient = await User.findById(opts.recipient).select("notificationPrefs").lean<Pick<LeanUser, "notificationPrefs">>();
    if (!recipient) return;
    const prefs = recipient.notificationPrefs ?? {};
    if (prefs[prefKey] === false) return;

    // Avoid duplicate like/bookmark/follow notifications within a short window
    if (opts.type !== "comment" && opts.type !== "reply") {
      const existing = await Notification.findOne({
        user: opts.recipient,
        actor: opts.actor,
        type: opts.type,
        post: opts.post ?? null,
        createdAt: { $gte: new Date(Date.now() - 1000 * 60 * 60 * 24) },
      }).select("_id");
      if (existing) return;
    }

    await Notification.create({
      user: opts.recipient,
      actor: opts.actor,
      type: opts.type,
      post: opts.post ?? null,
      commentId: opts.commentId ?? null,
    });
  } catch (err) {
    console.error("notify failed", err);
  }
}
