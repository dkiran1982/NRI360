"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { BlogComment, BlogPost } from "@/lib/blog";
import { responseError } from "@/lib/blog";
import { MonumentWordmark } from "@/components/ui";

type PostDetail = BlogPost & { comments: BlogComment[] };

export function BlogArticle() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [name, setName] = useState("");
  const [body, setBody] = useState("");

  useEffect(() => {
    fetch(`/api/blog/posts/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response));
        setPost(await response.json());
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load this article."));
  }, [slug]);

  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const response = await fetch(`/api/blog/posts/${encodeURIComponent(slug)}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, body }),
    });
    if (!response.ok) {
      setError(await responseError(response));
      return;
    }
    setName("");
    setBody("");
    setNotice("Thanks for sharing your thoughts. Your comment will appear after review.");
  }

  if (error && !post) {
    return (
      <section className="hero-backdrop relative overflow-hidden text-white">
        <div className="wrap relative py-20 sm:py-24">
          <MonumentWordmark className="text-[15vw] sm:text-[7rem]" />
          <p role="alert" className="glass-card mt-12 max-w-2xl text-[1.05rem] leading-8 text-white">{error}</p>
          <Link href="/blog" className="mt-8 inline-flex min-h-12 items-center gap-2 font-bold text-saffron-soft underline-offset-4 hover:underline">← All articles</Link>
        </div>
      </section>
    );
  }
  if (!post) {
    return (
      <section className="hero-backdrop relative overflow-hidden text-white" role="status">
        <div className="wrap relative py-20 sm:py-24">
          <MonumentWordmark className="text-[15vw] sm:text-[7rem]" />
          <p className="mt-10 font-display text-3xl font-medium text-white">Loading article…</p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="hero-backdrop relative overflow-hidden text-white">
        <div className="wrap-wide relative pb-20 pt-14 sm:pb-24 sm:pt-16">
          <MonumentWordmark />
          <div className="mt-12 max-w-4xl sm:mt-16">
            <Link href="/blog" className="rise inline-flex min-h-11 items-center gap-2 text-sm font-bold text-saffron-soft underline-offset-4 hover:underline" style={{ animationDelay: "120ms" }}>
              ← All articles
            </Link>
            <p className="eyebrow-light rise mt-8" style={{ animationDelay: "200ms" }}>
              {new Date(post.created_at).toLocaleDateString()} · By {post.author}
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
            <div className="prose-nri">
              {post.body.split(/\n{2,}/).map((paragraph, index) => (
                <p key={index} className="whitespace-pre-wrap">{paragraph}</p>
              ))}
            </div>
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
                        {new Date(comment.created_at).toLocaleDateString()}
                      </time>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap leading-8 text-muted">{comment.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <form className="glow-edge mt-10 grid gap-6 rounded-[2.5rem] border border-line bg-panel p-7 shadow-lift sm:p-10" onSubmit={submitComment}>
            <div>
              <p className="eyebrow">Join in</p>
              <h2 className="mt-3 font-display text-3xl font-medium text-navy-deep">Leave a comment</h2>
              <p className="mt-2 leading-7 text-muted">Comments are reviewed before they appear publicly. Please keep personal information private.</p>
            </div>
            {notice && <p role="status" className="rounded-2xl border border-green-700/25 bg-green-50 px-5 py-4 text-sm font-semibold text-green-800">{notice}</p>}
            {error && <p role="alert" className="rounded-2xl border border-red-700/25 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700">{error}</p>}
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Your name
              <input required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} className="premium-input" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Comment
              <textarea required minLength={3} maxLength={2000} rows={5} value={body} onChange={(event) => setBody(event.target.value)} className="premium-input" />
            </label>
            <div>
              <button className="inline-flex min-h-[3.4rem] items-center justify-center rounded-full bg-gradient-to-b from-saffron-soft to-saffron px-8 py-3.5 text-sm font-bold text-abyss shadow-[0_20px_44px_-16px_rgb(224_122_42/75%)] transition duration-300 hover:-translate-y-0.5 hover:brightness-[1.04]">Submit comment</button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
