"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { EditorDraft, SaveState } from "./types";

interface StoredDraft {
  savedAt: string;
  draft: EditorDraft;
}

export function draftStorageKey(postId?: string) {
  return `belogoo:draft:${postId || "new"}`;
}

function readLocal(key: string): StoredDraft | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredDraft;
    if (!parsed?.draft) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearLocalDraft(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {}
}

/**
 * Local autosave (debounced) + optional periodic server save.
 * - Writes the draft to localStorage ~1.5s after the last change.
 * - Calls `onServerSave` every `serverInterval` ms while `dirty` is true.
 * - Detects a newer local copy on mount for draft recovery.
 */
export function useAutosave({
  storageKey,
  draft,
  dirty,
  serverUpdatedAt,
  onServerSave,
  serverInterval = 10000,
  localDelay = 1500,
}: {
  storageKey: string;
  draft: EditorDraft;
  dirty: boolean;
  /** ISO date of the server copy; a local draft newer than this is offered for recovery. */
  serverUpdatedAt?: string | null;
  onServerSave?: () => Promise<boolean>;
  serverInterval?: number;
  localDelay?: number;
}) {
  const [state, setState] = useState<SaveState>("idle");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [recovery, setRecovery] = useState<StoredDraft | null>(null);
  const firstRun = useRef(true);
  const savingRef = useRef(false);
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;

  // Recovery check on mount
  useEffect(() => {
    const local = readLocal(storageKey);
    if (!local) return;
    const hasContent = (local.draft.title || "").trim() || (local.draft.content || "").replace(/<[^>]+>/g, "").trim();
    if (!hasContent) {
      clearLocalDraft(storageKey);
      return;
    }
    if (serverUpdatedAt) {
      if (new Date(local.savedAt).getTime() <= new Date(serverUpdatedAt).getTime() + 1000) {
        clearLocalDraft(storageKey);
        return;
      }
    }
    setRecovery(local);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  // Debounced local save
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (!dirty) return;
    setState((s) => (s === "saving" ? s : "dirty"));
    const t = setTimeout(() => {
      try {
        const payload: StoredDraft = { savedAt: new Date().toISOString(), draft };
        localStorage.setItem(storageKey, JSON.stringify(payload));
        setState((s) => (s === "saving" ? s : "saved-local"));
      } catch {}
    }, localDelay);
    return () => clearTimeout(t);
  }, [draft, dirty, storageKey, localDelay]);

  // Periodic server save
  useEffect(() => {
    if (!onServerSave) return;
    const id = setInterval(async () => {
      if (!dirtyRef.current || savingRef.current) return;
      savingRef.current = true;
      setState("saving");
      try {
        const ok = await onServerSave();
        if (ok) {
          setLastSavedAt(new Date());
          setState("saved");
          clearLocalDraft(storageKey);
        } else {
          setState("error");
        }
      } catch {
        setState("error");
      } finally {
        savingRef.current = false;
      }
    }, serverInterval);
    return () => clearInterval(id);
  }, [onServerSave, serverInterval, storageKey]);

  const markSaved = useCallback(() => {
    setLastSavedAt(new Date());
    setState("saved");
    clearLocalDraft(storageKey);
  }, [storageKey]);

  const markSaving = useCallback(() => setState("saving"), []);
  const markError = useCallback(() => setState("error"), []);

  const discardRecovery = useCallback(() => {
    clearLocalDraft(storageKey);
    setRecovery(null);
  }, [storageKey]);

  const consumeRecovery = useCallback(() => {
    const r = recovery;
    setRecovery(null);
    return r?.draft ?? null;
  }, [recovery]);

  return { state, lastSavedAt, recovery, discardRecovery, consumeRecovery, markSaved, markSaving, markError };
}

export default useAutosave;
