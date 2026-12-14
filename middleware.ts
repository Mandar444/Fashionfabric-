import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

const HONEYPOT_PATHS = ["/admin/login", "/wp-admin", "/admin/config", "/phpmyadmin"]

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Keep honeypot paths blocked
  if (HONEYPOT_PATHS.some(p => pathname.startsWith(p))) {
    return new NextResponse("Security Violation: Action Logged.", { status: 403 })
  }

  // Auth temporarily removed so /admin is directly accessible without a database
  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*", "/secret-gate", "/wp-admin", "/admin/login", "/phpmyadmin"],
}
