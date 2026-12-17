"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { responseError } from "@/lib/blog";
import { serviceLabel } from "@/lib/intake";
import { approvalExplanation, approvalText, progressText, RESEND_SECONDS } from "@/lib/portal-text";
import { site } from "@/lib/site";
import { CaseActivityFeed } from "@/components/CaseActivityFeed";
import { CaseConversation } from "@/components/CaseConversation";
import { CaseDocuments } from "@/components/CaseDocuments";

type ClientProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  contact_pref: string;
  city: string;
  visa_status: string;
  has_password: boolean;
};
type ClientSubmission = {
  id: string;
  status: "new" | "contacted" | "qualified" | "closed";
  services: {
    id: string;
    service: string;
    approval_status: "pending" | "approved" | "rejected";
    workflow_status: "new" | "contacted" | "qualified" | "closed";
  }[];
  details: Record<string, string>;
  urgency: string;
  plan: string;
  message: string;
  created_at: string;
};

const detailLabels: Record<string, string> = {
  eb1aField: "EB-1A field",
  eb1aDegree: "Highest degree",
  niwField: "NIW field and endeavor",
  niwStage: "Current stage",
  resArea: "Research area",
  resLevel: "Current level",
  ivyLevel: "Current level",
  ivyFocus: "Target schools and interests",
  admLevel: "Education level",
  admIntake: "Target intake",
  admField: "Area of study",
  propCity: "Property city",
  propType: "Property type",
};

