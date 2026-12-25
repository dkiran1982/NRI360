// Reads published articles on the server, so pages arrive complete for visitors and search engines.
import type { BlogComment, BlogPost } from "@/lib/blog";

const API_URL = process.env.NRI360_API_URL;
const INTERNAL_TOKEN = process.env.INTERNAL_TOKEN || "";

async function getJson<T>(path: string): Promise<T | null> {
  if (!API_URL) return null;
  try {
    const response = await fetch(`${API_URL.replace(/\/$/, "")}/v1/blog/${path}`, {
      headers: { "X-Internal-Token": INTERNAL_TOKEN },
      cache: "no-store",
    });
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}

export async function getPublishedPosts(category?: string): Promise<BlogPost[]> {
  const query = category ? `?category=${encodeURIComponent(category)}` : "";
  return (await getJson<BlogPost[]>(`posts${query}`)) ?? [];
}

export async function getPublishedPost(slug: string): Promise<(BlogPost & { comments: BlogComment[] }) | null> {
  return getJson(`posts/${encodeURIComponent(slug)}`);
}
