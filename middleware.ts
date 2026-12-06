import { NextRequest, NextResponse } from "next/server";

// Password-protects /admin with HTTP Basic Auth.
// Set ADMIN_PASSWORD (and optionally ADMIN_USER, default "admin") in Vercel.
export function middleware(req: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    return new NextResponse("Admin is not configured (ADMIN_PASSWORD missing).", { status: 503 });
  }
  const user = process.env.ADMIN_USER || "admin";

  const header = req.headers.get("authorization") || "";
  if (header.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6));
      const idx = decoded.indexOf(":");
      if (idx !== -1 && decoded.slice(0, idx) === user && decoded.slice(idx + 1) === password) {
        return NextResponse.next();
      }
    } catch {
      // fall through to 401
    }
  }

  return new NextResponse("Authentication required.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Campus Success Admin", charset="UTF-8"' },
  });
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
