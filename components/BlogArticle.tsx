"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { BlogComment, BlogPost } from "@/lib/blog";
import { responseError } from "@/lib/blog";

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
    return <section className="wrap py-14"><p role="alert" className="card">{error}</p></section>;
  }
  if (!post) return <section className="wrap py-14 text-muted">Loading article…</section>;

  return (
    <div className="wrap max-w-4xl py-12">
      <Link href="/blog" className="text-sm font-semibold text-saffron-ink hover:underline">← All articles</Link>
      <article className="py-8">
        <p className="eyebrow">{new Date(post.created_at).toLocaleDateString()} · By {post.author}</p>
        <h1 className="mt-3 text-4xl font-bold leading-tight md:text-5xl">{post.title}</h1>
        {post.excerpt && <p className="mt-5 text-lg text-muted">{post.excerpt}</p>}
        <div className="prose-nri mt-8 space-y-4 leading-7 text-ink">
          {post.body.split(/\n{2,}/).map((paragraph, index) => (
            <p key={index} className="whitespace-pre-wrap">{paragraph}</p>
          ))}
        </div>
      </article>

      <section className="border-t border-line pt-8">
        <h2 className="text-2xl font-semibold">Comments ({post.comments.length})</h2>
        {post.comments.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No comments yet. Be the first to join the conversation.</p>
        ) : (
          <ul className="mt-5 space-y-4">
            {post.comments.map((comment) => (
              <li key={comment.id} className="card">
                <p className="font-semibold">{comment.name}</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">{comment.body}</p>
                <time className="mt-3 block text-xs text-muted" dateTime={comment.created_at}>
                  {new Date(comment.created_at).toLocaleDateString()}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>

      <form className="card mt-8 space-y-4" onSubmit={submitComment}>
        <h2 className="text-xl font-semibold">Leave a comment</h2>
        <p className="text-sm text-muted">Comments are reviewed before they appear publicly. Please keep personal information private.</p>
        {notice && <p role="status" className="text-sm font-medium text-green-800">{notice}</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <label className="block text-sm font-medium">
          Your name
          <input required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" />
        </label>
        <label className="block text-sm font-medium">
          Comment
          <textarea required minLength={3} maxLength={2000} rows={5} value={body} onChange={(event) => setBody(event.target.value)} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" />
        </label>
        <button className="rounded-full bg-saffron px-5 py-3 text-sm font-bold text-navy hover:brightness-105">Submit comment</button>
      </form>
    </div>
  );
}
