"use client";
import "./editor.css";
import { useEffect, useRef } from "react";
import { EditorContent, ReactNodeViewRenderer, useEditor, type Editor as TiptapEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Image from "@tiptap/extension-image";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import { TableKit } from "@tiptap/extension-table";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import Youtube from "@tiptap/extension-youtube";
import Highlight from "@tiptap/extension-highlight";
import CharacterCount from "@tiptap/extension-character-count";
import { common, createLowlight } from "lowlight";
import { TextSelection } from "@tiptap/pm/state";
import { Align } from "./extensions/Align";
import { Callout } from "./extensions/Callout";
import { Figure } from "./extensions/Figure";
import { Embed } from "./extensions/Embed";
import { SlashCommand, type SlashRequestKind } from "./extensions/SlashCommand";
import { CodeBlockView } from "./views/CodeBlockView";
import { BubbleToolbar } from "./BubbleToolbar";
import { useToast } from "../ui/Toast";
import { isImageFile, uploadImage } from "./upload";

const lowlight = createLowlight(common);

export interface EditorApi {
  editor: TiptapEditor;
  /** Upload image files and insert them as figures at the current selection. */
  insertFiles: (files: FileList | File[]) => void;
}

export function Editor({
  initialContent,
  onUpdate,
  onReady,
  onRequest,
  placeholder = "Tell your story… Type “/” for blocks, or paste an image.",
}: {
  initialContent: string;
  onUpdate: (html: string, editor: TiptapEditor) => void;
  onReady?: (api: EditorApi) => void;
  onRequest: (kind: SlashRequestKind) => void;
  placeholder?: string;
}) {
  const toast = useToast();
  const requestRef = useRef(onRequest);
  requestRef.current = onRequest;
  const updateRef = useRef(onUpdate);
  updateRef.current = onUpdate;

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [2, 3, 4] },
        link: {
          openOnClick: false,
          autolink: true,
          linkOnPaste: true,
          HTMLAttributes: { rel: "noopener noreferrer nofollow" },
        },
        dropcursor: { width: 2 },
      }),
      Placeholder.configure({
        placeholder: ({ node }) => {
          if (node.type.name === "heading") return "Heading";
          if (node.type.name === "figure") return "";
          return placeholder;
        },
      }),
      Image.configure({ inline: false, allowBase64: false }),
      TaskList,
      TaskItem.configure({ nested: true }),
      TableKit.configure({ table: { resizable: true } }),
      CodeBlockLowlight.extend({
        addNodeView() {
          return ReactNodeViewRenderer(CodeBlockView);
        },
      }).configure({ lowlight, defaultLanguage: null }),
      Youtube.configure({ nocookie: true, modestBranding: true, width: 640, height: 360 }),
      Highlight,
      CharacterCount,
      Align,
      Callout,
      Figure,
      Embed,
      SlashCommand.configure({ onRequest: (kind) => requestRef.current(kind) }),
    ],
    content: initialContent,
    editorProps: {
      attributes: {
        class: "prose prose-article focus:outline-none",
        "aria-label": "Story body",
        spellcheck: "true",
      },
      handlePaste: (view, event) => {
        const files = Array.from(event.clipboardData?.files ?? []).filter(isImageFile);
        if (files.length === 0) return false;
        event.preventDefault();
        insertFiles(files);
        return true;
      },
      handleDrop: (view, event, _slice, moved) => {
        if (moved) return false;
        const files = Array.from(event.dataTransfer?.files ?? []).filter(isImageFile);
        if (files.length === 0) return false;
        event.preventDefault();
        const pos = view.posAtCoords({ left: event.clientX, top: event.clientY });
        if (pos) view.dispatch(view.state.tr.setSelection(TextSelection.near(view.state.doc.resolve(pos.pos))));
        insertFiles(files);
        return true;
      },
    },
    onUpdate: ({ editor: e }) => updateRef.current(e.getHTML(), e),
  });

  const editorRef = useRef<TiptapEditor | null>(null);
  editorRef.current = editor;

  function insertFiles(files: FileList | File[]) {
    const e = editorRef.current;
    if (!e) return;
    Array.from(files)
      .filter(isImageFile)
      .forEach((file) => {
        const blobUrl = URL.createObjectURL(file);
        e.chain().focus().setFigure({ src: blobUrl, alt: "", uploading: true }).run();
        uploadImage(file)
          .then(({ url }) => {
            e.commands.updateFigureBySrc(blobUrl, { src: url, uploading: false });
            URL.revokeObjectURL(blobUrl);
          })
          .catch((err) => {
            e.commands.removeFigureBySrc(blobUrl);
            URL.revokeObjectURL(blobUrl);
            toast.error("Image upload failed", err instanceof Error ? err.message : undefined);
          });
      });
  }

  useEffect(() => {
    if (editor && onReady) onReady({ editor, insertFiles });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  return (
    <div className="belogoo-editor">
      {editor && <BubbleToolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  );
}

export default Editor;
