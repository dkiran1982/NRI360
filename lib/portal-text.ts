// Plain-language wording for the client portal. Internal status codes never reach the client as raw words.
export type Approval = "pending" | "approved" | "rejected";
export type Progress = "new" | "contacted" | "qualified" | "closed";

export function approvalText(status: Approval): string {
  return { pending: "Under review", approved: "Approved", rejected: "Not taken forward" }[status] ?? status;
}

export function progressText(status: Progress): string {
  return { new: "Received", contacted: "We are in touch", qualified: "In progress", closed: "Closed" }[status] ?? status;
}

/** One sentence telling the client what a service's current approval state means and what to do next. */
export function approvalExplanation(status: Approval): string {
  if (status === "pending") {
    return "Our team is reviewing this request. We will email you when it is approved, and you can message us here after that.";
  }
  if (status === "rejected") {
    return "We could not take this request forward as submitted. Contact us if you would like to talk through other options.";
  }
  return "";
}

export const RESEND_SECONDS = 30;
