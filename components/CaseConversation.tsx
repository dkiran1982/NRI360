"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { responseError } from "@/lib/blog";

type Message = {
  id: string;
  sender_role: string;
  sender_name: string;
  body: string;
  created_at: string;
};

const PAGE_SIZE = 200;

export function CaseConversation({ endpoint, canPost, lockedNote }: { endpoint: string; canPost: boolean; lockedNote?: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setError("");
    fetch(`${endpoint}?limit=${PAGE_SIZE}&offset=0`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response));
        const result: Message[] = await response.json();
        if (active) {
          setMessages(result);
          setHasMore(result.length === PAGE_SIZE);
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load messages.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [endpoint, open]);

  // While the conversation is open, quietly pick up new messages every 20 seconds (only when the tab is visible).
  useEffect(() => {
    if (!open) return;
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      fetch(`${endpoint}?limit=${PAGE_SIZE}&offset=0`, { cache: "no-store" })
        .then(async (response) => {
          if (!response.ok) return;
          const latest: Message[] = await response.json();
          setMessages((current) => (latest.length > current.length ? latest : current));
        })
        .catch(() => undefined);
    }, 20000);
    return () => clearInterval(timer);
  }, [endpoint, open]);

  async function loadMore() {
    setLoadingMore(true);
    setError("");
    try {
      const response = await fetch(`${endpoint}?limit=${PAGE_SIZE}&offset=${messages.length}`, { cache: "no-store" });
      if (!response.ok) throw new Error(await responseError(response));
      const result: Message[] = await response.json();
      setMessages((current) => [...current, ...result]);
      setHasMore(result.length === PAGE_SIZE);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load older messages.");
    } finally {
      setLoadingMore(false);
    }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: message }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      const saved: Message = await response.json();
      setMessages((current) => [...current, saved]);
      setMessage("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not send this message.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="border-t border-line pt-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="text-sm font-semibold hover:underline"
      >
        {open ? "Hide conversation" : "View conversation"}
      </button>
      {open && (
        <div className="mt-3 space-y-3">
          {loading && <p className="text-sm text-muted">Loading conversation…</p>}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <div className="space-y-3">
            {hasMore && (
              <button type="button" disabled={loadingMore} onClick={() => void loadMore()} className="text-sm font-semibold hover:underline">
                {loadingMore ? "Loading…" : "Load older messages"}
              </button>
            )}
            {messages.map((item) => (
              <article key={item.id} className="rounded-xl bg-navy/5 p-3">
                <div className="flex flex-wrap justify-between gap-2 text-xs text-muted">
                  <span>{item.sender_name} · {item.sender_role.replaceAll("_", " ")}</span>
                  <time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString()}</time>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{item.body}</p>
              </article>
            ))}
            {!loading && messages.length === 0 && <p className="text-sm text-muted">No messages yet.</p>}
          </div>
          {canPost ? (
            <form onSubmit={send} className="space-y-2">
              <label className="block text-sm font-medium">
                Write a message
                <textarea
                  required
                  maxLength={5000}
                  rows={3}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2"
                />
              </label>
              <button disabled={busy} className="rounded-full bg-saffron px-4 py-2 text-sm font-bold text-navy disabled:opacity-60">
                {busy ? "Sending…" : "Send message"}
              </button>
            </form>
          ) : (
            <p className="text-sm text-muted">{lockedNote || "Messaging is available after this service request is approved."}</p>
          )}
        </div>
      )}
    </div>
  );
}
