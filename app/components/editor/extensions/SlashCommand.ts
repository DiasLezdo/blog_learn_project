import { Editor, Extension, Range } from "@tiptap/core";
import { ReactRenderer } from "@tiptap/react";
import Suggestion, { SuggestionOptions, SuggestionProps } from "@tiptap/suggestion";
import { SlashMenu, SlashMenuRef } from "../SlashMenu";

export type SlashRequestKind = "image-upload" | "image-url" | "embed" | "youtube";

export interface SlashItem {
  title: string;
  description: string;
  icon: string; // lucide icon key rendered by SlashMenu
  keywords: string[];
  group: "Basic" | "Lists" | "Media" | "Blocks";
  command: (ctx: { editor: Editor; range: Range; request: (kind: SlashRequestKind) => void }) => void;
}

export const SLASH_ITEMS: SlashItem[] = [
  {
    title: "Text",
    description: "Plain paragraph",
    icon: "text",
    keywords: ["paragraph", "p"],
    group: "Basic",
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setParagraph().run(),
  },
  {
    title: "Heading 2",
    description: "Section heading",
    icon: "h2",
    keywords: ["h2", "title", "section"],
    group: "Basic",
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHeading({ level: 2 }).run(),
  },
  {
    title: "Heading 3",
    description: "Sub-section heading",
    icon: "h3",
    keywords: ["h3", "subtitle"],
    group: "Basic",
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHeading({ level: 3 }).run(),
  },
  {
    title: "Heading 4",
    description: "Small heading",
    icon: "h4",
    keywords: ["h4"],
    group: "Basic",
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHeading({ level: 4 }).run(),
  },
  {
    title: "Bullet list",
    description: "Unordered list",
    icon: "list",
    keywords: ["ul", "bullets", "unordered"],
    group: "Lists",
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleBulletList().run(),
  },
  {
    title: "Numbered list",
    description: "Ordered list",
    icon: "list-ordered",
    keywords: ["ol", "numbers", "ordered"],
    group: "Lists",
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleOrderedList().run(),
  },
  {
    title: "Task list",
    description: "Checklist with checkboxes",
    icon: "check-square",
    keywords: ["todo", "checkbox", "task"],
    group: "Lists",
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleTaskList().run(),
  },
  {
    title: "Quote",
    description: "Pull quote or citation",
    icon: "quote",
    keywords: ["blockquote", "citation"],
    group: "Blocks",
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleBlockquote().run(),
  },
  {
    title: "Code block",
    description: "Code with syntax highlighting",
    icon: "code",
    keywords: ["pre", "snippet", "syntax"],
    group: "Blocks",
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleCodeBlock().run(),
  },
  {
    title: "Callout",
    description: "Highlighted note box",
    icon: "info",
    keywords: ["note", "tip", "warning", "alert", "admonition"],
    group: "Blocks",
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setCallout({ type: "info" }).run(),
  },
  {
    title: "Divider",
    description: "Horizontal rule",
    icon: "minus",
    keywords: ["hr", "rule", "separator", "line"],
    group: "Blocks",
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHorizontalRule().run(),
  },
  {
    title: "Table",
    description: "3 × 3 table with header row",
    icon: "table",
    keywords: ["grid", "rows", "columns"],
    group: "Blocks",
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
  },
  {
    title: "Image",
    description: "Upload from your device",
    icon: "image",
    keywords: ["photo", "picture", "upload", "img"],
    group: "Media",
    command: ({ editor, range, request }) => {
      editor.chain().focus().deleteRange(range).run();
      request("image-upload");
    },
  },
  {
    title: "Image from URL",
    description: "Embed a hosted image",
    icon: "link",
    keywords: ["photo", "url", "img"],
    group: "Media",
    command: ({ editor, range, request }) => {
      editor.chain().focus().deleteRange(range).run();
      request("image-url");
    },
  },
  {
    title: "YouTube",
    description: "Embed a YouTube video",
    icon: "youtube",
    keywords: ["video", "yt"],
    group: "Media",
    command: ({ editor, range, request }) => {
      editor.chain().focus().deleteRange(range).run();
      request("youtube");
    },
  },
  {
    title: "Embed",
    description: "CodePen, CodeSandbox, StackBlitz, Vimeo",
    icon: "code-2",
    keywords: ["iframe", "codepen", "codesandbox", "stackblitz", "vimeo"],
    group: "Media",
    command: ({ editor, range, request }) => {
      editor.chain().focus().deleteRange(range).run();
      request("embed");
    },
  },
];

export interface SlashCommandOptions {
  suggestion: Partial<SuggestionOptions<SlashItem>>;
  onRequest: (kind: SlashRequestKind) => void;
}

export const SlashCommand = Extension.create<SlashCommandOptions>({
  name: "slashCommand",

  addOptions() {
    return {
      suggestion: {
        char: "/",
        startOfLine: false,
      },
      onRequest: () => {},
    };
  },

  addProseMirrorPlugins() {
    const onRequest = (kind: SlashRequestKind) => this.options.onRequest(kind);
    return [
      Suggestion<SlashItem>({
        editor: this.editor,
        allowSpaces: false,
        ...this.options.suggestion,
        items: ({ query }) => {
          const q = query.toLowerCase().trim();
          if (!q) return SLASH_ITEMS;
          return SLASH_ITEMS.filter(
            (i) => i.title.toLowerCase().includes(q) || i.keywords.some((k) => k.includes(q))
          );
        },
        command: ({ editor, range, props }) => {
          props.command({ editor, range, request: onRequest });
        },
        render: () => {
          let component: ReactRenderer<SlashMenuRef> | null = null;
          let container: HTMLDivElement | null = null;

          const position = (props: SuggestionProps<SlashItem>) => {
            if (!container) return;
            const rect = props.clientRect?.();
            if (!rect) return;
            const menuHeight = Math.min(360, container.offsetHeight || 360);
            const spaceBelow = window.innerHeight - rect.bottom;
            const top = spaceBelow < menuHeight + 16 ? Math.max(8, rect.top - menuHeight - 8) : rect.bottom + 8;
            const left = Math.min(rect.left, window.innerWidth - 300);
            container.style.top = `${top}px`;
            container.style.left = `${Math.max(8, left)}px`;
          };

          return {
            onStart: (props) => {
              component = new ReactRenderer(SlashMenu, { props, editor: props.editor });
              container = document.createElement("div");
              container.style.position = "fixed";
              container.style.zIndex = "60";
              container.appendChild(component.element);
              document.body.appendChild(container);
              position(props);
            },
            onUpdate: (props) => {
              component?.updateProps(props);
              position(props);
            },
            onKeyDown: (props) => {
              if (props.event.key === "Escape") {
                container?.remove();
                component?.destroy();
                component = null;
                return true;
              }
              return component?.ref?.onKeyDown(props) ?? false;
            },
            onExit: () => {
              container?.remove();
              component?.destroy();
              component = null;
              container = null;
            },
          };
        },
      }),
    ];
  },
});

export default SlashCommand;
