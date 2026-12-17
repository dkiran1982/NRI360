import { NextResponse } from "next/server";
import { clientIpFrom } from "@/lib/client-ip";

const API_URL = process.env.NRI360_API_URL;
const INTERNAL_TOKEN = process.env.INTERNAL_TOKEN || "";
const routes: Record<string, string> = {
  "auth/request-code": "POST",
  "auth/verify-code": "POST",
  "auth/login-password": "POST",
  "auth/set-password": "POST",
  "auth/me": "GET",
  "auth/logout": "POST",
  submissions: "GET",
};

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxy(request: Request, context: RouteContext) {
  const { path } = await context.params;
  const endpoint = path.join("/");
  const isActivityRoute = path[0] === "submissions"
    && path.length === 3
    && path[2] === "activity"
    && request.method === "GET";
  const isDocumentRoute = path[0] === "submissions"
    && path[2] === "services"
    && path[4] === "documents"
    && ((path.length === 5 && (request.method === "GET" || request.method === "POST"))
      || (path.length === 7 && path[6] === "download" && request.method === "GET")
      || (path.length === 6 && request.method === "DELETE"));
  const isMessageRoute = path[0] === "submissions"
    && path.length === 5
    && path[2] === "services"
    && path[4] === "messages"
    && (request.method === "GET" || request.method === "POST");
  if ((!routes[endpoint] || routes[endpoint] !== request.method) && !isActivityRoute && !isMessageRoute && !isDocumentRoute) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  if (!API_URL) {
    return NextResponse.json({ error: "Client portal is not configured." }, { status: 503 });
  }

  const safePath = path.map((part) => encodeURIComponent(part)).join("/");
  const upstreamUrl = `${API_URL.replace(/\/$/, "")}/v1/client/${safePath}${new URL(request.url).search}`;
  const headers = new Headers({ "X-Internal-Token": INTERNAL_TOKEN });
  const clientIp = clientIpFrom(request.headers);
  if (clientIp) headers.set("X-Client-IP", clientIp);
  const cookie = request.headers.get("cookie");
  if (cookie) headers.set("Cookie", cookie);

  if (request.method !== "GET" && request.method !== "DELETE") {
    headers.set("Content-Type", request.headers.get("content-type") || "application/json");
  }
  const fileName = request.headers.get("x-file-name");
  if (fileName) headers.set("X-File-Name", fileName);
  // Uploads are capped at 10 MB by the API; refuse oversized ones here before buffering them.
  const declared = Number(request.headers.get("content-length") || 0);
  if (isDocumentRoute && request.method === "POST" && declared > 11 * 1024 * 1024) {
    return NextResponse.json({ detail: "The file is too large. The limit is 10 MB." }, { status: 413 });
  }

  try {
    const upstream = await fetch(upstreamUrl, {
      method: request.method,
      headers,
      ...(request.method === "GET" || request.method === "DELETE" ? {} : { body: await request.arrayBuffer() }),
      cache: "no-store",
    });
    const responseHeaders = new Headers({
      "Content-Type": upstream.headers.get("content-type") || "application/json",
      "Cache-Control": "no-store",
    });
    for (const name of ["content-disposition", "x-content-type-options", "content-security-policy"]) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    const setCookie = upstream.headers.get("set-cookie");
    if (setCookie) responseHeaders.set("Set-Cookie", setCookie);
    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("Client API unreachable", error);
    return NextResponse.json({ error: "Client portal is unavailable. Please try again later." }, { status: 502 });
  }
}

export const GET = proxy;
export const POST = proxy;
export const DELETE = proxy;
