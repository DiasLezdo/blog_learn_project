export type PostStatus = "draft" | "published" | "scheduled";
export type PostVisibility = "public" | "private" | "unlisted";

export interface EditorDraft {
  title: string;
  subtitle: string;
  content: string;
  description: string;
  tags: string[];
  category: string;
  slug: string;
  slugTouched: boolean;
  seoTitle: string;
  seoDescription: string;
  visible: PostVisibility;
  status: PostStatus;
  scheduledAt: string; // datetime-local value or ""
  coverUrl: string; // existing/remote cover
  coverAlt: string;
}

export interface PostVersion {
  title: string;
  content: string;
  savedAt: string;
}

export interface LoadedPost extends EditorDraft {
  _id: string;
  updatedAt: string;
  versions: PostVersion[];
}

export const emptyDraft = (): EditorDraft => ({
  title: "",
  subtitle: "",
  content: "",
  description: "",
  tags: [],
  category: "",
  slug: "",
  slugTouched: false,
  seoTitle: "",
  seoDescription: "",
  visible: "public",
  status: "draft",
  scheduledAt: "",
  coverUrl: "",
  coverAlt: "",
});

export type SaveState = "idle" | "dirty" | "saving-local" | "saved-local" | "saving" | "saved" | "error";
