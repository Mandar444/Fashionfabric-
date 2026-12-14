import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAdminSession, isAdminBypassEnabled, isDatabaseConfigured, isDatabaseError } from "@/lib/auth"
import { DUMMY_BLOG_POSTS, DUMMY_CATALOGUES } from "@/lib/dummy-data"

interface TrendPoint {
    month: string
    enquiries: number
    submissions: number
    downloads: number
}

interface CataloguePerformancePoint {
    name: string
    category: string
    downloads: number
}

interface RecentActivityItem {
    id: string
    type: "enquiry" | "download"
    title: string
    subtitle: string
    createdAt: string
}

function buildLastSixMonths(): { key: string; label: string; start: Date }[] {
    const now = new Date()
    const months: { key: string; label: string; start: Date }[] = []
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
        const label = d.toLocaleString("en-US", { month: "short" })
        months.push({ key, label, start: d })
    }
    return months
}

function getOfflinePayload() {
    const months = buildLastSixMonths()
    const sampleEnquiries = [14, 19, 16, 24, 29, 34]
    const sampleSubmissions = [9, 13, 15, 18, 22, 27]
    const sampleDownloads = [22, 31, 28, 39, 46, 54]

    const activityTrend: TrendPoint[] = months.map((m, idx) => ({
        month: m.label,
        enquiries: sampleEnquiries[idx] ?? 15,
        submissions: sampleSubmissions[idx] ?? 12,
        downloads: sampleDownloads[idx] ?? 25,
    }))

    const cataloguePerformance: CataloguePerformancePoint[] = [
        { name: "Hospitality & Resorts", category: "HOSPITALITY", downloads: 84 },
        { name: "Healthcare Series", category: "HEALTHCARE", downloads: 62 },
        { name: "Corporate Tailoring", category: "CORPORATE", downloads: 47 },
        { name: "Chef & F&B Line", category: "RESTAURANT", downloads: 35 },
    ]

    const now = Date.now()
    const recentActivity: RecentActivityItem[] = [
        {
            id: "preview-1",
            type: "enquiry",
            title: "Taj Resort & Convention Centre",
            subtitle: "Requested custom front-office uniform quote",
            createdAt: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
            id: "preview-2",
            type: "download",
            title: "Hospitality & Luxury Resorts 2024",
            subtitle: "Downloaded by procurement@goahospitality.in",
            createdAt: new Date(now - 5 * 60 * 60 * 1000).toISOString(),
        },
        {
            id: "preview-3",
            type: "enquiry",
            title: "Grand Hyatt Goa",
            subtitle: "Bulk housekeeping & spa uniform inquiry",
            createdAt: new Date(now - 22 * 60 * 60 * 1000).toISOString(),
        },
        {
            id: "preview-4",
            type: "download",
            title: "Healthcare Excellence Series",
            subtitle: "Downloaded by purchase@medcareclinic.in",
            createdAt: new Date(now - 36 * 60 * 60 * 1000).toISOString(),
        },
    ]

    return {
        success: true,
        offlineMode: true,
        stats: {
            enquiries: 136,
            submissions: 104,
            downloads: 220,
            blogs: DUMMY_BLOG_POSTS.length,
            catalogues: DUMMY_CATALOGUES.length,
        },
        activityTrend,
        cataloguePerformance,
        recentActivity,
    }
}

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
            return NextResponse.json(getOfflinePayload())
        }

        const months = buildLastSixMonths()
        const rangeStart = months[0].start

        const [
            enquiryCount,
            submissionCount,
            downloadCount,
            blogCount,
            catalogueCount,
            recentEnquiryDates,
            recentSubmissionDates,
            recentDownloadDates,
            cataloguesWithDownloads,
            latestEnquiries,
            latestDownloads,
        ] = await Promise.all([
            prisma.enquiry.count(),
            prisma.catalogueSubmission.count().catch(() => 0),
            prisma.download.count(),
            prisma.blogPost.count(),
            prisma.catalogue.count(),
            prisma.enquiry.findMany({
                where: { createdAt: { gte: rangeStart } },
                select: { createdAt: true },
            }),
            prisma.catalogueSubmission.findMany({
                where: { createdAt: { gte: rangeStart } },
                select: { createdAt: true },
            }).catch(() => [] as { createdAt: Date }[]),
            prisma.download.findMany({
                where: { downloadedAt: { gte: rangeStart } },
                select: { downloadedAt: true },
            }),
            prisma.catalogue.findMany({
                take: 6,
                orderBy: { downloads: { _count: "desc" } },
                select: {
                    title: true,
                    category: true,
                    _count: { select: { downloads: true } },
                },
            }),
            prisma.enquiry.findMany({
                take: 4,
                orderBy: { createdAt: "desc" },
                select: { id: true, name: true, email: true, createdAt: true },
            }),
            prisma.download.findMany({
                take: 4,
                orderBy: { downloadedAt: "desc" },
                select: {
                    id: true,
                    userEmail: true,
                    downloadedAt: true,
                    catalogue: { select: { title: true } },
                },
            }),
        ])

        const trendMap = new Map<string, TrendPoint>(
            months.map((m) => [m.key, { month: m.label, enquiries: 0, submissions: 0, downloads: 0 }])
        )

        const toMonthKey = (d: Date) =>
            `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`

        for (const item of recentEnquiryDates) {
            const bucket = trendMap.get(toMonthKey(item.createdAt))
            if (bucket) bucket.enquiries += 1
        }
        for (const item of recentSubmissionDates) {
            const bucket = trendMap.get(toMonthKey(item.createdAt))
            if (bucket) bucket.submissions += 1
        }
        for (const item of recentDownloadDates) {
            const bucket = trendMap.get(toMonthKey(item.downloadedAt))
            if (bucket) bucket.downloads += 1
        }

        const cataloguePerformance: CataloguePerformancePoint[] = cataloguesWithDownloads.map((c) => ({
            name: c.title.length > 22 ? `${c.title.slice(0, 22)}...` : c.title,
            category: c.category,
            downloads: c._count.downloads,
        }))

        const recentActivity: RecentActivityItem[] = [
            ...latestEnquiries.map((e) => ({
                id: `enq-${e.id}`,
                type: "enquiry" as const,
                title: e.name,
                subtitle: `Enquiry from ${e.email}`,
                createdAt: e.createdAt.toISOString(),
            })),
            ...latestDownloads.map((d) => ({
                id: `dl-${d.id}`,
                type: "download" as const,
                title: d.catalogue?.title || "Catalogue Download",
                subtitle: d.userEmail ? `Downloaded by ${d.userEmail}` : "Anonymous download",
                createdAt: d.downloadedAt.toISOString(),
            })),
        ]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 6)

        return NextResponse.json({
            success: true,
            offlineMode: false,
            stats: {
                enquiries: enquiryCount,
                submissions: submissionCount,
                downloads: downloadCount,
                blogs: blogCount,
                catalogues: catalogueCount,
            },
            activityTrend: Array.from(trendMap.values()),
            cataloguePerformance,
            recentActivity,
        })
    } catch (error) {
        if (isAdminBypassEnabled() && isDatabaseError(error)) {
            return NextResponse.json(getOfflinePayload())
        }
        console.error("Error fetching stats:", error)
        return NextResponse.json(
            { error: "Failed to fetch dashboard statistics" },
            { status: 500 }
        )
    }
}
