import { Extension } from "@tiptap/core";

export type TextAlignValue = "left" | "center" | "right";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    align: {
      setAlign: (align: TextAlignValue) => ReturnType;
    };
  }
}

/**
 * Text alignment stored as `data-align` (the sanitizer strips inline styles,
 * so the stock TextAlign extension would lose alignment on the reading page).
 */
export const Align = Extension.create({
  name: "align",

  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading"],
        attributes: {
          align: {
            default: null,
            parseHTML: (el) => (el as HTMLElement).getAttribute("data-align"),
            renderHTML: (attrs) => (attrs.align && attrs.align !== "left" ? { "data-align": attrs.align } : {}),
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setAlign:
        (align) =>
        ({ commands }) =>
          ["paragraph", "heading"].some((t) => commands.updateAttributes(t, { align: align === "left" ? null : align })),
    };
  },

  addKeyboardShortcuts() {
    return {
      "Mod-Shift-l": () => this.editor.commands.setAlign("left"),
      "Mod-Shift-e": () => this.editor.commands.setAlign("center"),
      "Mod-Shift-r": () => this.editor.commands.setAlign("right"),
    };
  },
});

export default Align;
