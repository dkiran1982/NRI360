import Link from "next/link";
import type { BlogPost } from "@/lib/blog";
import { formatDate } from "@/lib/blog";
import { blogCategories, blogCategoryName } from "@/lib/catalog";

const chip = (active: boolean) =>
  `inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-bold transition-colors ${
    active ? "border-navy-deep bg-navy-deep text-white" : "border-line bg-white text-navy-deep hover:border-navy-deep"
  }`;

export function BlogIndex({ posts, category = "" }: { posts: BlogPost[]; category?: string }) {
  return (
    <section className="light-backdrop py-24 sm:py-32">
      <div className="wrap">
        {posts.length === 0 && (
          <div className="dark-band mx-auto max-w-3xl rounded-[2.5rem] px-7 py-16 text-center shadow-panel sm:px-12">
            <p aria-hidden="true" className="monument text-[15vw] sm:text-[5rem]">NRI360</p>
            <p className="mt-8 font-display text-3xl font-medium text-white sm:text-4xl">The first articles are on their way.</p>
            <p className="mx-auto mt-4 max-w-xl leading-8 text-mist">
              {category ? "There are no published articles in this category yet. Please check back soon." : "There are no published articles yet. Please check back soon for ideas and updates for life across the US and India."}
            </p>
          </div>
        )}
        <nav aria-label="Article categories" className="mb-10 flex flex-wrap gap-2.5">
          <Link href="/blog" aria-current={category ? undefined : "page"} className={chip(!category)}>All</Link>
          {blogCategories.map((c) => (
            <Link key={c.slug} href={`/blog/category/${c.slug}`} aria-current={category === c.slug ? "page" : undefined} className={chip(category === c.slug)}>{c.name}</Link>
          ))}
        </nav>
        <div className="grid gap-5 md:grid-cols-2">
          {posts.map((post, i) => (
            <article
              key={post.id}
              className={`group relative flex flex-col gap-4 overflow-hidden ${i === 0 ? "glass-card glow-edge md:col-span-2 md:p-12" : "bento-card"}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className={i === 0 ? "eyebrow-light" : "eyebrow"}>
                  {i === 0 ? "Latest · " : ""}{post.category ? `${blogCategoryName(post.category)} · ` : ""}{formatDate(post.created_at)}
                </p>
                <span aria-hidden="true" className={i === 0 ? "number-display-light text-lg" : "number-display text-lg"}>
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h2 className={`font-display font-medium leading-[1.08] ${i === 0 ? "max-w-3xl text-4xl text-white sm:text-6xl" : "text-3xl text-navy-deep"}`}>
                <Link href={`/blog/${post.slug}`} className={i === 0 ? "transition-colors hover:text-saffron-soft" : "transition-colors hover:text-saffron-ink"}>{post.title}</Link>
              </h2>
              <p className={`leading-8 ${i === 0 ? "max-w-2xl text-[1.05rem] text-mist" : "text-[0.98rem] text-muted"}`}>{post.excerpt}</p>
              <div className={`mt-auto flex flex-wrap items-center justify-between gap-3 pt-4 ${i === 0 ? "border-t border-white/[0.1]" : "border-t border-line"}`}>
                <p className={`text-sm ${i === 0 ? "text-mist" : "text-muted"}`}>By {post.author}</p>
                <Link
                  href={`/blog/${post.slug}`}
                  className={`inline-flex min-h-11 items-center gap-2 text-sm font-bold ${i === 0 ? "text-saffron-soft" : "text-saffron-ink"}`}
                  aria-label={`Read article: ${post.title}`}
                >
                  Read article
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
