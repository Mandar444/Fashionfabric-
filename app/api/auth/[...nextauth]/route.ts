import NextAuth from "next-auth"
import type { NextRequest } from "next/server"
import { authOptions } from "@/lib/auth"

const ALLOWED_AUTH_HOSTS = new Set([
  "www.fashionfabric.info",
  "fashionfabric.info",
  "fashionfabric.vercel.app",
])

function syncAuthOrigin(req: NextRequest) {
  const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim()
  const host = forwardedHost || req.headers.get("host")?.split(",")[0]?.trim()
  if (!host) return

  const hostname = host.split(":")[0].toLowerCase()
  if (
    ALLOWED_AUTH_HOSTS.has(hostname) ||
    hostname.endsWith("-mandar444s-projects.vercel.app") ||
    hostname === "localhost" ||
    hostname === "127.0.0.1"
  ) {
    const proto =
      req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
      (hostname === "localhost" || hostname === "127.0.0.1" ? "http" : "https")
    process.env.NEXTAUTH_URL = `${proto}://${host}`
  }
}

const handler = NextAuth(authOptions)

export async function GET(req: NextRequest, context: unknown) {
  syncAuthOrigin(req)
  return handler(req, context)
}

export async function POST(req: NextRequest, context: unknown) {
  syncAuthOrigin(req)
  return handler(req, context)
}
