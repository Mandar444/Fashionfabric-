import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function GET(req: NextRequest) {
  const configuredToken = process.env.ADMIN_INIT_TOKEN?.trim()
  if (!configuredToken) {
    return NextResponse.json(
      { success: false, error: "ADMIN_INIT_TOKEN is not configured" },
      { status: 503 }
    )
  }

  const { searchParams } = new URL(req.url)
  const token = searchParams.get("token")

  if (token !== configuredToken) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  try {
    const email = (process.env.ADMIN_EMAIL || "admin@fashionfabric.in").trim().toLowerCase()
    const password = process.env.ADMIN_PASSWORD || "FashionFabric@2026"
    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await prisma.user.upsert({
      where: { email },
      update: {
        password: hashedPassword,
        role: "admin",
        loginAttempts: 0,
        lockUntil: null
      },
      create: {
        email,
        password: hashedPassword,
        name: "Admin",
        role: "admin"
      }
    })

    return NextResponse.json({
      success: true,
      message: `Admin user [${email}] initialized/updated. You can now login.`,
      user: { id: user.id, email: user.email, role: user.role }
    })

  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 })
  }
}
