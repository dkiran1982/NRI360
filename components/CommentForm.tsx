"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { responseError } from "@/lib/blog";

export function CommentForm({ slug }: { slug: string }) {
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [name, setName] = useState("");
  const [body, setBody] = useState("");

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

  return (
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
        <button className="inline-flex min-h-[3.4rem] items-center justify-center rounded-full bg-gradient-to-b from-saffron-soft to-saffron px-8 py-3.5 text-sm font-bold text-abyss shadow-[0_20px_44px_-16px_rgb(242_106_33/75%)] transition duration-300 hover:-translate-y-0.5 hover:brightness-[1.04]">Submit comment</button>
      </div>
    </form>
  );
}
