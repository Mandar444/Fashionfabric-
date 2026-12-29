"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  KeyRound,
  FileText,
  LogOut,
  Mail,
  Download,
  Users,
  BookOpen,
  RefreshCw,
  ArrowUpRight,
} from "lucide-react"
import AdminDashboardCharts, {
  CataloguePerformancePoint,
  RecentActivityItem,
  TrendPoint,
} from "@/components/admin-dashboard-charts"

interface Stats {
  enquiries: number
  submissions: number
  downloads: number
  blogs: number
  catalogues: number
}

export default function AdminPage() {
  const router = useRouter()
  const [stats, setStats] = useState<Stats | null>(null)
  const [activityTrend, setActivityTrend] = useState<TrendPoint[]>([])
  const [cataloguePerformance, setCataloguePerformance] = useState<CataloguePerformancePoint[]>([])
  const [recentActivity, setRecentActivity] = useState<RecentActivityItem[]>([])
  const [offlineMode, setOfflineMode] = useState(false)
  const [loadingStats, setLoadingStats] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      setLoadingStats(true)
      const response = await fetch("/api/admin/stats")
      const data = await response.json()
      if (data.success) {
        setStats(data.stats)
        setActivityTrend(data.activityTrend || [])
        setCataloguePerformance(data.cataloguePerformance || [])
        setRecentActivity(data.recentActivity || [])
        setOfflineMode(Boolean(data.offlineMode))
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error)
    } finally {
      setLoadingStats(false)
    }
  }

  const handleNavigation = (path: string) => {
    router.push(path)
  }

  const statCards = [
    {
      title: "Contact Enquiries",
      description: "Customer messages",
      value: stats?.enquiries ?? 0,
      action: "View Enquiries",
      path: "/admin/enquiries",
      icon: Mail,
      iconBg: "bg-green-50",
      iconColor: "text-[#00712C]",
      accentBorder: "border-t-[#00712C]",
    },
    {
      title: "Catalogue Submissions",
      description: "Form submissions for downloads",
      value: stats?.submissions ?? 0,
      action: "View Submissions",
      path: "/admin/catalogue-submissions",
      icon: Users,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      accentBorder: "border-t-blue-600",
    },
    {
      title: "Download Tracking",
      description: "Actual file download events",
      value: stats?.downloads ?? 0,
      action: "View Downloads",
      path: "/admin/downloads",
      icon: Download,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
      accentBorder: "border-t-purple-600",
    },
    {
      title: "Blog Posts",
      description: "Content management",
      value: stats?.blogs ?? 0,
      action: "Manage Blogs",
      path: "/admin/blog-management",
      icon: FileText,
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
      accentBorder: "border-t-orange-500",
    },
    {
      title: "Catalogues",
      description: "Available PDF catalogues",
      value: stats?.catalogues ?? 0,
      action: "Manage Catalogues",
      path: "/admin/catalogue-upload",
      icon: BookOpen,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      accentBorder: "border-t-amber-500",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 via-white to-neutral-50">
      <div className="container mx-auto py-8 px-4 lg:py-10 space-y-8">
        {/* Top Hero Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-[#00712C] via-[#06632a] to-[#0a4f22] p-6 sm:p-8 text-white shadow-lg">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider bg-white/15 px-2.5 py-1 rounded-full">
                  Fashion Fabric
                </span>
                <span className="text-xs font-medium bg-white/15 px-2.5 py-1 rounded-full">
                  {offlineMode ? "Preview Mode (No DB Connected)" : "Live Database"}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Admin Dashboard</h1>
              <p className="text-green-100 mt-1 text-sm sm:text-base">
                Overview of customer enquiries, catalogue downloads, and website content.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
              <Button
                variant="secondary"
                className="gap-2 bg-white/15 hover:bg-white/25 text-white border-0"
                onClick={fetchStats}
                disabled={loadingStats}
              >
                <RefreshCw className={`h-4 w-4 ${loadingStats ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Button
                variant="secondary"
                className="gap-2 bg-white text-neutral-900 hover:bg-neutral-100"
                onClick={() => handleNavigation("/admin/change-password")}
              >
                <KeyRound className="h-4 w-4" />
                Password
              </Button>
              <Button
                variant="destructive"
                className="gap-2 bg-red-600 hover:bg-red-700"
                onClick={() => {
                  if (offlineMode) {
                    handleNavigation("/")
                  } else {
                    signOut({ callbackUrl: "/secret-gate" })
                  }
                }}
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>

        {/* KPI & Quick Navigation Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-5">
          {statCards.map((card) => {
            const Icon = card.icon
            return (
              <Card
                key={card.title}
                onClick={() => handleNavigation(card.path)}
                className={`cursor-pointer border-neutral-200/80 border-t-4 ${card.accentBorder} shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all`}
              >
                <CardHeader className="flex flex-row items-start justify-between pb-2 space-y-0">
                  <div className="min-w-0 pr-2">
                    <CardTitle className="text-base font-bold text-neutral-900 truncate">
                      {card.title}
                    </CardTitle>
                    <CardDescription className="text-xs mt-0.5 line-clamp-1">
                      {card.description}
                    </CardDescription>
                  </div>
                  <div className={`h-10 w-10 ${card.iconBg} rounded-full flex items-center justify-center shrink-0`}>
                    <Icon className={`h-5 w-5 ${card.iconColor}`} />
                  </div>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="flex items-end justify-between gap-2">
                    <div className="text-3xl font-bold text-neutral-900">
                      {loadingStats ? "..." : card.value}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#00712C]">
                      {card.action}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Visual Analytics & Recent Activity */}
        <AdminDashboardCharts
          stats={stats}
          activityTrend={activityTrend}
          cataloguePerformance={cataloguePerformance}
          recentActivity={recentActivity}
          offlineMode={offlineMode}
        />
      </div>
    </div>
  )
}
