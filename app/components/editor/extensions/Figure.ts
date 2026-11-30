import { mergeAttributes, Node } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { FigureView } from "../views/FigureView";

export type FigureAlign = "left" | "center" | "right";

export interface FigureAttrs {
  src: string;
  alt?: string;
  align?: FigureAlign;
  width?: number | null; // percentage 25–100
  uploading?: boolean;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    figure: {
      setFigure: (attrs: FigureAttrs & { caption?: string }) => ReturnType;
      updateFigureBySrc: (src: string, attrs: Partial<FigureAttrs>) => ReturnType;
      removeFigureBySrc: (src: string) => ReturnType;
    };
  }
}

/**
 * Image with caption: <figure><img …/><figcaption>…</figcaption></figure>
 * Alignment and width are emitted as data attributes so the sanitizer keeps them.
 */
export const Figure = Node.create({
  name: "figure",
  group: "block",
  content: "inline*",
  draggable: true,
  isolating: true,
  priority: 1000,

  addAttributes() {
    return {
      src: { default: null },
      alt: { default: "" },
      align: {
        default: "center",
        parseHTML: (el) => (el as HTMLElement).querySelector("img")?.getAttribute("data-align") || "center",
      },
      width: {
        default: null,
        parseHTML: (el) => {
          const w = (el as HTMLElement).querySelector("img")?.getAttribute("data-width");
          return w ? parseInt(w, 10) : null;
        },
      },
      uploading: { default: false, rendered: false },
    };
  },

  parseHTML() {
    return [
      {
        tag: "figure",
        contentElement: "figcaption",
        getAttrs: (el) => {
          const img = (el as HTMLElement).querySelector("img");
          if (!img) return false;
          return { src: img.getAttribute("src"), alt: img.getAttribute("alt") || "" };
        },
      },
    ];
  },

  renderHTML({ node }) {
    const { src, alt, align, width } = node.attrs;
    const imgAttrs: Record<string, string> = { src, alt: alt || "" };
    if (align && align !== "center") imgAttrs["data-align"] = align;
    if (width && width < 100) {
      imgAttrs["data-width"] = String(width);
      imgAttrs.width = String(width) + "%";
    }
    return [
      "figure",
      mergeAttributes(align && align !== "center" ? { "data-align": align } : {}),
      ["img", imgAttrs],
      ["figcaption", {}, 0],
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(FigureView);
  },

  addCommands() {
    return {
      setFigure:
        ({ caption, ...attrs }) =>
        ({ chain }) =>
          chain()
            .insertContent({
              type: this.name,
              attrs,
              content: caption ? [{ type: "text", text: caption }] : [],
            })
            .run(),
      updateFigureBySrc:
        (src, attrs) =>
        ({ tr, state, dispatch }) => {
          let found = false;
          state.doc.descendants((node, pos) => {
            if (node.type.name === this.name && node.attrs.src === src) {
              tr.setNodeMarkup(pos, undefined, { ...node.attrs, ...attrs });
              found = true;
              return false;
            }
            return true;
          });
          if (found && dispatch) dispatch(tr);
          return found;
        },
      removeFigureBySrc:
        (src) =>
        ({ tr, state, dispatch }) => {
          let found = false;
          state.doc.descendants((node, pos) => {
            if (node.type.name === this.name && node.attrs.src === src) {
              tr.delete(pos, pos + node.nodeSize);
              found = true;
              return false;
            }
            return true;
          });
          if (found && dispatch) dispatch(tr);
          return found;
        },
    };
  },
});

export default Figure;
