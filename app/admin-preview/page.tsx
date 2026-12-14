import { headers } from "next/headers"
import { notFound } from "next/navigation"
import {
  BookOpen,
  Download,
  FileText,
  Mail,
  Users,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import Link from "next/link"

const previewSections = [
  { title: "Contact Enquiries", description: "Customer messages", count: 12, action: "View Enquiries", Icon: Mail, color: "text-[#00712C] bg-green-50" },
  { title: "Catalogue Submissions", description: "Requests for catalogue downloads", count: 8, action: "View Submissions", Icon: Users, color: "text-blue-600 bg-blue-50" },
  { title: "Download Tracking", description: "Recorded file downloads", count: 24, action: "View Downloads", Icon: Download, color: "text-purple-600 bg-purple-50" },
  { title: "Blog Posts", description: "Content management", count: 6, action: "Manage Blogs", Icon: FileText, color: "text-orange-600 bg-orange-50" },
  { title: "Catalogues", description: "Available PDF catalogues", count: 4, action: "Manage Catalogues", Icon: BookOpen, color: "text-amber-600 bg-amber-50" },
]

export default async function AdminPreviewPage() {
  const host = (await headers()).get("host")?.toLowerCase().replace(/:\d+$/, "")
  const isLocalHost = host === "localhost" || host === "127.0.0.1" || host === "[::1]"

  if (process.env.NODE_ENV !== "development" || !isLocalHost) {
    notFound()
  }

  return (
    <main className="container mx-auto max-w-6xl px-4 py-8 lg:py-12">
      <div className="mb-8 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950">
        <p className="font-semibold">Local admin preview — sample data only</p>
        <p className="mt-1 text-sm">Read-only UI preview. No account data or admin actions are available here.</p>
      </div>

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Admin Dashboard</h1>
          <p className="mt-1 text-neutral-500">Previewing the admin layout with sample data</p>
        </div>
        <Link className="text-sm font-medium text-[#00712C] underline" href="/secret-gate">
          Admin sign in
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {previewSections.map(({ title, description, count, action, Icon, color }) => (
          <Card key={title} className="transition-shadow hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div>
                <CardTitle className="text-xl font-bold">{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-full ${color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <span className="text-3xl font-bold">{count}</span>
              <span className="text-sm text-neutral-500">{action}</span>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  )
}
