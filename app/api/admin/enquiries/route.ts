import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAdminSession, isAdminBypassEnabled, isDatabaseConfigured, isDatabaseError } from "@/lib/auth"

export async function GET(request: NextRequest) {
    try {
        const session = await getAdminSession()

        if (!session) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        if (!isDatabaseConfigured() && isAdminBypassEnabled()) {
            return NextResponse.json({
                success: true,
                offlineMode: true,
                enquiries: [],
                count: 0,
            })
        }

        const enquiries = await prisma.enquiry.findMany({
            orderBy: {
                createdAt: 'desc'
            }
        })

        return NextResponse.json({
            success: true,
            enquiries,
            count: enquiries.length,
        })
    } catch (error) {
        if (isAdminBypassEnabled() && isDatabaseError(error)) {
            return NextResponse.json({
                success: true,
                offlineMode: true,
                enquiries: [],
                count: 0,
            })
        }
        console.error("Error fetching enquiries:", error)
        return NextResponse.json(
            { error: "Failed to fetch enquiries" },
            { status: 500 }
        )
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const session = await getAdminSession()

        if (!session) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        if (!isDatabaseConfigured()) {
            return NextResponse.json(
                { error: "Database is not connected yet. Connect DATABASE_URL to delete records." },
                { status: 503 }
            )
        }

        const { searchParams } = new URL(request.url)
        const id = searchParams.get("id")

        if (!id) {
            return NextResponse.json(
                { error: "Enquiry ID is required" },
                { status: 400 }
            )
        }

        await prisma.enquiry.delete({
            where: { id }
        })

        return NextResponse.json({
            success: true,
            message: "Enquiry deleted successfully"
        })
    } catch (error) {
        console.error("Error deleting enquiry:", error)
        return NextResponse.json(
            { error: "Failed to delete enquiry" },
            { status: 500 }
        )
    }
}
