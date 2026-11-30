import mongoose, { Schema, Document, Types } from "mongoose";

// Comment with optional parent for threaded replies
export interface IComment {
  _id?: Types.ObjectId;
  user: Schema.Types.ObjectId;
  text: string;
  parent?: Types.ObjectId | null;
  createdAt: Date;
}

export interface ILike {
  user: Schema.Types.ObjectId;
  createdAt: Date;
}

export interface IPostVersion {
  title: string;
  content: string;
  savedAt: Date;
}

export type PostStatus = "draft" | "published" | "scheduled";
export type PostVisibility = "public" | "private" | "unlisted";

export interface IPost extends Document {
  title: string;
  subtitle?: string;
  description: string;
  visible: PostVisibility;
  status: PostStatus;
  content: string;
  thumbnail: string;
  coverAlt?: string;
  slug?: string;
  tags: string[];
  category?: string;
  seoTitle?: string;
  seoDescription?: string;
  readingTime: number;
  views: number;
  reads: number;
  scheduledAt?: Date | null;
  publishedAt?: Date | null;
  createdUser: Schema.Types.ObjectId;
  comments: IComment[];
  likes: ILike[];
  bookmarksCount: number;
  versions: IPostVersion[];
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema: Schema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    subtitle: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      // Required for anything that is not a draft (keeps old contract for published posts)
      required: function (this: any) {
        return this.status !== "draft";
      },
      default: "",
      trim: true,
    },
    visible: {
      type: String,
      default: "public",
      enum: ["private", "public", "unlisted"],
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "published", "scheduled"],
      default: "published",
      index: true,
    },
    content: {
      type: String,
      required: function (this: any) {
        return this.status !== "draft";
      },
      default: "",
    },
    thumbnail: {
      type: String,
      required: function (this: any) {
        return this.status !== "draft";
      },
      default: "",
    },
    coverAlt: {
      type: String,
      default: "",
    },
    slug: {
      type: String,
      trim: true,
      index: true,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    category: {
      type: String,
      default: "",
      index: true,
    },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    readingTime: { type: Number, default: 1 },
    views: { type: Number, default: 0 },
    reads: { type: Number, default: 0 },
    scheduledAt: { type: Date, default: null },
    publishedAt: { type: Date, default: null },
    createdUser: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    comments: [
      {
        user: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        text: {
          type: String,
          required: true,
        },
        parent: {
          type: Schema.Types.ObjectId,
          default: null,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    likes: [
      {
        user: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    bookmarksCount: { type: Number, default: 0 },
    versions: [
      {
        title: String,
        content: String,
        savedAt: { type: Date, default: Date.now },
      },
    ],
    rating: {
      type: Number,
      default: 1,
      min: 1,
      max: 5,
    },
  },
  { timestamps: true }
);

PostSchema.index({ title: "text", description: "text", tags: "text" });
PostSchema.index({ status: 1, visible: 1, publishedAt: -1 });

const Post = mongoose.models.Post || mongoose.model<IPost>("Post", PostSchema);

export default Post;
