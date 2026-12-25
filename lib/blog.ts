export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  author: string;
  category: string;
  tags: string[];
  meta_title: string;
  meta_description: string;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type BlogComment = {
  id: string;
  post_id: string;
  name: string;
  body: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

export async function responseError(response: Response): Promise<string> {
  const result = await response.json().catch(() => ({}));
  return typeof result.detail === "string"
    ? result.detail
    : typeof result.error === "string"
      ? result.error
      : `Request failed (${response.status}).`;
}

// One fixed format, so the server and the browser always print the same date.
export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
