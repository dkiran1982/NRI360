"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { responseError } from "@/lib/blog";
import { ACCEPT, formatBytes, validateFile } from "@/lib/documents";

type DocumentItem = { id: string; original_name: string; content_type: string; size_bytes: number; created_at: string };

/** Documents for one service request. Clients can upload and remove their own files; admins can view and download. */
export function CaseDocuments({
  endpoint,
  canUpload = false,
  canDelete = false,
  lockedNote = "",
}: {
  endpoint: string;
  canUpload?: boolean;
  canDelete?: boolean;
  lockedNote?: string;
}) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    fetch(endpoint, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response));
        const result: DocumentItem[] = await response.json();
        if (active) setItems(result);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load documents.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [endpoint, open]);

  async function onPick(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    setError("");
    setNotice("");
    setBusy(true);
    let added = 0;
    try {
      for (const file of files) {
        const problem = validateFile(file);
        if (problem) {
          setError(`${file.name}: ${problem}`);
          continue;
        }
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": file.type || "application/octet-stream", "X-File-Name": encodeURIComponent(file.name) },
          body: file,
        });
        if (!response.ok) {
          setError(`${file.name}: ${await responseError(response)}`);
          continue;
        }
        const saved: DocumentItem = await response.json();
        setItems((current) => [...current, saved]);
        added += 1;
      }
      if (added > 0) setNotice(added === 1 ? "Document uploaded." : `${added} documents uploaded.`);
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: DocumentItem) {
    if (!window.confirm(`Remove ${item.original_name}? This cannot be undone.`)) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${endpoint}/${item.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error(await responseError(response));
      setItems((current) => current.filter((x) => x.id !== item.id));
      setNotice("Document removed.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not remove the document.");
    }
  }

  return (
    <div className="border-t border-line pt-3">
      <button type="button" aria-expanded={open} onClick={() => setOpen((current) => !current)} className="text-sm font-semibold hover:underline">
        {open ? "Hide documents" : "Documents"}
      </button>
      {open && (
        <div className="mt-3 space-y-3">
          {loading && <p className="text-sm text-muted">Loading documents…</p>}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {notice && <p role="status" className="text-sm text-green-800">{notice}</p>}
          {!loading && items.length === 0 && <p className="text-sm text-muted">No documents yet.</p>}
          <ul className="space-y-2">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-navy/5 p-3 text-sm">
                <span className="min-w-0 break-words font-medium">
                  {item.original_name}{" "}
                  <span className="font-normal text-muted">· {formatBytes(item.size_bytes)} · {new Date(item.created_at).toLocaleDateString()}</span>
                </span>
                <span className="flex gap-3">
                  <a href={`${endpoint}/${item.id}/download`} className="font-semibold hover:underline">Download</a>
                  {canDelete && (
                    <button type="button" onClick={() => void remove(item)} className="font-semibold text-red-700 hover:underline">Remove</button>
                  )}
                </span>
              </li>
            ))}
          </ul>
          {canUpload ? (
            <div className="space-y-2">
              <input ref={input} type="file" multiple accept={ACCEPT} onChange={onPick} className="hidden" aria-label="Choose documents to upload" />
              <button
                type="button"
                disabled={busy}
                onClick={() => input.current?.click()}
                className="rounded-full bg-saffron px-4 py-2 text-sm font-bold text-navy disabled:opacity-60"
              >
                {busy ? "Uploading…" : "Upload documents"}
              </button>
              <p className="text-xs leading-5 text-muted">
                PDF, photos (JPG, PNG, WebP, HEIC), Word, PowerPoint or text files, up to 10 MB each. Files are encrypted and visible only to you and the NRI360 team handling this service.
              </p>
            </div>
          ) : (
            lockedNote && <p className="text-sm text-muted">{lockedNote}</p>
          )}
        </div>
      )}
    </div>
  );
}
