import { NextRequest, NextResponse } from "next/server";
import { pillars } from "@/lib/services";
import { mediaDesk } from "@/lib/media-desk";

export function proxy(request: NextRequest) {
  const hostname = request.headers.get("host")?.split(":")[0].toLowerCase();
  // media.<root domain> shows the media-managers landing page at "/".
  if (hostname === mediaDesk.host) return NextResponse.rewrite(new URL(mediaDesk.path, request.url));
  const vertical = Object.entries(pillars).find(([, config]) => config.host === hostname)?.[0];
  if (!vertical) return NextResponse.next();

  return NextResponse.rewrite(new URL(`/vertical/${vertical}`, request.url));
}

export const config = {
  matcher: "/",
};
