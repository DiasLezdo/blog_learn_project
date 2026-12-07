"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Editor as TiptapEditor } from "@tiptap/core";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CloudOff,
  Eye,
  History,
  Loader2,
  MoreHorizontal,
  PenLine,
  Redo2,
  RotateCcw,
  Send,
  Trash2,
  Undo2,
} from "lucide-react";
import { cn, countWords, readingTimeFromHtml, slugify, stripHtml } from "@/libs/utils";
import { Button } from "../ui/Button";
import { Tooltip } from "../ui/Tooltip";
import { Kbd } from "../ui/Field";
import { useToast } from "../ui/Toast";
import { ConfirmDialog } from "../ui/Dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/DropdownMenu";
import { Editor, type EditorApi } from "./Editor";
import { CoverUpload, type CoverValue } from "./CoverUpload";
import { PublishPanel, type PublishErrors } from "./PublishPanel";
import { PreviewPane } from "./PreviewPane";
import { VersionHistory } from "./VersionHistory";
import { UrlDialog, type UrlKind } from "./UrlDialog";
import { useAutosave, draftStorageKey, clearLocalDraft } from "./useAutosave";
import { ACCEPTED_IMAGE_TYPES } from "./upload";
import type { SlashRequestKind } from "./extensions/SlashCommand";
import { emptyDraft, type EditorDraft, type LoadedPost, type PostStatus, type SaveState } from "./types";

function validate(draft: EditorDraft, hasCover: boolean, forPublish: boolean): PublishErrors {
  const errors: PublishErrors = {};
  if (!forPublish) return errors;
  if (draft.title.trim().length < 3) errors.title = "Give your story a title (at least 3 characters).";
  if (draft.description.trim().length < 6) errors.description = "Add a short excerpt (at least 6 characters).";
  if (stripHtml(draft.content).length < 10) errors.content = "Your story needs a little more content before publishing.";
  if (!hasCover) errors.cover = "Add a cover image before publishing.";
  if (draft.status === "scheduled") {
    const t = new Date(draft.scheduledAt).getTime();
    if (!draft.scheduledAt || Number.isNaN(t)) errors.scheduledAt = "Pick a date and time.";
    else if (t <= Date.now()) errors.scheduledAt = "The scheduled time must be in the future.";
  }
  return errors;
}

function buildFormData(draft: EditorDraft, cover: CoverValue, status: PostStatus): FormData {
  const fd = new FormData();
  fd.append("title", draft.title.trim());
  fd.append("subtitle", draft.subtitle.trim());
  fd.append("description", draft.description.trim());
  fd.append("content", draft.content);
  fd.append("visible", draft.visible);
  fd.append("status", status);
  fd.append("scheduledAt", status === "scheduled" && draft.scheduledAt ? new Date(draft.scheduledAt).toISOString() : "");
  fd.append("tags", draft.tags.join(","));
  fd.append("category", draft.category);
  fd.append("slug", draft.slug || slugify(draft.title));
  fd.append("seoTitle", draft.seoTitle.trim());
  fd.append("seoDescription", draft.seoDescription.trim());
  fd.append("coverAlt", cover.alt.trim());
  if (cover.file) fd.append("thumbnail", cover.file);
  return fd;
}

function StatusPill({ state, lastSavedAt }: { state: SaveState; lastSavedAt: Date | null }) {
  const map: Record<SaveState, { label: string; icon: React.ReactNode; cls: string }> = {
    idle: { label: lastSavedAt ? "Saved" : "Not saved yet", icon: <Check className="h-3.5 w-3.5" />, cls: "text-fg-muted" },
    dirty: { label: "Unsaved changes", icon: <PenLine className="h-3.5 w-3.5" />, cls: "text-fg-muted" },
    "saving-local": { label: "Saving…", icon: <Loader2 className="h-3.5 w-3.5 animate-spin" />, cls: "text-fg-muted" },
    "saved-local": { label: "Saved locally", icon: <Check className="h-3.5 w-3.5" />, cls: "text-fg-muted" },
    saving: { label: "Saving…", icon: <Loader2 className="h-3.5 w-3.5 animate-spin" />, cls: "text-fg-muted" },
    saved: { label: "Saved", icon: <Check className="h-3.5 w-3.5 text-success" />, cls: "text-fg-muted" },
    error: { label: "Not saved", icon: <CloudOff className="h-3.5 w-3.5" />, cls: "text-danger" },
  };
  const m = map[state];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", m.cls)} role="status" aria-live="polite">
      {m.icon}
      {m.label}
    </span>
  );
}

