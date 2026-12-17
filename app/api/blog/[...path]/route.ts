import { NextResponse } from "next/server";
import { clientIpFrom } from "@/lib/client-ip";

const API_URL = process.env.NRI360_API_URL;
const INTERNAL_TOKEN = process.env.INTERNAL_TOKEN || "";

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxy(req: Request, context: RouteContext) {
  if (!API_URL) {
    return NextResponse.json({ error: "Blog service is not configured." }, { status: 503 });
  }

  const { path } = await context.params;
  const isAdmin = path[0] === "admin";
  const endpointPath = isAdmin ? path.slice(1) : path;
  const safePath = endpointPath.map((part) => encodeURIComponent(part)).join("/");
  const prefix = isAdmin
    ? endpointPath[0] === "consultations" ? "/v1/admin/" : "/v1/admin/blog/"
    : "/v1/blog/";
  const upstreamUrl = `${API_URL.replace(/\/$/, "")}${prefix}${safePath}${new URL(req.url).search}`;
  const headers = new Headers({ "X-Internal-Token": INTERNAL_TOKEN });
  const clientIp = clientIpFrom(req.headers);
  if (clientIp) headers.set("X-Client-IP", clientIp);
  const cookie = req.headers.get("cookie");
  if (cookie) headers.set("Cookie", cookie);

  if (req.method !== "GET" && req.method !== "HEAD") {
    headers.set("Content-Type", req.headers.get("content-type") || "application/json");
  }

  try {
    const upstream = await fetch(upstreamUrl, {
      method: req.method,
      headers,
      ...(req.method === "GET" || req.method === "HEAD" ? {} : { body: await req.arrayBuffer() }),
      cache: "no-store",
    });
    const responseHeaders = new Headers({
      "Content-Type": upstream.headers.get("content-type") || "application/json",
    });
    for (const name of ["content-disposition", "x-content-type-options", "content-security-policy", "cache-control"]) {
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
    console.error("Blog API unreachable", error);
    return NextResponse.json({ error: "Blog service is unavailable. Please try again later." }, { status: 502 });
  }
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
