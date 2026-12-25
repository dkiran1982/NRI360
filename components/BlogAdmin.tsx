"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import type { BlogComment, BlogPost } from "@/lib/blog";
import { responseError } from "@/lib/blog";
import { blogCategories, catalogVerticals, servicesOf } from "@/lib/catalog";
import { serviceGroups } from "@/lib/intake";

type AdminAccount = {
  id: string;
  username: string;
  display_name: string;
  role: "owner" | "super_user" | "admin";
  verticals: string[];
  service: string | null;
  is_active: boolean;
  created_at: string;
};

type PostForm = Pick<BlogPost, "title" | "excerpt" | "body" | "published" | "category" | "meta_title" | "meta_description"> & { tags: string };
type AccountForm = Pick<AdminAccount, "username" | "display_name" | "role" | "verticals" | "is_active"> & {
  service: string;
  password: string;
};

const verticalOptions = catalogVerticals.map((vertical) => ({ value: vertical.key, label: vertical.label }));
const servicesByVertical: Record<string, string[]> = Object.fromEntries(
  catalogVerticals.map((vertical) => [vertical.key, servicesOf(vertical.key).map((service) => service.slug)]),
);
const serviceOptions = serviceGroups.flatMap((group) => group.options);

function roleName(role: AdminAccount["role"]) {
  return role === "super_user" ? "Super user" : role === "admin" ? "Service admin" : "Owner";
}

function scopeName(account: Pick<AdminAccount, "role" | "verticals" | "service">) {
  if (account.role === "owner") return "All verticals and services";
  if (account.role === "super_user") {
    return account.verticals.map((vertical) => verticalOptions.find((item) => item.value === vertical)?.label ?? vertical).join(", ");
  }
  return serviceOptions.find((item) => item.value === account.service)?.label ?? account.service ?? "No service assigned";
}

const emptyPost: PostForm = { title: "", excerpt: "", body: "", category: "", tags: "", meta_title: "", meta_description: "", published: false };

// Tags are typed as a comma-separated line and sent as a list.
const postPayload = (form: PostForm) => ({ ...form, tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean) });
const emptyAccount: AccountForm = {
  username: "",
  display_name: "",
  role: "admin",
  verticals: [],
  service: serviceOptions[0]?.value ?? "",
  is_active: true,
  password: "",
};