export function EditorShell({ mode, post, authorName }: { mode: "new" | "edit"; post?: LoadedPost; authorName?: string }) {
  const router = useRouter();
  const toast = useToast();
  const postId = post?._id;
  const storageKey = draftStorageKey(postId);

  const [draft, setDraft] = useState<EditorDraft>(() => (post ? { ...post } : emptyDraft()));
  const [cover, setCover] = useState<CoverValue>({ url: post?.coverUrl ?? "", file: null, preview: "", alt: post?.coverAlt ?? "" });
  const [versions, setVersions] = useState(post?.versions ?? []);
  const [serverUpdatedAt, setServerUpdatedAt] = useState(post?.updatedAt ?? null);
  const [dirty, setDirty] = useState(false);
  const [counts, setCounts] = useState({ words: 0, chars: 0, minutes: 1 });
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [preview, setPreview] = useState(false);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [publishOpen, setPublishOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [urlKind, setUrlKind] = useState<UrlKind | null>(null);
  const [busy, setBusy] = useState<"save" | "publish" | "delete" | "restore" | null>(null);
  const [errors, setErrors] = useState<PublishErrors>({});
  const [editorKey, setEditorKey] = useState(0);

  const apiRef = useRef<EditorApi | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);

  const coverSrc = cover.preview || cover.url;

  const patch = useCallback((p: Partial<EditorDraft>) => {
    setDraft((d) => {
      const next = { ...d, ...p };
      if (p.title !== undefined && !next.slugTouched) next.slug = slugify(p.title);
      return next;
    });
    setDirty(true);
  }, []);

  // Keep cover alt in sync with draft
  useEffect(() => {
    setDraft((d) => (d.coverAlt === cover.alt ? d : { ...d, coverAlt: cover.alt }));
  }, [cover.alt]);

  const refreshCounts = useCallback((editor: TiptapEditor) => {
    const html = editor.getHTML();
    const storage = (editor.storage as unknown as { characterCount?: { words?: () => number; characters?: () => number } }).characterCount;
    setCounts({
      words: storage?.words?.() ?? countWords(stripHtml(html)),
      chars: storage?.characters?.() ?? stripHtml(html).length,
      minutes: readingTimeFromHtml(html),
    });
    setCanUndo(editor.can().undo());
    setCanRedo(editor.can().redo());
  }, []);

  // ----- Server save (edit mode) -----
  const reloadVersions = useCallback(async () => {
    if (!postId) return;
    try {
      const res = await fetch(`/api/post/${postId}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setVersions((data.post?.versions ?? []).map((v: { title?: string; content?: string; savedAt?: string }) => ({ title: v.title ?? "", content: v.content ?? "", savedAt: v.savedAt })));
      setServerUpdatedAt(data.post?.updatedAt ?? null);
    } catch {}
  }, [postId]);

  const draftRef = useRef(draft);
  draftRef.current = draft;
  const coverRef = useRef(cover);
  coverRef.current = cover;

  const serverSave = useCallback(async (): Promise<boolean> => {
    if (!postId) return false;
    const d = draftRef.current;
    const c = coverRef.current;
    const status = d.status;
    const errs = validate(d, !!(c.preview || c.url), status !== "draft");
    if (Object.keys(errs).length) return false;
    const res = await fetch(`/api/post/${postId}`, { method: "PUT", body: buildFormData(d, c, status) });
    if (!res.ok) return false;
    setDirty(false);
    if (c.file) setCover((cv) => ({ ...cv, file: null, url: cv.preview || cv.url }));
    reloadVersions();
    return true;
  }, [postId, reloadVersions]);

  const autosave = useAutosave({
    storageKey,
    draft,
    dirty,
    serverUpdatedAt,
    onServerSave: mode === "edit" ? serverSave : undefined,
  });

  // ----- Manual save / publish -----
  const submit = useCallback(
    async (status: PostStatus) => {
      const d = draftRef.current;
      const c = coverRef.current;
      const errs = validate({ ...d, status }, !!(c.preview || c.url), status !== "draft");
      setErrors(errs);
      if (Object.keys(errs).length) {
        setPublishOpen(true);
        toast.error("A few things need attention", Object.values(errs)[0]);
        return;
      }
      setBusy(status === "draft" ? "save" : "publish");
      autosave.markSaving();
      try {
        const url = mode === "new" ? "/api/post" : `/api/post/${postId}`;
        const res = await fetch(url, { method: mode === "new" ? "POST" : "PUT", body: buildFormData(d, c, status) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Could not save your story");
        setDirty(false);
        autosave.markSaved();
        setPublishOpen(false);
        if (mode === "new") {
          clearLocalDraft(draftStorageKey());
          if (status === "draft") {
            toast.success("Draft saved", "You can keep editing or come back later.");
            router.replace(`/home/${data.id}/edit`);
          } else {
            toast.success(status === "scheduled" ? "Story scheduled" : "Story published", status === "scheduled" ? "It will go live at the time you picked." : "Nice work.");
            router.push(`/home/${data.id}`);
          }
        } else {
          const was = d.status;
          setDraft((x) => ({ ...x, status }));
          if (c.file) setCover((cv) => ({ ...cv, file: null, url: cv.preview || cv.url }));
          reloadVersions();
          if (status === "published" && was !== "published") {
            toast.success("Story published", "Taking you to the live story.");
            router.push(`/home/${postId}`);
          } else {
            toast.success(status === "draft" ? "Draft saved" : status === "scheduled" ? "Schedule updated" : "Story updated");
          }
        }
      } catch (err) {
        autosave.markError();
        toast.error("Save failed", err instanceof Error ? err.message : undefined);
      } finally {
        setBusy(null);
      }
    },
    [mode, postId, router, toast, autosave, reloadVersions]
  );

  const quickSave = useCallback(() => {
    if (busy) return;
    const current = draftRef.current.status;
    submit(mode === "new" ? "draft" : current === "scheduled" ? "scheduled" : current);
  }, [busy, mode, submit]);

  const publishFromPanel = useCallback(() => {
    const d = draftRef.current;
    submit(d.scheduledAt ? "scheduled" : "published");
  }, [submit]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      if (e.key.toLowerCase() === "s" && !e.shiftKey) {
        e.preventDefault();
        quickSave();
      } else if (e.key.toLowerCase() === "p" && e.shiftKey) {
        e.preventDefault();
        setPublishOpen(true);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [quickSave]);

  // Warn on leaving with unsaved changes
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  // Title textarea autosize
  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = el.scrollHeight + "px";
  }, [draft.title, preview]);

  // ----- Slash requests -----
  const onRequest = useCallback((kind: SlashRequestKind) => {
    if (kind === "image-upload") fileInputRef.current?.click();
    else setUrlKind(kind);
  }, []);

  const onUrlSubmit = (kind: UrlKind, value: string, alt?: string) => {
    const editor = apiRef.current?.editor;
    setUrlKind(null);
    if (!editor) return;
    if (kind === "image-url") editor.chain().focus().setFigure({ src: value, alt: alt || "" }).run();
    else if (kind === "youtube") editor.chain().focus().setYoutubeVideo({ src: value }).run();
    else if (value.startsWith("link:")) {
      const href = value.slice(5);
      editor.chain().focus().insertContent(`<p><a href="${href}">${href}</a></p>`).run();
    } else editor.chain().focus().setEmbed({ src: value }).run();
  };

  // ----- Recovery -----
  const restoreRecovery = () => {
    const d = autosave.consumeRecovery();
    if (!d) return;
    setDraft({ ...d, coverAlt: cover.alt || d.coverAlt });
    setEditorKey((k) => k + 1);
    setDirty(true);
    toast.success("Draft restored");
  };

  // ----- Versions -----
  const restoreVersion = async (index: number) => {
    if (!postId) return;
    setBusy("restore");
    try {
      const fd = new FormData();
      fd.append("restoreVersion", String(index));
      const res = await fetch(`/api/post/${postId}`, { method: "PUT", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not restore");
      const fresh = await fetch(`/api/post/${postId}`, { cache: "no-store" }).then((r) => r.json());
      const p = fresh.post;
      setDraft((d) => ({ ...d, title: p.title ?? d.title, content: p.content ?? d.content }));
      setVersions((p.versions ?? []).map((v: { title?: string; content?: string; savedAt?: string }) => ({ title: v.title ?? "", content: v.content ?? "", savedAt: v.savedAt })));
      setServerUpdatedAt(p.updatedAt ?? null);
      setEditorKey((k) => k + 1);
      setDirty(false);
      setHistoryOpen(false);
      clearLocalDraft(storageKey);
      toast.success("Version restored");
    } catch (err) {
      toast.error("Restore failed", err instanceof Error ? err.message : undefined);
    } finally {
      setBusy(null);
    }
  };

  const deletePost = async () => {
    if (!postId) return;
    setBusy("delete");
    try {
      const res = await fetch(`/api/post/${postId}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not delete");
      clearLocalDraft(storageKey);
      setDirty(false);
      toast.success("Story deleted");
      router.push("/dashboard/posts");
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
      setBusy(null);
    }
  };

  const backHref = mode === "edit" ? "/dashboard/posts" : "/home";
  const statusLabel = useMemo(() => {
    if (mode === "new") return "New story";
    if (draft.status === "published") return "Published";
    if (draft.status === "scheduled") return "Scheduled";
    return "Draft";
  }, [mode, draft.status]);

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-edge bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-3 sm:px-5">
          <Tooltip content="Back">
            <Link
              href={backHref}
              onClick={(e) => {
                if (dirty && !confirm("You have unsaved changes. Leave anyway?")) e.preventDefault();
              }}
              aria-label="Back"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-fg-muted hover:bg-raised hover:text-fg"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Tooltip>
          <div className="hidden items-center gap-2 sm:flex">
            <span className="rounded-full border border-edge px-2.5 py-0.5 text-xs font-medium text-fg-muted">{statusLabel}</span>
            <StatusPill state={autosave.state} lastSavedAt={autosave.lastSavedAt} />
          </div>
          <span className="sm:hidden">
            <StatusPill state={autosave.state} lastSavedAt={autosave.lastSavedAt} />
          </span>

          <div className="mx-auto hidden items-center gap-3 text-xs text-fg-muted md:flex" aria-live="polite">
            <span>
              <span className="tabular-nums font-medium text-fg">{counts.words}</span> words
            </span>
            <span className="h-3 w-px bg-edge" />
            <span>
              <span className="tabular-nums font-medium text-fg">{counts.chars}</span> characters
            </span>
            <span className="h-3 w-px bg-edge" />
            <span>
              <span className="tabular-nums font-medium text-fg">{counts.minutes}</span> min read
            </span>
          </div>

          <div className="ml-auto flex items-center gap-1">
            <Tooltip content="Undo">
              <Button variant="ghost" size="icon-sm" aria-label="Undo" disabled={!canUndo || preview} onClick={() => apiRef.current?.editor.chain().focus().undo().run()}>
                <Undo2 className="h-4 w-4" />
              </Button>
            </Tooltip>
            <Tooltip content="Redo">
              <Button variant="ghost" size="icon-sm" aria-label="Redo" disabled={!canRedo || preview} onClick={() => apiRef.current?.editor.chain().focus().redo().run()}>
                <Redo2 className="h-4 w-4" />
              </Button>
            </Tooltip>
            <Tooltip content={preview ? "Back to editing" : "Preview"}>
              <Button variant={preview ? "secondary" : "ghost"} size="sm" aria-pressed={preview} onClick={() => setPreview((p) => !p)} leftIcon={preview ? <PenLine className="h-4 w-4" /> : <Eye className="h-4 w-4" />}>
                <span className="hidden sm:inline">{preview ? "Edit" : "Preview"}</span>
              </Button>
            </Tooltip>
            <Tooltip
              content={
                <span className="inline-flex items-center gap-1.5">
                  {mode === "new" ? "Save draft" : "Save"} <Kbd className="bg-canvas/20 text-canvas border-canvas/30">Ctrl S</Kbd>
                </span>
              }
            >
              <Button variant="outline" size="sm" onClick={quickSave} loading={busy === "save"} disabled={!!busy}>
                {mode === "new" ? "Save draft" : "Save"}
              </Button>
            </Tooltip>
            <Button size="sm" onClick={() => setPublishOpen(true)} disabled={!!busy} leftIcon={<Send className="h-4 w-4" />}>
              {mode === "edit" && draft.status === "published" ? "Update" : "Publish"}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label="More actions">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={() => setPublishOpen(true)}>
                  <Send /> Publish settings
                </DropdownMenuItem>
                {mode === "edit" && (
                  <DropdownMenuItem onSelect={() => setHistoryOpen(true)}>
                    <History /> Version history
                  </DropdownMenuItem>
                )}
                {mode === "edit" && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem destructive onSelect={() => setDeleteOpen(true)}>
                      <Trash2 /> Delete story
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {autosave.recovery && (
        <div role="status" className="border-b border-warning/30 bg-warning-soft">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3 px-4 py-2.5 text-sm">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <span className="flex-1 text-fg">We found an unsaved draft from {new Date(autosave.recovery.savedAt).toLocaleString()}.</span>
            <Button size="xs" onClick={restoreRecovery} leftIcon={<RotateCcw className="h-3.5 w-3.5" />}>
              Restore
            </Button>
            <Button size="xs" variant="ghost" onClick={autosave.discardRecovery}>
              Discard
            </Button>
          </div>
        </div>
      )}

      {preview ? (
        <PreviewPane draft={draft} html={draft.content} coverSrc={coverSrc} device={device} onDevice={setDevice} authorName={authorName} />
      ) : (
        <div className="mx-auto w-full max-w-[46rem] flex-1 px-4 pb-24 pt-8 sm:px-6 sm:pt-12">
          <CoverUpload value={cover} onChange={(v) => { setCover(v); setDirty(true); }} className="mb-8" />

          <label htmlFor="story-title" className="sr-only">
            Title
          </label>
          <textarea
            ref={titleRef}
            id="story-title"
            rows={1}
            value={draft.title}
            onChange={(e) => patch({ title: e.target.value.replace(/\n/g, " ") })}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                (document.getElementById("story-subtitle") as HTMLInputElement | null)?.focus();
              }
            }}
            placeholder="Title"
            maxLength={160}
            className="block w-full resize-none overflow-hidden bg-transparent font-serif text-4xl font-semibold leading-tight tracking-tight text-fg placeholder:text-fg-subtle focus:outline-none sm:text-5xl"
          />
          <label htmlFor="story-subtitle" className="sr-only">
            Subtitle
          </label>
          <input
            id="story-subtitle"
            value={draft.subtitle}
            onChange={(e) => patch({ subtitle: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                apiRef.current?.editor.commands.focus("start");
              }
            }}
            placeholder="Add a subtitle (optional)"
            maxLength={200}
            className="mt-3 block w-full bg-transparent font-serif text-xl text-fg-muted placeholder:text-fg-subtle focus:outline-none sm:text-2xl"
          />

          <div className="my-6 h-px bg-edge" />

          <Editor
            key={editorKey}
            initialContent={draft.content}
            onUpdate={(html, editor) => {
              patch({ content: html });
              refreshCounts(editor);
            }}
            onReady={(api) => {
              apiRef.current = api;
              refreshCounts(api.editor);
            }}
            onRequest={onRequest}
          />

          <p className="mt-10 text-center text-xs text-fg-subtle">
            Type <Kbd>/</Kbd> for blocks · Select text for formatting · <Kbd>Ctrl</Kbd> <Kbd>S</Kbd> to save
          </p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        multiple
        className="sr-only"
        aria-label="Upload images"
        onChange={(e) => {
          if (e.target.files?.length) apiRef.current?.insertFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <PublishPanel
        open={publishOpen}
        onOpenChange={setPublishOpen}
        draft={draft}
        onChange={patch}
        onPublish={publishFromPanel}
        onSaveDraft={() => submit("draft")}
        loading={busy === "publish" || busy === "save"}
        mode={mode}
        coverSrc={coverSrc}
        errors={errors}
      />
      <UrlDialog kind={urlKind} onClose={() => setUrlKind(null)} onSubmit={onUrlSubmit} />
      {mode === "edit" && (
        <VersionHistory open={historyOpen} onOpenChange={setHistoryOpen} versions={versions} onRestore={restoreVersion} restoring={busy === "restore"} />
      )}
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this story?"
        description="This permanently removes the story, its comments and version history. This cannot be undone."
        confirmLabel="Delete story"
        destructive
        loading={busy === "delete"}
        onConfirm={deletePost}
      />
    </div>
  );
}

export default EditorShell;
