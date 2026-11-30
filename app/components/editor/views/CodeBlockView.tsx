"use client";
import { NodeViewContent, NodeViewWrapper, type NodeViewProps } from "@tiptap/react";

const LANGUAGES = [
  ["", "Auto"],
  ["javascript", "JavaScript"],
  ["typescript", "TypeScript"],
  ["jsx", "JSX"],
  ["tsx", "TSX"],
  ["html", "HTML"],
  ["xml", "XML"],
  ["css", "CSS"],
  ["scss", "SCSS"],
  ["json", "JSON"],
  ["bash", "Bash"],
  ["shell", "Shell"],
  ["python", "Python"],
  ["java", "Java"],
  ["csharp", "C#"],
  ["cpp", "C++"],
  ["c", "C"],
  ["go", "Go"],
  ["rust", "Rust"],
  ["php", "PHP"],
  ["ruby", "Ruby"],
  ["kotlin", "Kotlin"],
  ["swift", "Swift"],
  ["sql", "SQL"],
  ["yaml", "YAML"],
  ["markdown", "Markdown"],
  ["diff", "Diff"],
  ["plaintext", "Plain text"],
];

export function CodeBlockView({ node, updateAttributes, extension }: NodeViewProps) {
  const language = (node.attrs.language as string | null) ?? "";
  const available: string[] = extension.options?.lowlight?.listLanguages?.() ?? [];
  return (
    <NodeViewWrapper className="relative my-6">
      <select
        contentEditable={false}
        aria-label="Code language"
        value={language}
        onChange={(e) => updateAttributes({ language: e.target.value || null })}
        className="absolute right-2 top-2 z-10 h-7 rounded-md border border-white/10 bg-black/40 px-2 font-sans text-[11px] text-white/80 backdrop-blur focus:outline-none focus:ring-2 focus:ring-accent"
      >
        {LANGUAGES.filter(([v]) => v === "" || available.length === 0 || available.includes(v)).map(([v, label]) => (
          <option key={v} value={v} className="text-fg bg-surface">
            {label}
          </option>
        ))}
      </select>
      <pre spellCheck={false}>
        <NodeViewContent className={language ? `language-${language}` : undefined} />
      </pre>
    </NodeViewWrapper>
  );
}

export default CodeBlockView;
