import { NextRequest, NextResponse } from "next/server"
import { getAdminSession, isAdminBypassEnabled, isDatabaseConfigured, isDatabaseError } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export const dynamic = 'force-dynamic'

// GET downloads for a specific catalogue (admin only)
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getAdminSession()

        if (!session) {
            return NextResponse.json(
                { error: "Unauthorized - Admin access required" },
                { status: 403 }
            )
        }

        if (!isDatabaseConfigured() && isAdminBypassEnabled()) {
            return NextResponse.json({
                offlineMode: true,
                downloads: [],
                count: 0,
            })
        }

        const { id } = await params
        const downloads = await prisma.download.findMany({
            where: { catalogueId: id },
            orderBy: { downloadedAt: "desc" },
            include: {
                catalogue: {
                    select: {
                        title: true,
                        category: true,
                    }
                }
            }
        })

        const downloadCount = await prisma.download.count({
            where: { catalogueId: id }
        })

        return NextResponse.json({
            downloads,
            count: downloadCount
        })
    } catch (error) {
        if (isAdminBypassEnabled() && isDatabaseError(error)) {
            return NextResponse.json({
                offlineMode: true,
                downloads: [],
                count: 0,
            })
        }
        console.error("Error fetching downloads:", error)
        return NextResponse.json(
            { error: "Failed to fetch downloads" },
            { status: 500 }
        )
    }
}
