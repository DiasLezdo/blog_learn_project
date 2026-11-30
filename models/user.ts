import mongoose, { Schema, Document, Types } from "mongoose";
import bcrypt from "bcrypt";

interface SocialLinks {
  facebook?: string;
  twitter?: string;
  linkedin?: string;
  website?: string;
  github?: string;
}

export interface INotificationPrefs {
  comments: boolean;
  follows: boolean;
  likes: boolean;
  email: boolean;
}

export interface IUser extends Document {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: number;
  avatar?: string;
  bio?: string;
  profession?: string;
  username?: string;
  socialLinks?: SocialLinks;
  verify: boolean;
  followers: Types.ObjectId[];
  following: Types.ObjectId[];
  bookmarks: Types.ObjectId[];
  readingHistory: { post: Types.ObjectId; readAt: Date }[];
  notificationPrefs: INotificationPrefs;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema: Schema<IUser> = new Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      minlength: [3, "Firstname need at least 3 chars"],
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      minlength: [3, "Lastname needs at least 3 chars"],
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please use a valid email address."],
    },
    password: {
      type: String,
      required: true,
      minlength: [6, "Password needs more than 5 chars"],
    },
    avatar: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      default: "No Bio",
    },
    profession: {
      type: String,
      default: "Content Writter",
    },
    username: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
      index: true,
    },
    role: {
      type: Number,
      default: 0,
    },
    verify: {
      type: Boolean,
      default: false,
    },
    socialLinks: {
      facebook: { type: String, default: "" },
      twitter: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      website: { type: String, default: "" },
      github: { type: String, default: "" },
    },
    followers: [{ type: Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: Schema.Types.ObjectId, ref: "User" }],
    bookmarks: [{ type: Schema.Types.ObjectId, ref: "Post" }],
    readingHistory: [
      {
        post: { type: Schema.Types.ObjectId, ref: "Post" },
        readAt: { type: Date, default: Date.now },
      },
    ],
    notificationPrefs: {
      comments: { type: Boolean, default: true },
      follows: { type: Boolean, default: true },
      likes: { type: Boolean, default: true },
      email: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

UserSchema.pre<IUser>("save", async function (next) {
  const user = this;
  if (!user.isModified("password")) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(12);
    user.password = await bcrypt.hash(user.password, salt);
    next();
  } catch (error) {
    next(error as any);
  }
});

UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
