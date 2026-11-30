"use client";
import { useEffect, useState } from "react";
import type { Editor } from "@tiptap/core";
import { BubbleMenu } from "@tiptap/react/menus";
import { useEditorState } from "@tiptap/react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  Code,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Link as LinkIcon,
  Quote,
  Strikethrough,
  Underline,
  Unlink,
  X,
} from "lucide-react";
import { cn } from "@/libs/utils";

function ToolButton({
  active,
  label,
  onClick,
  children,
}: {
  active?: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={label}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-raised hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        active && "bg-accent-soft text-accent"
      )}
    >
      {children}
    </button>
  );
}

const Divider = () => <span className="mx-0.5 h-5 w-px bg-edge" aria-hidden />;

export function BubbleToolbar({ editor }: { editor: Editor }) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [href, setHref] = useState("");

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      code: e.isActive("code"),
      highlight: e.isActive("highlight"),
      link: e.isActive("link"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      quote: e.isActive("blockquote"),
      align: (e.getAttributes("paragraph").align || e.getAttributes("heading").align || "left") as string,
      linkHref: (e.getAttributes("link").href as string) || "",
    }),
  });

  useEffect(() => {
    if (!linkOpen) return;
    setHref(state?.linkHref ?? "");
  }, [linkOpen, state?.linkHref]);

  const applyLink = () => {
    const url = href.trim();
    if (!url) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      const normalized = /^(https?:\/\/|mailto:|\/)/i.test(url) ? url : `https://${url}`;
      editor.chain().focus().extendMarkRange("link").setLink({ href: normalized }).run();
    }
    setLinkOpen(false);
  };

  return (
    <BubbleMenu
      editor={editor}
      options={{ placement: "top", offset: 8 }}
      shouldShow={({ editor: e, from, to }) => {
        if (from === to) return false;
        if (e.isActive("codeBlock") || e.isActive("figure") || e.isActive("embed") || e.isActive("youtube")) return false;
        return true;
      }}
      className="z-50"
    >
      <div className="flex items-center gap-0.5 rounded-lg border border-edge bg-surface p-1 shadow-lg animate-scale-in">
        {linkOpen ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              applyLink();
            }}
            className="flex items-center gap-1"
          >
            <input
              autoFocus
              value={href}
              onChange={(e) => setHref(e.target.value)}
              placeholder="Paste or type a link"
              aria-label="Link URL"
              className="h-8 w-56 rounded-md border border-edge bg-raised px-2 text-sm text-fg focus:border-accent focus:outline-none"
              onKeyDown={(e) => {
                if (e.key === "Escape") setLinkOpen(false);
              }}
            />
            <ToolButton label="Apply link" onClick={applyLink}>
              <Check className="h-4 w-4" />
            </ToolButton>
            {state?.link && (
              <ToolButton
                label="Remove link"
                onClick={() => {
                  editor.chain().focus().extendMarkRange("link").unsetLink().run();
                  setLinkOpen(false);
                }}
              >
                <Unlink className="h-4 w-4" />
              </ToolButton>
            )}
            <ToolButton label="Cancel" onClick={() => setLinkOpen(false)}>
              <X className="h-4 w-4" />
            </ToolButton>
          </form>
        ) : (
          <>
            <ToolButton label="Bold (Ctrl+B)" active={state?.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
              <Bold className="h-4 w-4" />
            </ToolButton>
            <ToolButton label="Italic (Ctrl+I)" active={state?.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
              <Italic className="h-4 w-4" />
            </ToolButton>
            <ToolButton label="Underline (Ctrl+U)" active={state?.underline} onClick={() => editor.chain().focus().toggleUnderline().run()}>
              <Underline className="h-4 w-4" />
            </ToolButton>
            <ToolButton label="Strikethrough" active={state?.strike} onClick={() => editor.chain().focus().toggleStrike().run()}>
              <Strikethrough className="h-4 w-4" />
            </ToolButton>
            <ToolButton label="Inline code" active={state?.code} onClick={() => editor.chain().focus().toggleCode().run()}>
              <Code className="h-4 w-4" />
            </ToolButton>
            <ToolButton label="Highlight" active={state?.highlight} onClick={() => editor.chain().focus().toggleHighlight().run()}>
              <Highlighter className="h-4 w-4" />
            </ToolButton>
            <ToolButton label="Link (Ctrl+K)" active={state?.link} onClick={() => setLinkOpen(true)}>
              <LinkIcon className="h-4 w-4" />
            </ToolButton>
            <Divider />
            <ToolButton label="Heading 2" active={state?.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
              <Heading2 className="h-4 w-4" />
            </ToolButton>
            <ToolButton label="Heading 3" active={state?.h3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
              <Heading3 className="h-4 w-4" />
            </ToolButton>
            <ToolButton label="Quote" active={state?.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
              <Quote className="h-4 w-4" />
            </ToolButton>
            <Divider />
            <ToolButton label="Align left" active={state?.align === "left"} onClick={() => editor.chain().focus().setAlign("left").run()}>
              <AlignLeft className="h-4 w-4" />
            </ToolButton>
            <ToolButton label="Align center" active={state?.align === "center"} onClick={() => editor.chain().focus().setAlign("center").run()}>
              <AlignCenter className="h-4 w-4" />
            </ToolButton>
            <ToolButton label="Align right" active={state?.align === "right"} onClick={() => editor.chain().focus().setAlign("right").run()}>
              <AlignRight className="h-4 w-4" />
            </ToolButton>
          </>
        )}
      </div>
    </BubbleMenu>
  );
}

export default BubbleToolbar;
