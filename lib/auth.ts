import { NextAuthOptions, Session, getServerSession } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

const DEV_FALLBACK_SECRET = "fashion-fabric-local-dev-secret-2026"

export function isAdminBypassEnabled(): boolean {
    return process.env.NODE_ENV !== "production" && process.env.ADMIN_BYPASS_AUTH === "true"
}

export function isDatabaseConfigured(): boolean {
    return Boolean(process.env.DATABASE_URL?.trim())
}

export function isDatabaseError(error: unknown): boolean {
    if (!error || typeof error !== "object") return false
    const err = error as { name?: string; code?: string; message?: string }
    const name = err.name || ""
    const message = err.message || ""
    return (
        name.includes("PrismaClientInitializationError") ||
        name.includes("PrismaClientKnownRequestError") ||
        message.includes("Environment variable not found: DATABASE_URL") ||
        message.includes("Can't reach database server") ||
        message.includes("ECONNREFUSED")
    )
}

export function buildDevAdminSession(email?: string): Session {
    return {
        user: {
            id: "dev-admin",
            email: email || "admin@fashionfabric.in",
            name: "Local Dev Admin",
            role: "admin",
        },
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    } as Session
}

export async function getAdminSession(): Promise<Session | null> {
    const session = await getServerSession(authOptions)
    if (session && (session.user as any)?.role === "admin") {
        return session
    }

    if (isAdminBypassEnabled()) {
        return buildDevAdminSession()
    }

    return null
}

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                if (isAdminBypassEnabled()) {
                    const email = credentials?.email?.trim().toLowerCase() || "admin@fashionfabric.in"
                    return {
                        id: "dev-admin",
                        email,
                        name: "Local Dev Admin",
                        role: "admin",
                    }
                }

                if (!credentials?.email || !credentials?.password) {
                    return null
                }

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email.trim().toLowerCase() }
                })

                if (!user || user.role !== "admin") {
                    return null
                }

                // --- 1. Brute-force protection: Check if account is locked ---
                if (user.lockUntil && user.lockUntil > new Date()) {
                    throw new Error("ACCOUNT_LOCKED")
                }

                // --- 2. Verify Password ---
                const isPasswordValid = await bcrypt.compare(
                    credentials.password,
                    user.password
                )

                if (!isPasswordValid) {
                    // Increment login attempts & lock if needed
                    const newAttempts = user.loginAttempts + 1
                    const lockUntil = newAttempts >= 5 ? new Date(Date.now() + 60 * 60 * 1000) : null // Lock for 1 hour
                    
                    await prisma.user.update({
                        where: { id: user.id },
                        data: { 
                            loginAttempts: newAttempts,
                            lockUntil: lockUntil
                        }
                    })
                    
                    return null
                }

                // --- 3. Success: Reset brute force and login ---
                await prisma.user.update({
                    where: { id: user.id },
                    data: { 
                        loginAttempts: 0, 
                        lockUntil: null
                    }
                })

                return {
                    id: user.id,
                    email: user.email || "",
                    name: user.name || "",
                    role: user.role,
                }
            }
        })
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id
                token.role = user.role
            }
            return token
        },
        async session({ session, token }) {
            if (session?.user) {
                const extendedSession = session as any
                extendedSession.user.id = token.id
                extendedSession.user.role = token.role
            }
            return session
        }
    },
    pages: {
        signIn: "/secret-gate",
    },
    session: {
        strategy: "jwt",
    },
    secret: process.env.NEXTAUTH_SECRET || (process.env.NODE_ENV !== "production" ? DEV_FALLBACK_SECRET : undefined),
}
