"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { services } from "@/lib/services";
import { responseError } from "@/lib/blog";
import { CaseActivityFeed } from "@/components/CaseActivityFeed";
import { CaseConversation } from "@/components/CaseConversation";
import { CaseDocuments } from "@/components/CaseDocuments";
import { ConsultationEditor } from "@/components/ConsultationEditor";
import type { ApprovalStatus, Consultation, IntakeStatus } from "@/lib/consultations";

type AdminAccount = {
  username: string;
  display_name: string;
  role: "owner" | "super_user" | "admin";
  verticals: string[];
  service: string | null;
};

const PAGE_SIZE = 25;
const statuses: IntakeStatus[] = ["new", "contacted", "qualified", "closed"];
const approvalStatuses: ApprovalStatus[] = ["pending", "approved", "rejected"];

function serviceName(slug: string) {
  return services.find((service) => service.slug === slug)?.name
    ?? slug.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusName(status: IntakeStatus | ApprovalStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function AdminConsultations() {
  const [admin, setAdmin] = useState<AdminAccount | null>(null);
  const [checking, setChecking] = useState(true);
  const [rows, setRows] = useState<Consultation[]>([]);
  const [workflowStatus, setWorkflowStatus] = useState<IntakeStatus | "">("");
  const [approvalStatus, setApprovalStatus] = useState<ApprovalStatus | "">("");
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState("");

  const adminFetch = useCallback((path: string) => fetch(`/api/blog/admin/${path}`, {
    credentials: "same-origin",
    cache: "no-store",
  }), []);

  useEffect(() => {
    adminFetch("auth/me")
      .then(async (response) => {
        if (response.status === 401) return;
        if (!response.ok) throw new Error(await responseError(response));
        setAdmin(await response.json());
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not verify admin access."))
      .finally(() => setChecking(false));
  }, [adminFetch]);

  useEffect(() => {
    if (!admin) return;
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) });
      if (workflowStatus) params.set("workflow_status", workflowStatus);
      if (approvalStatus) params.set("approval_status", approvalStatus);
      try {
        const response = await adminFetch(`consultations?${params}`);
        if (!response.ok) throw new Error(await responseError(response));
        const result: Consultation[] = await response.json();
        if (active) setRows(result);
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load consultation requests.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [admin, adminFetch, offset, workflowStatus, approvalStatus]);

  async function decide(intakeId: string, serviceRequestId: string, nextStatus: ApprovalStatus) {
    setError("");
    try {
      const response = await fetch(
        `/api/blog/admin/consultations/${intakeId}/services/${serviceRequestId}/approval`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ approval_status: nextStatus }),
        },
      );
      if (!response.ok) throw new Error(await responseError(response));
      const updated: Consultation = await response.json();
      setRows((current) => current.map((row) => row.id === intakeId ? updated : row));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update this service request.");
    }
  }

  async function updateWorkflow(intakeId: string, serviceRequestId: string, nextStatus: IntakeStatus) {
    setError("");
    try {
      const response = await fetch(
        `/api/blog/admin/consultations/${intakeId}/services/${serviceRequestId}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        },
      );
      if (!response.ok) throw new Error(await responseError(response));
      const updated: Consultation = await response.json();
      setRows((current) => current.map((row) => row.id === intakeId ? updated : row));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update request progress.");
    }
  }

  function updateConsultation(updated: Consultation) {
    setRows((current) => current.map((row) => row.id === updated.id ? updated : row));
    setEditingId("");
  }

  if (checking) {
    return <section className="wrap py-14 text-muted">Checking admin session…</section>;
  }

  if (!admin) {
    return (
      <section className="wrap max-w-xl py-14">
        <div className="card space-y-4">
          <p className="eyebrow">Admin area</p>
          <h1 className="text-2xl font-semibold">Admin sign-in required</h1>
          <p className="text-sm leading-6 text-muted">Sign in with your named admin account to view consultation inquiries.</p>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <Link href="/admin/login" className="inline-flex rounded-full bg-saffron px-5 py-3 text-sm font-bold text-navy">
            Go to admin sign in
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="wrap space-y-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{admin.display_name} · {admin.role.replaceAll("_", " ")}</p>
          <h1 className="mt-2 text-3xl font-bold">Consultation inquiries</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            These are submitted consultation requests, not scheduled or confirmed appointments.
          </p>
        </div>
        {admin.role !== "admin" && (
          <Link href="/admin/blog" className="rounded-full border border-line px-4 py-2 text-sm font-semibold">
            Team and blog administration
          </Link>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-4">
          <label className="text-sm font-medium">
            Service progress
            <select
              value={workflowStatus}
              onChange={(event) => { setWorkflowStatus(event.target.value as IntakeStatus | ""); setOffset(0); }}
              className="admin-select ml-3 rounded-lg border border-line bg-white px-3 py-2"
            >
              <option value="">All requests</option>
              {statuses.map((item) => <option key={item} value={item}>{statusName(item)}</option>)}
            </select>
          </label>
          <label className="text-sm font-medium">
            Service decision
            <select
              value={approvalStatus}
              onChange={(event) => { setApprovalStatus(event.target.value as ApprovalStatus | ""); setOffset(0); }}
              className="admin-select ml-3 rounded-lg border border-line bg-white px-3 py-2"
            >
              <option value="">All decisions</option>
              {approvalStatuses.map((item) => <option key={item} value={item}>{statusName(item)}</option>)}
            </select>
          </label>
        </div>
        <p className="text-sm text-muted">{loading ? "Loading…" : `${rows.length} request${rows.length === 1 ? "" : "s"} on this page`}</p>
      </div>
      {error && <p role="alert" className="card text-sm text-red-700">{error}</p>}
      <div className="space-y-4">
        {rows.map((row) => (
          <article key={row.id} className="card space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{row.client.name}</h2>
                <p className="mt-1 text-sm text-muted">
                  <a className="hover:underline" href={`mailto:${row.client.email}`}>{row.client.email}</a>
                  {" · "}
                  <a className="hover:underline" href={`tel:${row.client.phone}`}>{row.client.phone}</a>
                </p>
              </div>
              <span className="chip">{statusName(row.status)}</span>
            </div>
            <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <p><span className="font-semibold">Submitted:</span> {new Date(row.created_at).toLocaleString()}</p>
              <p><span className="font-semibold">Location:</span> {row.client.city || "Not provided"}</p>
              <p><span className="font-semibold">Status:</span> {row.client.visa_status}</p>
              <p><span className="font-semibold">Contact preference:</span> {row.client.contact_pref}</p>
            </div>
            <div className="space-y-3">
              {row.services.map((service) => (
                <div key={service.id} className="rounded-xl border border-line p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-semibold">{serviceName(service.service)}</p>
                    <div className="flex flex-wrap gap-2">
                      <span className="chip">Approval: {statusName(service.approval_status)}</span>
                      <span className="chip">Progress: {statusName(service.workflow_status)}</span>
                    </div>
                  </div>
                  <label className="mt-3 block max-w-xs text-sm font-medium">
                    Request progress
                    <select
                      value={service.workflow_status}
                      onChange={(event) => void updateWorkflow(row.id, service.id, event.target.value as IntakeStatus)}
                      className="admin-select mt-1 w-full rounded-lg border border-line bg-white px-3 py-2"
                    >
                      {statuses.map((item) => <option key={item} value={item}>{statusName(item)}</option>)}
                    </select>
                  </label>
                  <div className="mt-3 flex flex-wrap gap-3">
                    {service.approval_status !== "approved" && (
                      <button type="button" onClick={() => void decide(row.id, service.id, "approved")} className="text-sm font-semibold text-green-800 hover:underline">
                        Approve service
                      </button>
                    )}
                    {service.approval_status !== "rejected" && (
                      <button type="button" onClick={() => void decide(row.id, service.id, "rejected")} className="text-sm font-semibold text-red-700 hover:underline">
                        Reject service
                      </button>
                    )}
                  </div>
                  <CaseConversation
                    endpoint={`/api/blog/admin/consultations/${row.id}/services/${service.id}/messages`}
                    canPost={service.approval_status === "approved"}
                  />
                  <CaseDocuments endpoint={`/api/blog/admin/consultations/${row.id}/services/${service.id}/documents`} />
                </div>
              ))}
            </div>
            <details className="border-t border-line pt-3">
              <summary className="cursor-pointer text-sm font-semibold">More inquiry details</summary>
              <div className="mt-3 space-y-2 text-sm leading-6">
                {row.urgency && <p><span className="font-semibold">Timing:</span> {row.urgency}</p>}
                {row.plan && <p><span className="font-semibold">Plan:</span> {row.plan}</p>}
                {row.source && <p><span className="font-semibold">Referral source:</span> {row.source}</p>}
                {Object.entries(row.details).map(([key, value]) => (
                  <p key={key}><span className="font-semibold">{key.replace(/([A-Z])/g, " $1")}:</span> {value}</p>
                ))}
                {row.message && <p className="whitespace-pre-wrap"><span className="font-semibold">Message:</span> {row.message}</p>}
                {!row.urgency && !row.plan && !row.source && !row.message && Object.keys(row.details).length === 0
                  && <p className="text-muted">No additional details were provided.</p>}
              </div>
            </details>
            <CaseActivityFeed endpoint={`/api/blog/admin/consultations/${row.id}/activity`} />
            {editingId === row.id ? (
              <ConsultationEditor
                consultation={row}
                onCancel={() => setEditingId("")}
                onSaved={updateConsultation}
              />
            ) : (
              <button type="button" onClick={() => setEditingId(row.id)} className="text-sm font-semibold text-saffron-ink hover:underline">
                Edit client profile and request
              </button>
            )}
          </article>
        ))}
        {!loading && rows.length === 0 && (
          <div className="card text-sm text-muted">No consultation inquiries match this filter.</div>
        )}
      </div>
      <div className="flex justify-between gap-3">
        <button
          type="button"
          disabled={offset === 0 || loading}
          onClick={() => setOffset((current) => Math.max(0, current - PAGE_SIZE))}
          className="rounded-full border border-line px-4 py-2 text-sm font-semibold disabled:opacity-50"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={rows.length < PAGE_SIZE || loading}
          onClick={() => setOffset((current) => current + PAGE_SIZE)}
          className="rounded-full border border-line px-4 py-2 text-sm font-semibold disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </section>
  );
}
