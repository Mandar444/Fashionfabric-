import { getToken } from "next-auth/jwt"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

const SECRET_GATE_PATH = "/secret-gate"
const HONEYPOT_PATHS = ["/admin/login", "/wp-admin", "/admin/config", "/phpmyadmin"]
const DEV_FALLBACK_SECRET = "fashion-fabric-local-dev-secret-2026"

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // 1. Keep honeypot paths blocked
  if (HONEYPOT_PATHS.some(p => pathname.startsWith(p))) {
    return new NextResponse("Security Violation: Action Logged.", { status: 403 })
  }

  // 2. Allow the admin login page
  if (pathname === SECRET_GATE_PATH) {
    return NextResponse.next()
  }

  // 3. Local-only bypass when ADMIN_BYPASS_AUTH=true outside production
  const bypassAuth =
    process.env.NODE_ENV !== "production" && process.env.ADMIN_BYPASS_AUTH === "true"
  if (bypassAuth) {
    return NextResponse.next()
  }

  // 4. Require an authenticated admin session in production (and when bypass is off)
  if (pathname.startsWith("/admin")) {
    const secret =
      process.env.NEXTAUTH_SECRET ||
      (process.env.NODE_ENV !== "production" ? DEV_FALLBACK_SECRET : undefined)
    const session = await getToken({ req, secret })
    if (!session || session.role !== "admin") {
      return NextResponse.redirect(new URL(SECRET_GATE_PATH, req.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*", "/secret-gate", "/wp-admin", "/admin/login", "/phpmyadmin"],
}
