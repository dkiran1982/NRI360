"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { BlogPost } from "@/lib/blog";
import { responseError } from "@/lib/blog";

export function BlogIndex() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/blog/posts", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response));
        setPosts(await response.json());
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load articles."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="py-14">
      <div className="wrap">
        {loading && <p className="text-muted">Loading articles…</p>}
        {error && <p role="alert" className="card text-muted">{error}</p>}
        {!loading && !error && posts.length === 0 && (
          <p className="card text-muted">There are no published articles yet. Please check back soon.</p>
        )}
        <div className="grid gap-5 md:grid-cols-2">
          {posts.map((post) => (
            <article key={post.id} className="card flex flex-col gap-3">
              <p className="eyebrow">{new Date(post.created_at).toLocaleDateString()}</p>
              <h2 className="text-2xl font-semibold">
                <Link href={`/blog/${post.slug}`} className="hover:text-saffron-ink">{post.title}</Link>
              </h2>
              <p className="text-sm leading-6 text-muted">{post.excerpt}</p>
              <p className="mt-auto pt-2 text-sm text-muted">By {post.author}</p>
              <Link href={`/blog/${post.slug}`} className="text-sm font-semibold text-saffron-ink hover:underline">
                Read article →
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
