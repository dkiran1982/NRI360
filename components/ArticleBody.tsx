import Link from "next/link";
import { parseArticleBody, type Inline } from "@/lib/article-body";

function Inlines({ items }: { items: Inline[] }) {
  return (
    <>
      {items.map((item, i) => {
        if (item.kind === "bold") return <strong key={i}>{item.text}</strong>;
        if (item.kind === "link") {
          return item.href.startsWith("/") ? (
            <Link key={i} href={item.href}>{item.text}</Link>
          ) : (
            <a key={i} href={item.href} target={item.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer">{item.text}</a>
          );
        }
        return <span key={i}>{item.text}</span>;
      })}
    </>
  );
}

// Renders an article's text with headings, lists, checklists, bold text and links.
export function ArticleBody({ body }: { body: string }) {
  return (
    <div className="prose-nri">
      {parseArticleBody(body).map((block, index) => {
        if (block.kind === "heading") {
          return block.level === 2 ? (
            <h2 key={index}><Inlines items={block.inlines} /></h2>
          ) : (
            <h3 key={index}><Inlines items={block.inlines} /></h3>
          );
        }
        if (block.kind === "list") {
          const Tag = block.ordered ? "ol" : "ul";
          const isChecklist = block.items.some((item) => item.checked !== undefined);
          return (
            <Tag key={index} className={isChecklist ? "article-checklist" : undefined}>
              {block.items.map((item, i) => (
                <li key={i}>
                  {item.checked !== undefined && (
                    <span aria-hidden="true" className="article-check">{item.checked ? "\u2611" : "\u2610"}</span>
                  )}
                  <Inlines items={item.inlines} />
                </li>
              ))}
            </Tag>
          );
        }
        return <p key={index}><Inlines items={block.inlines} /></p>;
      })}
    </div>
  );
}
