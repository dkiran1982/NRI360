export type IntakeStatus = "new" | "contacted" | "qualified" | "closed";
export type ApprovalStatus = "pending" | "approved" | "rejected";

export type Consultation = {
  id: string;
  status: IntakeStatus;
  services: {
    id: string;
    service: string;
    approval_status: ApprovalStatus;
    workflow_status: IntakeStatus;
  }[];
  details: Record<string, string>;
  urgency: string;
  source: string;
  plan: string;
  message: string;
  created_at: string;
  client: {
    name: string;
    email: string;
    phone: string;
    contact_pref: string;
    city: string;
    visa_status: string;
  };
};
