import { NextResponse, type NextRequest } from "next/server";
// HTTP Basic auth on /admin and /api/admin. Set ADMIN_USER / ADMIN_PASSWORD in env.
export function middleware(req: NextRequest): NextResponse {
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) return new NextResponse("Set ADMIN_PASSWORD", { status: 500 });
  const h = req.headers.get("authorization") ?? "";
  if (h.startsWith("Basic ")) {
    const [u, p] = atob(h.slice(6)).split(":");
    if (u === (process.env.ADMIN_USER ?? "admin") && p === pass) return NextResponse.next();
  }
  return new NextResponse("Auth required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Admin"' } });
}
export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