export function ClientPortal() {
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [submissions, setSubmissions] = useState<ClientSubmission[]>([]);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [mode, setMode] = useState<"code" | "password">("code");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordNotice, setPasswordNotice] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const loadSubmissions = useCallback(async () => {
    const response = await fetch("/api/client/submissions", { cache: "no-store" });
    if (!response.ok) throw new Error(await responseError(response));
    setSubmissions(await response.json());
  }, []);

  useEffect(() => {
    async function checkSession() {
      try {
        const response = await fetch("/api/client/auth/me", { cache: "no-store" });
        if (response.status === 401) return;
        if (!response.ok) throw new Error(await responseError(response));
        setProfile(await response.json());
        await loadSubmissions();
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "Could not load your client portal.");
      } finally {
        setChecking(false);
      }
    }
    void checkSession();
  }, [loadSubmissions]);

  async function requestCode(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/client/auth/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      const result: { message: string } = await response.json();
      setCodeSent(true);
      setCooldown(RESEND_SECONDS);
      setNotice(result.message);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not send a sign-in code.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/client/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      setProfile(await response.json());
      setCode("");
      await loadSubmissions();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not verify the sign-in code.");
    } finally {
      setBusy(false);
    }
  }

  async function loginWithPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/client/auth/login-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      setProfile(await response.json());
      setPassword("");
      await loadSubmissions();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPasswordNotice("");
    if (newPassword.length < 10) return setError("Use at least 10 characters for your password.");
    if (newPassword !== confirmPassword) return setError("The two passwords do not match.");
    setBusy(true);
    try {
      const response = await fetch("/api/client/auth/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPassword }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      setProfile(await response.json());
      setNewPassword("");
      setConfirmPassword("");
      setPasswordNotice("Password saved. Next time you can sign in with your email and password. Other devices were signed out.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save your password.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setError("");
    try {
      const response = await fetch("/api/client/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error(await responseError(response));
      setProfile(null);
      setSubmissions([]);
      setEmail("");
      setCode("");
      setCodeSent(false);
      setNotice("");
      setMode("code");
      setPassword("");
      setPasswordNotice("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign out.");
    }
  }

  if (checking) {
    return <section className="wrap py-14 text-muted">Checking your client session…</section>;
  }

  if (!profile) {
    return (
      <section className="wrap max-w-xl py-14">
        <form className="card space-y-5" onSubmit={mode === "password" ? loginWithPassword : codeSent ? verifyCode : requestCode}>
          <div>
            <p className="eyebrow">NRI360 client portal</p>
            <h1 className="mt-2 text-3xl font-bold">View your requests</h1>
            <p className="mt-3 text-sm leading-6 text-muted">
              {mode === "password"
                ? "Sign in with your email address and the password you created in the portal."
                : "Enter the email address you used for your consultation inquiry. We’ll email you a one-time sign-in code."}
            </p>
          </div>
          <div role="tablist" aria-label="Sign-in method" className="grid grid-cols-2 gap-1 rounded-full bg-navy/5 p-1 text-sm font-semibold">
            {(["code", "password"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => { setMode(m); setError(""); setNotice(""); }}
                className={`rounded-full px-4 py-2 ${mode === m ? "bg-white text-navy shadow-sm" : "text-muted"}`}
              >
                {m === "code" ? "Email code" : "Password"}
              </button>
            ))}
          </div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {notice && <p role="status" className="rounded-xl bg-navy/5 p-3 text-sm text-navy">{notice}</p>}
          <label className="block text-sm font-medium">
            Email address
            <input
              required
              type="email"
              autoComplete="email"
              maxLength={200}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2"
            />
          </label>
          {mode === "code" && codeSent && (
            <p className="text-sm leading-6 text-muted">
              The code is valid for 10 minutes. If you do not see the email, check your spam or promotions folder, or use Resend code.
            </p>
          )}
          {mode === "password" && (
            <label className="block text-sm font-medium">
              Password
              <input
                required
                type="password"
                autoComplete="current-password"
                maxLength={128}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2"
              />
            </label>
          )}
          {mode === "code" && codeSent && (
            <label className="block text-sm font-medium">
              Six-digit code
              <input
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 tracking-[0.3em]"
              />
            </label>
          )}
          <div className="flex flex-wrap gap-3">
            <button disabled={busy} className="rounded-full bg-saffron px-5 py-3 text-sm font-bold text-navy disabled:opacity-60">
              {busy ? "Please wait…" : mode === "password" ? "Sign in" : codeSent ? "Verify and sign in" : "Email me a sign-in code"}
            </button>
            {mode === "code" && codeSent && (
              <button
                type="button"
                disabled={busy || cooldown > 0}
                onClick={() => void requestCode()}
                className="rounded-full border border-line px-5 py-3 text-sm font-semibold disabled:opacity-60"
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
              </button>
            )}
            {mode === "code" && codeSent && (
              <button
                type="button"
                onClick={() => { setCodeSent(false); setCode(""); setNotice(""); setError(""); }}
                className="rounded-full border border-line px-5 py-3 text-sm font-semibold"
              >
                Use another email
              </button>
            )}
          </div>
          {mode === "password" && (
            <p className="text-sm text-muted">
              Forgot your password or do not have one yet?{" "}
              <button type="button" onClick={() => { setMode("code"); setError(""); }} className="font-semibold text-navy underline">
                Sign in with an email code
              </button>
              , then set a new password inside the portal.
            </p>
          )}
        </form>
      </section>
    );
  }

  return (
    <section className="wrap space-y-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">NRI360 client portal</p>
          <h1 className="mt-2 text-3xl font-bold">Your consultation requests</h1>
          <p className="mt-2 text-sm text-muted">Signed in as {profile.name}</p>
        </div>
        <button onClick={logout} className="rounded-full border border-line px-4 py-2 text-sm font-semibold">
          Sign out
        </button>
      </div>
      <div className="card">
        <h2 className="text-xl font-semibold">Your profile</h2>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div><dt className="font-semibold">Name</dt><dd>{profile.name}</dd></div>
          <div><dt className="font-semibold">Email</dt><dd>{profile.email}</dd></div>
          <div><dt className="font-semibold">Phone</dt><dd>{profile.phone}</dd></div>
          <div><dt className="font-semibold">City and state</dt><dd>{profile.city || "Not provided"}</dd></div>
          <div><dt className="font-semibold">Current status</dt><dd>{profile.visa_status}</dd></div>
          <div><dt className="font-semibold">Preferred contact</dt><dd>{profile.contact_pref}</dd></div>
        </dl>
      </div>
      {error && <p role="alert" className="card text-sm text-red-700">{error}</p>}
      <div className="card">
        <h2 className="text-xl font-semibold">{profile.has_password ? "Change your password" : "Create a password"}</h2>
        <p className="mt-1 text-sm text-muted">
          {profile.has_password
            ? "Your password is set. Email-code sign-in still works any time. Changing it signs out your other devices."
            : "Optional. Sign in faster next time with your email and a password. Email-code sign-in will still work."}
        </p>
        {passwordNotice && <p role="status" className="mt-3 rounded-xl bg-navy/5 p-3 text-sm text-navy">{passwordNotice}</p>}
        <form onSubmit={savePassword} className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            New password (at least 10 characters)
            <input type="password" required minLength={10} maxLength={128} autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" />
          </label>
          <label className="block text-sm font-medium">
            Type it again
            <input type="password" required minLength={10} maxLength={128} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" />
          </label>
          <div className="sm:col-span-2">
            <button disabled={busy} className="rounded-full bg-saffron px-5 py-2.5 text-sm font-bold text-navy disabled:opacity-60">
              {busy ? "Saving…" : profile.has_password ? "Change password" : "Save password"}
            </button>
          </div>
        </form>
      </div>
      <div className="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Need something else?</h2>
          <p className="mt-1 text-sm text-muted">Request another service, or reach us directly.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href="/contact" className="rounded-full bg-saffron px-5 py-2.5 text-sm font-bold text-navy">Request another service</a>
          {site.whatsapp && (
            <a
              href={`https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hello NRI360, I have a question about my request.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold"
            >
              WhatsApp us
            </a>
          )}
          {site.email && <a href={`mailto:${site.email}`} className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold">Email us</a>}
        </div>
      </div>
      {submissions.length === 0 ? (
        <div className="card">
          <h2 className="text-xl font-semibold">No requests yet</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Consultation requests submitted with this email address will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((submission) => (
            <article key={submission.id} className="card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">Consultation request</h2>
                <span className="chip">{progressText(submission.status)}</span>
              </div>
              <p className="text-sm text-muted">Submitted {new Date(submission.created_at).toLocaleDateString()}</p>
              <div className="flex flex-wrap gap-2">
                {submission.services.map((service) => (
                  <article key={service.id} className="w-full rounded-xl border border-line p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-semibold">{serviceLabel(service.service)}</h3>
                      <div className="flex flex-wrap gap-2">
                        <span className="chip">{approvalText(service.approval_status)}</span>
                        <span className="chip">{progressText(service.workflow_status)}</span>
                      </div>
                    </div>
                    {approvalExplanation(service.approval_status) && (
                      <p className="mt-3 rounded-lg bg-saffron/10 p-3 text-sm leading-6">{approvalExplanation(service.approval_status)}</p>
                    )}
                    <CaseConversation
                      endpoint={`/api/client/submissions/${submission.id}/services/${service.id}/messages`}
                      canPost={service.approval_status === "approved"}
                      lockedNote={service.approval_status === "rejected" ? "Messaging is not available for this request." : "Messaging opens once this request is approved."}
                    />
                    <CaseDocuments
                      endpoint={`/api/client/submissions/${submission.id}/services/${service.id}/documents`}
                      canUpload={service.approval_status === "approved"}
                      canDelete={service.approval_status === "approved"}
                      lockedNote="Document upload opens once this request is approved."
                    />
                  </article>
                ))}
              </div>
              {(submission.urgency || submission.plan || submission.message || Object.keys(submission.details).length > 0) && (
                <details className="border-t border-line pt-3">
                  <summary className="cursor-pointer text-sm font-semibold">View your submitted details</summary>
                  <div className="mt-3 space-y-2 text-sm leading-6">
                    {submission.urgency && <p><span className="font-semibold">Timing:</span> {submission.urgency}</p>}
                    {submission.plan && <p><span className="font-semibold">Plan:</span> {submission.plan}</p>}
                    {Object.entries(submission.details).map(([key, value]) => (
                      <p key={key}>
                        <span className="font-semibold">{detailLabels[key] ?? key}:</span> {value}
                      </p>
                    ))}
                    {submission.message && (
                      <p className="whitespace-pre-wrap"><span className="font-semibold">Your message:</span> {submission.message}</p>
                    )}
                  </div>
                </details>
              )}
              <CaseActivityFeed endpoint={`/api/client/submissions/${submission.id}/activity`} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
