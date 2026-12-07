"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { responseError } from "@/lib/blog";

export function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/blog/admin/auth/me", { cache: "no-store" })
      .then(async (response) => {
        if (response.status === 401) return;
        if (!response.ok) throw new Error(await responseError(response));
        if (active) router.replace("/admin/consultations");
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not verify your admin session.");
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => { active = false; };
  }, [router]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/blog/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      setPassword("");
      router.replace("/admin/consultations");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  if (checking) {
    return <section className="wrap py-14 text-muted">Checking admin session…</section>;
  }

  return (
    <section className="wrap max-w-xl py-14">
      <form className="card space-y-5" onSubmit={login}>
        <div>
          <p className="eyebrow">NRI360 administration</p>
          <h1 className="mt-2 text-3xl font-bold">Admin sign in</h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Sign in with your assigned owner, super user, or service admin account.
          </p>
          <ul className="space-y-2 text-sm leading-6 text-muted">
            <li><strong>Owner:</strong> controls all verticals, services, accounts, requests, and activity.</li>
            <li><strong>Super user:</strong> oversees service admins and requests in assigned verticals.</li>
            <li><strong>Service admin:</strong> manages client profiles and requests for assigned services.</li>
            <li><strong>Client:</strong> signs in separately to see only their own profile, requests, messages, and history.</li>
          </ul>
        </div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <label className="block text-sm font-medium">
          Username
          <input
            required
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            required
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button disabled={busy} className="rounded-full bg-saffron px-5 py-3 text-sm font-bold text-navy disabled:opacity-60">
            {busy ? "Signing in…" : "Sign in"}
          </button>
          <Link href="/portal" className="text-sm font-semibold text-saffron-ink hover:underline">
            Client sign in
          </Link>
        </div>
      </form>
    </section>
  );
}
