import type { Types } from "mongoose";

/**
 * Shapes of documents as returned by Mongoose `.lean()` queries.
 * Fields are optional-safe because most queries `.select()` a subset.
 */

export type LeanId = Types.ObjectId | string;

export interface LeanSocialLinks {
  facebook?: string;
  twitter?: string;
  linkedin?: string;
  website?: string;
  github?: string;
}

export interface LeanNotificationPrefs {
  comments?: boolean;
  follows?: boolean;
  likes?: boolean;
  email?: boolean;
}

/** A user as it appears when populated into another document. */
export interface LeanUserRef {
  _id: Types.ObjectId;
  /** Required by the schema, so present whenever the field is selected. */
  firstName: string;
  lastName: string;
  avatar?: string;
  profession?: string;
  bio?: string;
  username?: string;
  socialLinks?: LeanSocialLinks;
  followers?: Types.ObjectId[];
}

export interface LeanReadingHistoryEntry<P = Types.ObjectId> {
  post: P;
  readAt: Date;
}

export interface LeanUser extends LeanUserRef {
  email?: string;
  role?: number;
  verify?: boolean;
  following?: Types.ObjectId[];
  bookmarks?: Types.ObjectId[];
  readingHistory?: LeanReadingHistoryEntry[];
  notificationPrefs?: LeanNotificationPrefs;
  createdAt?: Date;
  updatedAt?: Date;
}

/** A user whose bookmarks and reading history were populated with posts. */
export interface LeanUserWithLibrary extends Omit<LeanUser, "bookmarks" | "readingHistory"> {
  bookmarks?: (LeanPost | null)[];
  readingHistory?: LeanReadingHistoryEntry<LeanPost | null>[];
}

export interface LeanComment {
  _id: Types.ObjectId;
  user: Types.ObjectId | LeanUserRef;
  text: string;
  parent?: Types.ObjectId | null;
  createdAt: Date;
}

export interface LeanLike {
  _id?: Types.ObjectId;
  user: Types.ObjectId | LeanUserRef;
  createdAt: Date;
}

export interface LeanPostVersion {
  _id?: Types.ObjectId;
  title?: string;
  content?: string;
  savedAt?: Date;
}

export type LeanPostStatus = "draft" | "published" | "scheduled";
export type LeanPostVisibility = "public" | "private" | "unlisted";

export interface LeanPost {
  _id: Types.ObjectId;
  /** Required by the schema, so present whenever the field is selected. */
  title: string;
  subtitle?: string;
  description?: string;
  visible?: LeanPostVisibility;
  status?: LeanPostStatus;
  content?: string;
  thumbnail?: string;
  coverAlt?: string;
  slug?: string;
  /** Defaults to [] in the schema. */
  tags: string[];
  category?: string;
  seoTitle?: string;
  seoDescription?: string;
  readingTime?: number;
  views?: number;
  reads?: number;
  scheduledAt?: Date | null;
  publishedAt?: Date | null;
  createdUser: Types.ObjectId | LeanUserRef;
  comments?: LeanComment[];
  likes?: LeanLike[];
  bookmarksCount?: number;
  versions?: LeanPostVersion[];
  rating?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface LeanNotification {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  actor: Types.ObjectId | LeanUserRef | null;
  type: "comment" | "reply" | "like" | "follow" | "bookmark";
  post?: Types.ObjectId | Pick<LeanPost, "_id" | "title"> | null;
  commentId?: Types.ObjectId | null;
  read: boolean;
  createdAt: Date;
}

export interface LeanFeedback {
  _id: Types.ObjectId;
  email?: string;
  subject?: string;
  message?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/** True when a ref field was populated into a user object. */
export function isPopulatedUser(x: unknown): x is LeanUserRef {
  return !!x && typeof x === "object" && "firstName" in (x as object);
}

/** True when a ref field was populated into a post object. */
export function isPopulatedPost(x: unknown): x is LeanPost {
  return !!x && typeof x === "object" && ("title" in (x as object) || "status" in (x as object));
}

/** The ObjectId behind a possibly-populated ref, as a string. */
export function refId(x: Types.ObjectId | string | { _id: Types.ObjectId } | null | undefined): string {
  if (!x) return "";
  if (typeof x === "string") return x;
  if (typeof x === "object" && "_id" in x && !(x as Types.ObjectId).toHexString) return String((x as { _id: Types.ObjectId })._id);
  return String(x);
}
