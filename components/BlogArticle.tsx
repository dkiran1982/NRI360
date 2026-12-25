import Link from "next/link";
import type { BlogComment, BlogPost } from "@/lib/blog";
import { formatDate } from "@/lib/blog";
import { blogCategoryName } from "@/lib/catalog";
import { ArticleBody } from "@/components/ArticleBody";
import { CommentForm } from "@/components/CommentForm";
import { MonumentWordmark } from "@/components/ui";

export function BlogArticle({ post }: { post: BlogPost & { comments: BlogComment[] } }) {
  const category = blogCategoryName(post.category);
  return (
    <>
      <section className="hero-backdrop relative overflow-hidden text-white">
        <div className="wrap-wide relative pb-20 pt-14 sm:pb-24 sm:pt-16">
          <MonumentWordmark />
          <div className="mt-12 max-w-4xl sm:mt-16">
            <Link href="/blog" className="rise inline-flex min-h-11 items-center gap-2 text-sm font-bold text-saffron-soft underline-offset-4 hover:underline" style={{ animationDelay: "120ms" }}>
              ← All articles
            </Link>
            {category && (
              <Link href={`/blog/category/${post.category}`} className="rise mt-8 inline-flex min-h-11 items-center rounded-full border border-white/30 px-4 text-sm font-bold text-white underline-offset-4 hover:border-white/60 hover:underline" style={{ animationDelay: "160ms" }}>
                {category}
              </Link>
            )}
            <p className="eyebrow-light rise mt-8" style={{ animationDelay: "200ms" }}>
              {formatDate(post.created_at)} · By {post.author}
            </p>
            <h1 className="rise mt-6 text-[3rem] leading-[1.0] sm:text-6xl lg:text-[4.6rem]" style={{ animationDelay: "290ms" }}>{post.title}</h1>
            {post.excerpt && (
              <p className="rise mt-8 max-w-3xl text-lg leading-8 text-mist sm:text-[1.35rem] sm:leading-9" style={{ animationDelay: "390ms" }}>{post.excerpt}</p>
            )}
          </div>
        </div>
        <div aria-hidden="true" className="relative h-px bg-gradient-to-r from-transparent via-saffron/70 to-transparent" />
      </section>

      <div className="light-backdrop py-20 sm:py-28">
        <div className="wrap max-w-4xl">
          <article className="rounded-[2.5rem] border border-line bg-panel p-7 shadow-card sm:p-12">
            <ArticleBody body={post.body} />
            {post.tags.length > 0 && (
              <ul aria-label="Tags" className="mt-10 flex flex-wrap gap-2 border-t border-line pt-6">
                {post.tags.map((tag) => (
                  <li key={tag} className="rounded-full bg-ivory px-3.5 py-1.5 text-sm font-semibold text-navy-deep">{tag}</li>
                ))}
              </ul>
            )}
          </article>

          <section className="mt-16">
            <p className="eyebrow flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-saffron to-transparent" />
              Conversation
            </p>
            <h2 className="mt-5 text-4xl text-navy-deep sm:text-5xl">Comments ({post.comments.length})</h2>
            {post.comments.length === 0 ? (
              <p className="bento-card mt-8 text-muted">No comments yet. Be the first to join the conversation.</p>
            ) : (
              <ul className="mt-8 grid gap-5">
                {post.comments.map((comment) => (
                  <li key={comment.id} className="bento-card">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-display text-xl font-medium text-navy-deep">{comment.name}</p>
                      <time className="text-xs font-semibold uppercase tracking-[0.14em] text-muted" dateTime={comment.created_at}>
                        {formatDate(comment.created_at)}
                      </time>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap leading-8 text-muted">{comment.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <CommentForm slug={post.slug} />
        </div>
      </div>
    </>
  );
}
