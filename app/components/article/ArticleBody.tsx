import { ArticleEnhancer } from "./ArticleEnhancer";

/**
 * Renders already-sanitized article HTML with editorial typography and
 * mounts the client enhancer (code copy buttons, image lightbox).
 */
export function ArticleBody({ html, id = "article-body" }: { html: string; id?: string }) {
  return (
    <>
      <div id={id} className="prose prose-article" dangerouslySetInnerHTML={{ __html: html }} />
      <ArticleEnhancer targetId={id} />
    </>
  );
}

export default ArticleBody;
