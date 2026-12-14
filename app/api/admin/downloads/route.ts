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
                downloads: [],
                count: 0,
            })
        }

        const downloads = await prisma.download.findMany({
            orderBy: {
                downloadedAt: 'desc'
            },
            include: {
                catalogue: {
                    select: {
                        title: true,
                        category: true,
                    }
                }
            }
        })

        return NextResponse.json({
            success: true,
            downloads,
            count: downloads.length,
        })
    } catch (error) {
        if (isAdminBypassEnabled() && isDatabaseError(error)) {
            return NextResponse.json({
                success: true,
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
