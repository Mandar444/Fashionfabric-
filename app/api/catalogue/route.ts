import { NextRequest, NextResponse } from "next/server"
import { getAdminSession, isDatabaseConfigured } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DUMMY_CATALOGUES } from "@/lib/dummy-data"

export const dynamic = 'force-dynamic'

// GET all catalogues (public)
export async function GET() {
    try {
        const catalogues = await prisma.catalogue.findMany({
            where: { published: true },
            orderBy: { publishedAt: "desc" }
        })

        return NextResponse.json(catalogues || [])
    } catch (error) {
        console.error("Error fetching catalogues:", error)
        return NextResponse.json([])
    }
}

// POST create catalogue (admin only)
export async function POST(request: NextRequest) {
    try {
        const session = await getAdminSession()

        // Check if user is authenticated and is admin
        if (!session) {
            return NextResponse.json(
                { error: "Unauthorized - Admin access required" },
                { status: 403 }
            )
        }

        if (!isDatabaseConfigured()) {
            return NextResponse.json(
                { error: "Database is not connected yet. Connect DATABASE_URL to create catalogues." },
                { status: 503 }
            )
        }

        const body = await request.json()
        const { title, subtitle, description, category, coverImage, pdfUrl, color, published } = body

        // Validate required fields
        if (!title || !category || !coverImage || !pdfUrl) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            )
        }

        const catalogue = await prisma.catalogue.create({
            data: {
                title,
                subtitle,
                description,
                category,
                coverImage,
                pdfUrl,
                color: color || "bg-neutral-100",
                published: published !== undefined ? published : true,
            }
        })

        return NextResponse.json(catalogue, { status: 201 })
    } catch (error) {
        console.error("Error creating catalogue:", error)
        return NextResponse.json(
            { error: "Failed to create catalogue" },
            { status: 500 }
        )
    }
}
