"use client";

import { useEffect, useState } from "react";
import { responseError } from "@/lib/blog";

type Activity = {
  id: string;
  actor_role: string;
  actor_name: string;
  event_type: string;
  summary: string;
  changes: Record<string, unknown>;
  created_at: string;
};

export function CaseActivityFeed({ endpoint }: { endpoint: string }) {
  const [open, setOpen] = useState(false);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    fetch(endpoint, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response));
        const result: Activity[] = await response.json();
        if (active) setActivities(result);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load activity history.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [endpoint, open]);

  return (
    <div className="border-t border-line pt-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="text-sm font-semibold hover:underline"
      >
        {open ? "Hide activity history" : "View activity history"}
      </button>
      {open && (
        <div className="mt-3 space-y-3">
          {loading && <p className="text-sm text-muted">Loading activity…</p>}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {activities.map((activity) => (
            <article key={activity.id} className="rounded-xl bg-navy/5 p-3">
              <p className="text-sm font-semibold">{activity.summary}</p>
              <p className="mt-1 text-xs text-muted">
                {activity.actor_name} · {activity.actor_role.replaceAll("_", " ")} · {new Date(activity.created_at).toLocaleString()}
              </p>
              {Object.keys(activity.changes).length > 0 && (
                <dl className="mt-2 space-y-1 text-xs">
                  {Object.entries(activity.changes).map(([field, change]) => (
                    <div key={field}>
                      <dt className="inline font-semibold">{field.replaceAll("_", " ")}: </dt>
                      <dd className="inline">{JSON.stringify(change)}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </article>
          ))}
          {!loading && activities.length === 0 && <p className="text-sm text-muted">No activity recorded yet.</p>}
        </div>
      )}
    </div>
  );
}
