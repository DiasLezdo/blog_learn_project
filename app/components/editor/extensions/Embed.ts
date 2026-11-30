import { mergeAttributes, Node } from "@tiptap/core";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    embed: {
      setEmbed: (attrs: { src: string }) => ReturnType;
    };
  }
}

/** Allow-listed iframe embed (CodePen, CodeSandbox, StackBlitz, Vimeo). */
export const Embed = Node.create({
  name: "embed",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      src: { default: null },
    };
  },

  parseHTML() {
    return [{ tag: "iframe[data-type='embed']" }, { tag: "div.embed-node iframe" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      { class: "embed-node" },
      [
        "iframe",
        mergeAttributes(HTMLAttributes, {
          "data-type": "embed",
          allowfullscreen: "true",
          loading: "lazy",
          frameborder: "0",
        }),
      ],
    ];
  },

  addCommands() {
    return {
      setEmbed:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs }),
    };
  },
});

export default Embed;
