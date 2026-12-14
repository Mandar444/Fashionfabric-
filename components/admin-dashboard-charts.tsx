"use client"

import Link from "next/link"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Mail, Download, ArrowUpRight, TrendingUp, BarChart3, PieChart as PieChartIcon, Clock } from "lucide-react"

export interface TrendPoint {
  month: string
  enquiries: number
  submissions: number
  downloads: number
}

export interface CataloguePerformancePoint {
  name: string
  category: string
  downloads: number
}

export interface RecentActivityItem {
  id: string
  type: "enquiry" | "download"
  title: string
  subtitle: string
  createdAt: string
}

interface DashboardStats {
  enquiries: number
  submissions: number
  downloads: number
  blogs: number
  catalogues: number
}

const trendChartConfig = {
  downloads: {
    label: "Downloads",
    color: "#00712C",
  },
  enquiries: {
    label: "Enquiries",
    color: "#2563eb",
  },
  submissions: {
    label: "Leads",
    color: "#d97706",
  },
} satisfies ChartConfig

const barChartConfig = {
  downloads: {
    label: "Downloads",
    color: "#00712C",
  },
} satisfies ChartConfig

const mixChartConfig = {
  enquiries: {
    label: "Enquiries",
    color: "#00712C",
  },
  submissions: {
    label: "Catalogue Leads",
    color: "#2563eb",
  },
  downloads: {
    label: "Downloads",
    color: "#7c3aed",
  },
} satisfies ChartConfig

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime()
  const hours = Math.floor(diffMs / (1000 * 60 * 60))
  if (hours < 1) return "Just now"
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export default function AdminDashboardCharts({
  stats,
  activityTrend,
  cataloguePerformance,
  recentActivity,
  offlineMode,
}: {
  stats: DashboardStats | null
  activityTrend: TrendPoint[]
  cataloguePerformance: CataloguePerformancePoint[]
  recentActivity: RecentActivityItem[]
  offlineMode: boolean
}) {
  const mixData = [
    { name: "enquiries", label: "Enquiries", value: stats?.enquiries ?? 0, fill: "#00712C" },
    { name: "submissions", label: "Catalogue Leads", value: stats?.submissions ?? 0, fill: "#2563eb" },
    { name: "downloads", label: "Downloads", value: stats?.downloads ?? 0, fill: "#7c3aed" },
  ]
  const totalInteractions = mixData.reduce((sum, item) => sum + item.value, 0)

  return (
    <div className="space-y-6">
      {/* Row 1: Activity Trend + Engagement Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-neutral-200/80 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#00712C]" />
                6-Month Enquiries & Downloads
              </CardTitle>
              <CardDescription>
                Monthly trend across customer enquiries, catalogue leads, and file downloads
              </CardDescription>
            </div>
            {offlineMode && (
              <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                Sample Preview
              </span>
            )}
          </CardHeader>
          <CardContent className="pt-4">
            <ChartContainer config={trendChartConfig} className="h-[290px] w-full">
              <AreaChart data={activityTrend} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="fillDownloads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00712C" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#00712C" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="fillEnquiries" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="fillSubmissions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d97706" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#d97706" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e5e5e5" />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
                <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Area
                  type="monotone"
                  dataKey="downloads"
                  stroke="#00712C"
                  strokeWidth={2.5}
                  fill="url(#fillDownloads)"
                />
                <Area
                  type="monotone"
                  dataKey="enquiries"
                  stroke="#2563eb"
                  strokeWidth={2}
                  fill="url(#fillEnquiries)"
                />
                <Area
                  type="monotone"
                  dataKey="submissions"
                  stroke="#d97706"
                  strokeWidth={2}
                  fill="url(#fillSubmissions)"
                />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-neutral-200/80 shadow-sm flex flex-col">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-bold text-neutral-900 flex items-center gap-2">
              <PieChartIcon className="h-5 w-5 text-[#00712C]" />
              Engagement Breakdown
            </CardTitle>
            <CardDescription>Share of customer interactions</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between pt-2">
            <div className="relative">
              <ChartContainer config={mixChartConfig} className="h-[210px] w-full">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent nameKey="label" hideLabel />} />
                  <Pie
                    data={mixData}
                    dataKey="value"
                    nameKey="label"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={3}
                    strokeWidth={2}
                  >
                    {mixData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-neutral-900">{totalInteractions}</span>
                <span className="text-[11px] text-neutral-500">Total Actions</span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-neutral-100">
              {mixData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.fill }}
                    />
                    <span className="text-neutral-600">{item.label}</span>
                  </div>
                  <span className="font-semibold text-neutral-900">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Top Catalogues Bar Chart + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-neutral-200/80 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-[#00712C]" />
                Top Downloaded Catalogues
              </CardTitle>
              <CardDescription>Most popular uniform catalogues by downloads</CardDescription>
            </div>
            <Link
              href="/admin/catalogue-upload"
              className="text-xs font-medium text-[#00712C] hover:underline inline-flex items-center gap-1"
            >
              Manage
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="pt-4">
            {cataloguePerformance.length === 0 ? (
              <div className="h-[240px] flex items-center justify-center text-sm text-neutral-500">
                No catalogue download data yet.
              </div>
            ) : (
              <ChartContainer config={barChartConfig} className="h-[240px] w-full">
                <BarChart data={cataloguePerformance} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e5e5e5" />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    fontSize={11}
                  />
                  <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar
                    dataKey="downloads"
                    fill="#00712C"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={48}
                  />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card className="border-neutral-200/80 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                <Clock className="h-5 w-5 text-[#00712C]" />
                Recent Activity
              </CardTitle>
              <CardDescription>Latest customer enquiries and catalogue downloads</CardDescription>
            </div>
            <Link
              href="/admin/enquiries"
              className="text-xs font-medium text-[#00712C] hover:underline inline-flex items-center gap-1"
            >
              View All
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="pt-3">
            {recentActivity.length === 0 ? (
              <div className="h-[240px] flex items-center justify-center text-sm text-neutral-500">
                No recent activity recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-neutral-100">
                {recentActivity.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-3 py-3 first:pt-1 last:pb-1">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`mt-0.5 h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                          item.type === "enquiry"
                            ? "bg-green-50 text-[#00712C]"
                            : "bg-purple-50 text-purple-600"
                        }`}
                      >
                        {item.type === "enquiry" ? (
                          <Mail className="h-4 w-4" />
                        ) : (
                          <Download className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-neutral-900 truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-neutral-500 truncate">{item.subtitle}</p>
                      </div>
                    </div>
                    <span className="text-xs text-neutral-400 whitespace-nowrap shrink-0">
                      {formatRelativeTime(item.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

