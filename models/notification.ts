import mongoose, { Schema, Document, Types } from "mongoose";

export type NotificationType = "comment" | "reply" | "like" | "follow" | "bookmark";

export interface INotification extends Document {
  user: Types.ObjectId; // recipient
  actor: Types.ObjectId; // who triggered it
  type: NotificationType;
  post?: Types.ObjectId | null;
  commentId?: Types.ObjectId | null;
  read: boolean;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    actor: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["comment", "reply", "like", "follow", "bookmark"],
      required: true,
    },
    post: { type: Schema.Types.ObjectId, ref: "Post", default: null },
    commentId: { type: Schema.Types.ObjectId, default: null },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

NotificationSchema.index({ user: 1, createdAt: -1 });

const Notification =
  mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", NotificationSchema);

export default Notification;