export function BlogAdmin() {
  const [admin, setAdmin] = useState<AdminAccount | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [postForm, setPostForm] = useState<PostForm>(emptyPost);
  const [editingPostId, setEditingPostId] = useState("");
  const [accountForm, setAccountForm] = useState<AccountForm>(emptyAccount);
  const [editingAccountId, setEditingAccountId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const accountScopeReady = accountForm.role === "owner"
    || (accountForm.role === "super_user" ? accountForm.verticals.length > 0 : Boolean(accountForm.service));

  const adminFetch = useCallback((path: string, init: RequestInit = {}) => fetch(`/api/blog/admin/${path}`, {
    ...init,
    credentials: "same-origin",
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  }), []);

  const loadContent = useCallback(async (currentAdmin: AdminAccount) => {
    if (currentAdmin.role === "owner") {
      const responses = await Promise.all([
        adminFetch("posts"),
        adminFetch("comments?status=pending"),
      ]);
      for (const response of responses) {
        if (!response.ok) throw new Error(await responseError(response));
      }
      setPosts(await responses[0].json());
      setComments(await responses[1].json());
    } else {
      setPosts([]);
      setComments([]);
    }
    if (currentAdmin.role === "owner" || currentAdmin.role === "super_user") {
      const response = await adminFetch("accounts");
      if (!response.ok) throw new Error(await responseError(response));
      setAccounts(await response.json());
    } else {
      setAccounts([]);
    }
  }, [adminFetch]);

  useEffect(() => {
    adminFetch("auth/me")
      .then(async (response) => {
        if (response.status === 401) return;
        if (!response.ok) throw new Error(await responseError(response));
        setAdmin(await response.json());
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not verify your session."))
      .finally(() => setCheckingSession(false));
  }, [adminFetch]);

  useEffect(() => {
    if (!admin) return;
    loadContent(admin).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : "Could not load the admin dashboard.");
      setAdmin(null);
    });
  }, [admin, loadContent]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await adminFetch("auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      setAdmin(await response.json());
      setPassword("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setError("");
    try {
      const response = await adminFetch("auth/logout", { method: "POST" });
      if (!response.ok) throw new Error(await responseError(response));
      setAdmin(null);
      setPosts([]);
      setComments([]);
      setAccounts([]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign out.");
    }
  }

  async function savePost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await adminFetch(editingPostId ? `posts/${editingPostId}` : "posts", {
        method: editingPostId ? "PATCH" : "POST",
        body: JSON.stringify(postPayload(postForm)),
      });
      if (!response.ok) throw new Error(await responseError(response));
      setPostForm(emptyPost);
      setEditingPostId("");
      setNotice("Article saved.");
      if (admin) await loadContent(admin);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save this article.");
    } finally {
      setBusy(false);
    }
  }

  async function moderate(commentId: string, status: "approved" | "rejected") {
    setError("");
    try {
      const response = await adminFetch(`comments/${commentId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      setNotice(`Comment ${status}.`);
      if (admin) await loadContent(admin);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not review this comment.");
    }
  }

  async function deletePost(post: BlogPost) {
    if (!window.confirm(`Delete “${post.title}” and its comments?`)) return;
    setError("");
    try {
      const response = await adminFetch(`posts/${post.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error(await responseError(response));
      setNotice("Article deleted.");
      if (admin) await loadContent(admin);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete this article.");
    }
  }

  async function saveAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const { password: accountPassword, ...accountFields } = accountForm;
    const scopedFields = {
      ...accountFields,
      verticals: accountForm.role === "super_user" ? accountForm.verticals : [],
      service: accountForm.role === "admin" ? accountForm.service || null : null,
    };
    const payload = editingAccountId
      ? { ...scopedFields, ...(accountPassword ? { password: accountPassword } : {}) }
      : { ...scopedFields, password: accountPassword };
    try {
      const response = await adminFetch(
        editingAccountId ? `accounts/${editingAccountId}` : "accounts",
        { method: editingAccountId ? "PATCH" : "POST", body: JSON.stringify(payload) },
      );
      if (!response.ok) throw new Error(await responseError(response));
      const savedAccount: AdminAccount = await response.json();
      setAccountForm(emptyAccount);
      setEditingAccountId("");
      setNotice(editingAccountId ? "Admin account updated." : "Admin account created.");
      if (savedAccount.id === admin?.id) {
        const scopeChanged = savedAccount.service !== admin.service
          || JSON.stringify(savedAccount.verticals) !== JSON.stringify(admin.verticals);
        const sessionRevoked = Boolean(accountPassword) || !savedAccount.is_active || savedAccount.role !== admin.role || scopeChanged;
        if (sessionRevoked) {
          const logoutResponse = await adminFetch("auth/logout", { method: "POST" });
          setAdmin(null);
          if (!logoutResponse.ok) setError(await responseError(logoutResponse));
          return;
        }
        setAdmin(savedAccount);
      }
      if (admin) await loadContent(admin);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save this admin account.");
    } finally {
      setBusy(false);
    }
  }

  if (checkingSession) {
    return <section className="wrap py-14 text-muted">Checking admin session…</section>;
  }

  if (!admin) {
    return (
      <section className="wrap max-w-xl py-14">
        <form className="card space-y-4" onSubmit={login}>
          <h1 className="text-2xl font-semibold">Admin sign in</h1>
          <p className="text-sm text-muted">Sign in with the username and password assigned to your admin account.</p>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <label className="block text-sm font-medium">
            Username
            <input required autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" />
          </label>
          <button disabled={busy} className="rounded-full bg-saffron px-5 py-3 text-sm font-bold text-navy disabled:opacity-60">
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="wrap space-y-10 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">{roleName(admin.role)} · {admin.username}</p>
          <h1 className="mt-2 text-3xl font-bold">{admin.role === "owner" ? "Blog & comments" : "Team access"}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/admin/consultations" className="rounded-full border border-line px-4 py-2 text-sm font-semibold">
            Consultation requests
          </Link>
          <button onClick={logout} className="rounded-full border border-line px-4 py-2 text-sm font-semibold">Sign out</button>
        </div>
      </div>
      {error && <p role="alert" className="card text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="card text-sm">{notice}</p>}

      <div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
        {admin.role === "owner" && (
          <>
            <form className="card space-y-4" onSubmit={savePost}>
              <h2 className="text-xl font-semibold">{editingPostId ? "Edit article" : "Write an article"}</h2>
              <label className="block text-sm font-medium">Title
                <input required minLength={3} maxLength={200} value={postForm.title} onChange={(event) => setPostForm({ ...postForm, title: event.target.value })} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" />
              </label>
              <label className="block text-sm font-medium">Short summary
                <textarea maxLength={500} rows={2} value={postForm.excerpt} onChange={(event) => setPostForm({ ...postForm, excerpt: event.target.value })} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" />
              </label>
              <label className="block text-sm font-medium">Article text
                <textarea required minLength={1} maxLength={50000} rows={12} value={postForm.body} onChange={(event) => setPostForm({ ...postForm, body: event.target.value })} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" />
                <span className="mt-1 block text-xs font-normal text-muted">Formatting: ## Heading, ### Smaller heading, - bullet, 1. numbered, - [ ] checklist, **bold**, [link text](/services/property-in-india). Leave a blank line between paragraphs.</span>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium">Category
                  <select value={postForm.category} onChange={(event) => setPostForm({ ...postForm, category: event.target.value })} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2">
                    <option value="">No category</option>
                    {blogCategories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                  </select>
                </label>
                <label className="block text-sm font-medium">Tags (up to 6, separated by commas)
                  <input value={postForm.tags} onChange={(event) => setPostForm({ ...postForm, tags: event.target.value })} placeholder="buying property, NRI property" className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" />
                </label>
              </div>
              <label className="block text-sm font-medium">Search title (about 60 characters; leave empty to use the title)
                <input maxLength={70} value={postForm.meta_title} onChange={(event) => setPostForm({ ...postForm, meta_title: event.target.value })} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" />
                <span className="mt-1 block text-xs font-normal text-muted">{postForm.meta_title.length} characters</span>
              </label>
              <label className="block text-sm font-medium">Search description (140 to 160 characters; leave empty to use the summary)
                <textarea maxLength={200} rows={2} value={postForm.meta_description} onChange={(event) => setPostForm({ ...postForm, meta_description: event.target.value })} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" />
                <span className="mt-1 block text-xs font-normal text-muted">{postForm.meta_description.length} characters</span>
              </label>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={postForm.published} onChange={(event) => setPostForm({ ...postForm, published: event.target.checked })} />
                Publish now
              </label>
              <div className="flex flex-wrap gap-3">
                <button disabled={busy} className="rounded-full bg-saffron px-5 py-3 text-sm font-bold text-navy disabled:opacity-60">{editingPostId ? "Save changes" : "Save article"}</button>
                {editingPostId && <button type="button" onClick={() => { setEditingPostId(""); setPostForm(emptyPost); }} className="rounded-full border border-line px-5 py-3 text-sm font-semibold">Cancel edit</button>}
              </div>
            </form>
            <div className="space-y-8">
              <section>
                <h2 className="mb-4 text-xl font-semibold">Articles ({posts.length})</h2>
                <div className="space-y-3">
                  {posts.map((post) => (
                    <article key={post.id} className="card space-y-3 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div><h3 className="font-semibold">{post.title}</h3><p className="text-xs text-muted">{post.published ? "Published" : "Draft"} · {post.author}</p></div>
                        <button onClick={() => deletePost(post)} className="text-sm font-semibold text-red-700">Delete</button>
                      </div>
                      <button onClick={() => { setEditingPostId(post.id); setPostForm({ title: post.title, excerpt: post.excerpt, body: post.body, category: post.category, tags: post.tags.join(", "), meta_title: post.meta_title, meta_description: post.meta_description, published: post.published }); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="text-sm font-semibold text-saffron-ink hover:underline">Edit article</button>
                    </article>
                  ))}
                  {posts.length === 0 && <p className="text-sm text-muted">No articles created yet.</p>}
                </div>
              </section>
              <section>
                <h2 className="mb-4 text-xl font-semibold">Comments awaiting review ({comments.length})</h2>
                <div className="space-y-3">
                  {comments.map((comment) => {
                    const post = posts.find((item) => item.id === comment.post_id);
                    return (
                      <article key={comment.id} className="card space-y-3 p-4">
                        <p className="text-xs text-muted">{comment.name} · {post?.title ?? "Article"} · {new Date(comment.created_at).toLocaleDateString()}</p>
                        <p className="whitespace-pre-wrap text-sm leading-6">{comment.body}</p>
                        <div className="flex gap-3">
                          <button onClick={() => moderate(comment.id, "approved")} className="text-sm font-semibold text-green-800 hover:underline">Approve</button>
                          <button onClick={() => moderate(comment.id, "rejected")} className="text-sm font-semibold text-red-700 hover:underline">Reject</button>
                        </div>
                      </article>
                    );
                  })}
                  {comments.length === 0 && <p className="text-sm text-muted">Nothing to review.</p>}
                </div>
              </section>
            </div>
          </>
        )}
        {(admin.role === "owner" || admin.role === "super_user") && (
          <section className="border-t border-line pt-8 lg:col-span-2">
            <h2 className="mb-4 text-xl font-semibold">Team access</h2>
            <p className="mb-4 text-sm leading-6 text-muted">
              Owners have global access. Super users oversee their assigned verticals and service admins. Each service admin is limited to the assigned service. Clients sign in separately and can access only their own records.
            </p>
            <form className="card space-y-4" onSubmit={saveAccount}>
              <h3 className="font-semibold">{editingAccountId ? "Edit account" : "Create account"}</h3>
              <label className="block text-sm font-medium">Display name
                <input required minLength={2} maxLength={120} value={accountForm.display_name} onChange={(event) => setAccountForm({ ...accountForm, display_name: event.target.value })} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" />
              </label>
              <label className="block text-sm font-medium">Username
                <input required minLength={3} maxLength={64} pattern="[A-Za-z0-9][A-Za-z0-9._-]{2,63}" autoComplete="off" value={accountForm.username} onChange={(event) => setAccountForm({ ...accountForm, username: event.target.value })} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" />
              </label>
              <label className="block text-sm font-medium">Password {editingAccountId ? "(leave blank to keep current)" : "(12 characters minimum)"}
                <input required={!editingAccountId} minLength={12} maxLength={128} type="password" autoComplete="new-password" value={accountForm.password} onChange={(event) => setAccountForm({ ...accountForm, password: event.target.value })} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" />
              </label>
              {admin.role === "owner" ? (
                <label className="block text-sm font-medium">Role
                  <select value={accountForm.role} onChange={(event) => setAccountForm({ ...accountForm, role: event.target.value as AdminAccount["role"] })} className="admin-select mt-1 w-full rounded-lg border border-line bg-white px-3 py-2">
                    <option value="admin">Service admin</option>
                    <option value="super_user">Super user</option>
                    <option value="owner">Owner</option>
                  </select>
                </label>
              ) : (
                <p className="text-sm font-medium">Role: Service admin</p>
              )}
              {accountForm.role === "super_user" && (
                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium">Assigned verticals</legend>
                  {verticalOptions.map((vertical) => (
                    <label key={vertical.value} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={accountForm.verticals.includes(vertical.value)}
                        onChange={(event) => setAccountForm({
                          ...accountForm,
                          verticals: event.target.checked
                            ? [...accountForm.verticals, vertical.value]
                            : accountForm.verticals.filter((item) => item !== vertical.value),
                        })}
                      />
                      {vertical.label}
                    </label>
                  ))}
                </fieldset>
              )}
              {accountForm.role === "admin" && (
                <label className="block text-sm font-medium">Assigned service
                  <select
                    required
                    value={accountForm.service}
                    onChange={(event) => setAccountForm({ ...accountForm, service: event.target.value })}
                    className="admin-select mt-1 w-full rounded-lg border border-line bg-white px-3 py-2"
                  >
                    {serviceGroups.map((group) => (
                      <optgroup key={group.group} label={group.group}>
                        {group.options
                          .filter((option) => admin.role === "owner" || admin.verticals.some((vertical) => servicesByVertical[vertical]?.includes(option.value)))
                          .map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </optgroup>
                    ))}
                  </select>
                </label>
              )}
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={accountForm.is_active} onChange={(event) => setAccountForm({ ...accountForm, is_active: event.target.checked })} />
                Account active
              </label>
              <div className="flex flex-wrap gap-3">
                <button disabled={busy || !accountScopeReady} className="rounded-full bg-saffron px-5 py-3 text-sm font-bold text-navy disabled:opacity-60">{editingAccountId ? "Save account" : "Create account"}</button>
                {editingAccountId && <button type="button" onClick={() => { setEditingAccountId(""); setAccountForm(emptyAccount); }} className="rounded-full border border-line px-5 py-3 text-sm font-semibold">Cancel edit</button>}
              </div>
            </form>
            <ul className="mt-4 space-y-3">
              {accounts.map((account) => (
                <li key={account.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-semibold">{account.display_name} <span className="font-normal text-muted">(@{account.username})</span></p>
                    <p className="text-xs text-muted">{roleName(account.role)} · {account.is_active ? "Active" : "Inactive"}</p>
                    <p className="text-xs text-muted">{scopeName(account)}</p>
                  </div>
                  <button onClick={() => {
                    setEditingAccountId(account.id);
                    setAccountForm({
                      username: account.username,
                      display_name: account.display_name,
                      role: account.role,
                      verticals: account.verticals,
                      service: account.service ?? "",
                      is_active: account.is_active,
                      password: "",
                    });
                    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
                  }} className="text-sm font-semibold text-saffron-ink hover:underline">Edit account</button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {admin.role === "admin" && (
          <p className="card text-sm text-muted lg:col-span-2">
            Service admins manage client cases from the consultation dashboard. Global blog and team settings are not available for this role.
          </p>
        )}
      </div>
    </section>
  );
}
