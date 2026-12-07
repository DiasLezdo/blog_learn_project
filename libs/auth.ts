import "server-only";
import { cookies } from "next/headers";
import { decrypt } from "./session";
import dbConnect from "./dbConn";
import User from "@/models/user";
import { NextRequest } from "next/server";
import type { Types } from "mongoose";
import type { LeanUser } from "./types";

export interface SessionUser {
  _id: string;
  email: string;
  role: number;
}

/** Read and verify the session cookie. Returns null when absent or invalid. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const cookie = (await cookies()).get("session");
  if (!cookie?.value) return null;
  const payload = await decrypt(cookie.value);
  if (!payload || !payload._id) return null;
  return {
    _id: String(payload._id),
    email: String(payload.email ?? ""),
    role: Number(payload.role ?? 0),
  };
}

/** Same as getSessionUser but for route handlers that receive a NextRequest. */
export async function getSessionUserFromRequest(
  req: NextRequest
): Promise<SessionUser | null> {
  const cookie = req.cookies.get("session");
  if (!cookie?.value) return null;
  const payload = await decrypt(cookie.value);
  if (!payload || !payload._id) return null;
  return {
    _id: String(payload._id),
    email: String(payload.email ?? ""),
    role: Number(payload.role ?? 0),
  };
}

export interface CurrentUser {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: number;
  avatar: string;
  bio: string;
  profession: string;
  username: string;
  socialLinks: { facebook?: string; twitter?: string; linkedin?: string; website?: string; github?: string };
  followersCount: number;
  followingCount: number;
  bookmarks: string[];
  following: string[];
  notificationPrefs: { comments: boolean; follows: boolean; likes: boolean; email: boolean };
}

/** Load the full current user document (lean) or null. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getSessionUser();
  if (!session) return null;
  await dbConnect();
  const user = await User.findById(session._id)
    .select(
      "firstName lastName email role avatar bio profession username socialLinks followers following bookmarks notificationPrefs"
    )
    .lean<LeanUser>();
  if (!user) return null;
  return {
    _id: String(user._id),
    firstName: user.firstName ?? "",
    lastName: user.lastName ?? "",
    email: user.email ?? "",
    role: user.role ?? 0,
    avatar: user.avatar ?? "",
    bio: user.bio ?? "",
    profession: user.profession ?? "",
    username: user.username ?? "",
    socialLinks: user.socialLinks ?? {},
    followersCount: Array.isArray(user.followers) ? user.followers.length : 0,
    followingCount: Array.isArray(user.following) ? user.following.length : 0,
    bookmarks: (user.bookmarks ?? []).map((b: Types.ObjectId) => String(b)),
    following: (user.following ?? []).map((b: Types.ObjectId) => String(b)),
    notificationPrefs: {
      comments: user.notificationPrefs?.comments ?? true,
      follows: user.notificationPrefs?.follows ?? true,
      likes: user.notificationPrefs?.likes ?? true,
      email: user.notificationPrefs?.email ?? false,
    },
  };
}
