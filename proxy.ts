import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "chaimae-isolab-local-dev-secret-change-in-prod",
);
const COOKIE = "chaimae_session";

const PUBLIC = ["/login", "/api/login", "/api/sla", "/_next", "/favicon", "/morocco-regions.geojson"];

const ROLE_GATES: { prefix: string; allow: string[] }[] = [
  { prefix: "/reports",   allow: ["SUPERVISOR"] },
  { prefix: "/dashboard", allow: ["SUPERVISOR", "N1", "N2", "N3"] },
  { prefix: "/errors",    allow: ["SUPERVISOR", "N2", "N3"] },
];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC.some((p) => pathname.startsWith(p))) return NextResponse.next();

  const token = req.cookies.get(COOKIE)?.value;
  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  try {
    const { payload } = await jwtVerify(token, SECRET);
    const role = payload.role as string;
    for (const gate of ROLE_GATES) {
      if (pathname.startsWith(gate.prefix) && !gate.allow.includes(role)) {
        const url = req.nextUrl.clone();
        url.pathname = "/";
        return NextResponse.redirect(url);
      }
    }
    return NextResponse.next();
  } catch {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
}

export const config = {
  matcher: ["/((?!api/login|_next/static|_next/image|favicon.ico|login).*)"],
};
