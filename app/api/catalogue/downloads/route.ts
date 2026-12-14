import { NextRequest, NextResponse } from "next/server"
import { getAdminSession, isAdminBypassEnabled, isDatabaseConfigured, isDatabaseError } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DUMMY_CATALOGUES } from "@/lib/dummy-data"

export const dynamic = 'force-dynamic'

function getOfflineCatalogueStats() {
    return {
        offlineMode: true,
        catalogues: DUMMY_CATALOGUES.map((cat) => ({
            ...cat,
            published: true,
            pageImages: [],
            _count: { downloads: 0 },
        })),
        recentDownloads: [],
        totalDownloads: 0,
    }
}

// GET all downloads across all catalogues (admin only)
export async function GET(request: NextRequest) {
    try {
        const session = await getAdminSession()

        if (!session) {
            return NextResponse.json(
                { error: "Unauthorized - Admin access required" },
                { status: 403 }
            )
        }

        if (!isDatabaseConfigured() && isAdminBypassEnabled()) {
            return NextResponse.json(getOfflineCatalogueStats())
        }

        // Get download stats per catalogue
        const cataloguesWithStats = await prisma.catalogue.findMany({
            include: {
                _count: {
                    select: { downloads: true }
                }
            },
            orderBy: { createdAt: "desc" }
        })

        // Get recent downloads
        const recentDownloads = await prisma.download.findMany({
            take: 50,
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

        // Get total downloads
        const totalDownloads = await prisma.download.count()

        return NextResponse.json({
            catalogues: cataloguesWithStats,
            recentDownloads,
            totalDownloads
        })
    } catch (error) {
        if (isAdminBypassEnabled() && isDatabaseError(error)) {
            return NextResponse.json(getOfflineCatalogueStats())
        }
        console.error("Error fetching download stats:", error)
        return NextResponse.json(
            { error: "Failed to fetch download statistics" },
            { status: 500 }
        )
    }
}
