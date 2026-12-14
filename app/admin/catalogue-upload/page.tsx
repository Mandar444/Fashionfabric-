"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import {
  Loader2,
  Trash2,
  Edit,
  Download as DownloadIcon,
  TrendingUp,
  Eye,
  BookOpen,
  ArrowLeft,
  Plus,
  Search,
  Upload,
  Sparkles,
  CheckCircle2,
  FileText,
} from "lucide-react"

interface Catalogue {
  id: string
  title: string
  subtitle: string
  description?: string | null
  category: string
  coverImage: string
  pdfUrl: string
  color: string
  published: boolean
  _count?: {
    downloads: number
  }
}

interface Download {
  id: string
  userName: string | null
  userEmail: string | null
  userPhone: string | null
  ipAddress: string | null
  downloadedAt: string
  catalogue: {
    title: string
    category: string
  }
}

export default function AdminCatalogueUploadPage() {
  const [activeTab, setActiveTab] = useState("list")
  const [isLoading, setIsLoading] = useState(false)
  const [loadingCatalogues, setLoadingCatalogues] = useState(true)
  const [catalogues, setCatalogues] = useState<Catalogue[]>([])
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [viewDownloadsId, setViewDownloadsId] = useState<string | null>(null)
  const [downloads, setDownloads] = useState<Download[]>([])
  const [downloadCount, setDownloadCount] = useState(0)
  const [totalDownloads, setTotalDownloads] = useState(0)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("ALL")

  // Form state
  const [title, setTitle] = useState("")
  const [subtitle, setSubtitle] = useState("")
  const [description, setDescription] = useState("")
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string>("")
  const [category, setCategory] = useState("Hospitality")
  const [color, setColor] = useState("bg-neutral-100")
  const [published, setPublished] = useState(true)
  const [uploadingPdf, setUploadingPdf] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)

  const fetchCatalogues = async () => {
    try {
      const response = await fetch(`/api/catalogue/downloads?t=${Date.now()}`)
      if (!response.ok) throw new Error("Failed to load catalogues")
      const data = await response.json()
      setCatalogues(data.catalogues || [])
      setTotalDownloads(data.totalDownloads || 0)
    } catch (error) {
      console.error("Error fetching catalogues:", error)
      toast.error("Could not load catalogues. Please try again.")
    } finally {
      setLoadingCatalogues(false)
    }
  }

  const fetchCatalogueDownloads = async (catalogueId: string) => {
    try {
      const response = await fetch(`/api/catalogue/${catalogueId}/downloads?t=${Date.now()}`)
      if (response.ok) {
        const data = await response.json()
        setDownloads(data.downloads || [])
        setDownloadCount(data.count || 0)
      }
    } catch (error) {
      console.error("Error fetching downloads:", error)
      toast.error("Failed to load download details")
    }
  }

  const handleViewDownloads = async (catalogueId: string) => {
    setViewDownloadsId(catalogueId)
    await fetchCatalogueDownloads(catalogueId)
  }

  useEffect(() => {
    fetchCatalogues()
  }, [])

  const uploadFile = async (file: File, type: "pdf" | "image") => {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("type", type)

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      throw new Error(err.error || "Upload failed")
    }

    const data = await response.json()
    return data.url
  }

  const handleCoverChange = (file: File | null) => {
    setCoverFile(file)
    if (file) {
      const objectUrl = URL.createObjectURL(file)
      setCoverPreviewUrl(objectUrl)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      let pdfUrl = ""
      let coverImageUrl = ""
      let catalogueId = editingId

      if (!editingId) {
        if (!pdfFile || !coverFile) {
          toast.error("Please upload both PDF and cover image")
          setIsLoading(false)
          return
        }

        setUploadingPdf(true)
        pdfUrl = await uploadFile(pdfFile, "pdf")
        setUploadingPdf(false)

        setUploadingCover(true)
        coverImageUrl = await uploadFile(coverFile, "image")
        setUploadingCover(false)
      } else {
        if (pdfFile) {
          setUploadingPdf(true)
          pdfUrl = await uploadFile(pdfFile, "pdf")
          setUploadingPdf(false)
        }

        if (coverFile) {
          setUploadingCover(true)
          coverImageUrl = await uploadFile(coverFile, "image")
          setUploadingCover(false)
        }
      }

      const catalogueData = {
        title,
        subtitle,
        description: description || null,
        category,
        ...(pdfUrl && { pdfUrl }),
        ...(coverImageUrl && { coverImage: coverImageUrl }),
        color,
        published,
      }

      const url = editingId ? `/api/catalogue/${editingId}` : "/api/catalogue"
      const method = editingId ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(catalogueData),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err.error || "Failed to save catalogue")
      }

      const savedCatalogue = await response.json()
      catalogueId = savedCatalogue.id

      if (pdfUrl && catalogueId) {
        toast.info("Converting PDF pages for flip view...")
        try {
          await fetch("/api/catalogue/convert-pdf", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ pdfUrl, catalogueId }),
          })
        } catch (convertError) {
          console.warn("PDF helper note:", convertError)
        }
      }

      toast.success(editingId ? "Catalogue updated successfully!" : "Catalogue created successfully!")
      handleCancelEdit()
      setActiveTab("list")
      fetchCatalogues()
    } catch (error: any) {
      console.error("Error saving catalogue:", error)
      toast.error(error?.message || "Failed to save catalogue")
    } finally {
      setIsLoading(false)
      setUploadingPdf(false)
      setUploadingCover(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/catalogue/${id}`, { method: "DELETE" })
      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err.error || "Failed to delete catalogue")
      }
      toast.success("Catalogue deleted successfully!")
      fetchCatalogues()
    } catch (error: any) {
      console.error("Error deleting catalogue:", error)
      toast.error(error?.message || "Failed to delete catalogue")
    } finally {
      setDeleteId(null)
    }
  }

  const handleEdit = (catalogue: Catalogue) => {
    setEditingId(catalogue.id)
    setTitle(catalogue.title)
    setSubtitle(catalogue.subtitle || "")
    setDescription(catalogue.description || "")
    setCategory(catalogue.category || "Hospitality")
    setPublished(catalogue.published !== undefined ? catalogue.published : true)
    setColor(catalogue.color)
    setCoverPreviewUrl(catalogue.coverImage || "")
    setActiveTab("form")
    toast.info(`Editing: ${catalogue.title}`)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setTitle("")
    setSubtitle("")
    setDescription("")
    setPdfFile(null)
    setCoverFile(null)
    setCoverPreviewUrl("")
    setCategory("Hospitality")
    setColor("bg-neutral-100")
    setPublished(true)
  }

  const colorOptions = [
    { value: "bg-neutral-100", label: "Neutral" },
    { value: "bg-amber-50", label: "Amber" },
    { value: "bg-blue-100", label: "Blue" },
    { value: "bg-green-100", label: "Green" },
    { value: "bg-orange-50", label: "Orange" },
    { value: "bg-purple-50", label: "Purple" },
  ]

  const categories = ["ALL", ...Array.from(new Set(catalogues.map((c) => c.category).filter(Boolean)))]

  const filteredCatalogues = catalogues.filter((cat) => {
    const matchesSearch =
      !searchTerm ||
      cat.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (cat.subtitle && cat.subtitle.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesCat = categoryFilter === "ALL" || cat.category === categoryFilter
    return matchesSearch && matchesCat
  })

  const publishedCount = catalogues.filter((c) => c.published).length
  const previewLines = description
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 3)

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 via-white to-neutral-50">
      <div className="container mx-auto px-4 py-8 lg:py-10 space-y-6">
        <header className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="space-y-4">
            <Button asChild variant="ghost" size="sm" className="-ml-3 w-fit gap-2 text-neutral-500 hover:text-neutral-900">
              <Link href="/admin">
                <ArrowLeft className="h-4 w-4" />
                Admin dashboard
              </Link>
            </Button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#00712C]">Content library</p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
                Catalogues
              </h1>
              <p className="mt-2 text-sm text-neutral-500">
                Publish collections, organize covers, and track catalogue downloads.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:min-w-[460px]">
            {[
              { label: "Total", value: catalogues.length, Icon: BookOpen },
              { label: "Published", value: publishedCount, Icon: CheckCircle2 },
              { label: "Downloads", value: totalDownloads, Icon: DownloadIcon },
            ].map(({ label, value, Icon }) => (
              <Card key={label} className="border-neutral-200 bg-white shadow-sm">
                <CardContent className="flex items-start justify-between gap-2 p-4">
                  <div>
                    <p className="text-xs font-medium text-neutral-500">{label}</p>
                    <p className="mt-1 text-2xl font-semibold tracking-tight text-neutral-950">{value}</p>
                  </div>
                  <Icon className="mt-1 h-4 w-4 text-[#00712C]" />
                </CardContent>
              </Card>
            ))}
          </div>
        </header>

        {/* Workspace Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={(val) => {
            setActiveTab(val)
            if (val === "list" && editingId) handleCancelEdit()
          }}
          className="space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <TabsList className="bg-neutral-100 p-1 rounded-xl w-fit">
              <TabsTrigger
                value="list"
                className="rounded-lg px-4 py-2 data-[state=active]:bg-white data-[state=active]:text-[#00712C] data-[state=active]:shadow-sm font-medium"
              >
                <BookOpen className="h-4 w-4 mr-2" />
                All Catalogues ({catalogues.length})
              </TabsTrigger>
              <TabsTrigger
                value="form"
                className="rounded-lg px-4 py-2 data-[state=active]:bg-white data-[state=active]:text-[#00712C] data-[state=active]:shadow-sm font-medium"
              >
                <Plus className="h-4 w-4 mr-2" />
                {editingId ? "Edit Catalogue" : "Upload New Catalogue"}
              </TabsTrigger>
            </TabsList>

            {activeTab === "list" && (
              <Button
                onClick={() => {
                  handleCancelEdit()
                  setActiveTab("form")
                }}
                className="bg-[#00712C] hover:bg-[#00712C]/90 gap-2 w-fit"
              >
                <Plus className="h-4 w-4" />
                Add Catalogue
              </Button>
            )}
          </div>

          {/* Tab 1: Catalogue Library */}
          <TabsContent value="list" className="space-y-6 mt-0">
            <Card className="border-neutral-200/80 shadow-sm">
              <CardContent className="p-4 sm:p-5">
                <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <Input
                      placeholder="Search catalogues by title or subtitle..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 bg-neutral-50 border-neutral-200"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {categories.map((cat) => (
                      <Button
                        key={cat}
                        size="sm"
                        variant={categoryFilter === cat ? "default" : "outline"}
                        onClick={() => setCategoryFilter(cat)}
                        className={
                          categoryFilter === cat
                            ? "bg-[#00712C] hover:bg-[#00712C]/90 text-xs"
                            : "text-xs border-neutral-200"
                        }
                      >
                        {cat === "ALL" ? "All Categories" : cat}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {loadingCatalogues ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((item) => (
                  <Card key={item} className="overflow-hidden border-neutral-200 bg-white">
                    <div className="aspect-[4/3] animate-pulse bg-neutral-100" />
                    <CardContent className="space-y-3 p-5">
                      <div className="h-5 w-2/3 animate-pulse rounded bg-neutral-100" />
                      <div className="h-4 w-1/2 animate-pulse rounded bg-neutral-100" />
                      <div className="h-9 animate-pulse rounded bg-neutral-100" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredCatalogues.length === 0 ? (
              <Card className="border-dashed border-2 border-neutral-200">
                <CardContent className="py-16 text-center">
                  <BookOpen className="h-12 w-12 text-neutral-300 mx-auto mb-3" />
                  <p className="text-neutral-700 font-medium">
                    {catalogues.length === 0 ? "No catalogues yet" : "No catalogues match your filters"}
                  </p>
                  <p className="text-sm text-neutral-500 mt-1 mb-4">
                    {catalogues.length === 0
                      ? "Add your first collection to make it available to visitors."
                      : "Try another search or category."}
                  </p>
                  <Button
                    onClick={() => setActiveTab("form")}
                    className="bg-[#00712C] hover:bg-[#00712C]/90 gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Upload Catalogue
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCatalogues.map((catalogue) => (
                  <Card
                    key={catalogue.id}
                    className="overflow-hidden border-neutral-200/90 shadow-sm hover:shadow-lg transition-all duration-300 group flex flex-col"
                  >
                    <div className={`relative aspect-[4/3] overflow-hidden ${catalogue.color} border-b border-neutral-200`}>
                      <img
                        src={catalogue.coverImage}
                        alt={catalogue.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wide bg-white/95 text-neutral-800 px-2.5 py-1 rounded-full shadow-sm">
                          {catalogue.category}
                        </span>
                      </div>
                      <div className="absolute top-3 right-3">
                        <span
                          className={`text-[11px] font-semibold uppercase px-2.5 py-1 rounded-full shadow-sm ${
                            catalogue.published
                              ? "bg-[#00712C] text-white"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {catalogue.published ? "Published" : "Draft"}
                        </span>
                      </div>
                    </div>

                    <CardContent className="p-5 flex-1 flex flex-col justify-between gap-4 bg-white">
                      <div>
                        <h3 className="font-bold text-lg text-neutral-900 line-clamp-1">
                          {catalogue.title}
                        </h3>
                        {catalogue.subtitle && (
                          <p className="text-sm text-neutral-500 mt-1 line-clamp-2">
                            {catalogue.subtitle}
                          </p>
                        )}
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between rounded-lg bg-green-50/80 border border-green-100 px-3 py-2">
                          <span className="text-xs font-medium text-neutral-600 flex items-center gap-1.5">
                            <DownloadIcon className="h-3.5 w-3.5 text-[#00712C]" />
                            Downloads
                          </span>
                          <span className="text-sm font-bold text-[#00712C]">
                            {catalogue._count?.downloads || 0}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="hover:bg-green-50 hover:border-green-300 hover:text-[#00712C]"
                            onClick={() => handleEdit(catalogue)}
                          >
                            <Edit className="h-3.5 w-3.5 mr-1.5" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700"
                            onClick={() => window.open(`/catalogue/flip/${catalogue.id}`, "_blank")}
                          >
                            <BookOpen className="h-3.5 w-3.5 mr-1.5" />
                            Flip Book
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="hover:bg-purple-50 hover:border-purple-300 hover:text-purple-700"
                            onClick={() => handleViewDownloads(catalogue.id)}
                          >
                            <Eye className="h-3.5 w-3.5 mr-1.5" />
                            Leads
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:bg-red-600 hover:text-white border-red-200"
                            onClick={() => setDeleteId(catalogue.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Tab 2: Upload / Edit Form + Live Card Preview */}
          <TabsContent value="form" className="mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <Card className="lg:col-span-2 border-neutral-200/90 shadow-sm">
                <CardHeader className="border-b border-neutral-100 pb-4">
                  <CardTitle className="text-xl font-bold text-neutral-900 flex items-center gap-2">
                    {editingId ? <Edit className="h-5 w-5 text-[#00712C]" /> : <Upload className="h-5 w-5 text-[#00712C]" />}
                    {editingId ? "Edit Catalogue" : "Upload New Catalogue"}
                  </CardTitle>
                  <CardDescription>
                    Fill in the catalogue details and attach your PDF and cover image.
                  </CardDescription>
                </CardHeader>

                <CardContent className="p-6">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="title">Catalogue Title *</Label>
                        <Input
                          id="title"
                          placeholder="e.g., AMOHA Hospitality Collection"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          required
                          disabled={isLoading}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="category">Category *</Label>
                        <Select value={category} onValueChange={setCategory} disabled={isLoading}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Hospitality">Hospitality</SelectItem>
                            <SelectItem value="Restaurant & Chef">Restaurant & Chef</SelectItem>
                            <SelectItem value="Spa / Salons">Spa / Salons</SelectItem>
                            <SelectItem value="Healthcare">Healthcare</SelectItem>
                            <SelectItem value="Airline">Airline</SelectItem>
                            <SelectItem value="Corporate">Corporate</SelectItem>
                            <SelectItem value="Schools">Schools</SelectItem>
                            <SelectItem value="Others">Others</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="md:col-span-2 space-y-2">
                        <Label htmlFor="subtitle">Subtitle</Label>
                        <Input
                          id="subtitle"
                          placeholder="e.g., Bespoke Uniform Designs for Luxury Resorts"
                          value={subtitle}
                          onChange={(e) => setSubtitle(e.target.value)}
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Key Highlights (one per line)</Label>
                      <textarea
                        id="description"
                        placeholder={"Front office & concierge tailoring\nBreathable tropical-weight fabrics\nCustom embroidery & branding"}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        disabled={isLoading}
                        rows={4}
                        className="w-full px-3 py-2.5 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00712C] text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="pdf">
                          Catalogue PDF {!editingId && <span className="text-red-500">*</span>}
                        </Label>
                        <label
                          htmlFor="pdf"
                          className="flex flex-col items-center justify-center border-2 border-dashed border-neutral-200 hover:border-[#00712C] rounded-xl p-4 cursor-pointer bg-neutral-50/70 transition-colors text-center"
                        >
                          <FileText className="h-6 w-6 text-[#00712C] mb-1.5" />
                          <span className="text-sm font-medium text-neutral-700">
                            {pdfFile ? pdfFile.name : editingId ? "Replace PDF (optional)" : "Choose PDF file"}
                          </span>
                          <span className="text-xs text-neutral-400 mt-0.5">.pdf document</span>
                          <Input
                            id="pdf"
                            type="file"
                            accept=".pdf"
                            onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                            disabled={isLoading}
                            className="hidden"
                          />
                        </label>
                        {uploadingPdf && (
                          <p className="text-xs text-[#00712C] flex items-center gap-1.5">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading PDF...
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="cover">
                          Cover Image {!editingId && <span className="text-red-500">*</span>}
                        </Label>
                        <label
                          htmlFor="cover"
                          className="flex flex-col items-center justify-center border-2 border-dashed border-neutral-200 hover:border-[#00712C] rounded-xl p-4 cursor-pointer bg-neutral-50/70 transition-colors text-center"
                        >
                          <Upload className="h-6 w-6 text-[#00712C] mb-1.5" />
                          <span className="text-sm font-medium text-neutral-700">
                            {coverFile ? coverFile.name : editingId ? "Replace Cover (optional)" : "Choose Cover Image"}
                          </span>
                          <span className="text-xs text-neutral-400 mt-0.5">JPG, PNG, WebP</span>
                          <Input
                            id="cover"
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleCoverChange(e.target.files?.[0] || null)}
                            disabled={isLoading}
                            className="hidden"
                          />
                        </label>
                        {uploadingCover && (
                          <p className="text-xs text-[#00712C] flex items-center gap-1.5">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading cover...
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      <div className="space-y-2">
                        <Label htmlFor="color">Card Accent Background</Label>
                        <Select value={color} onValueChange={setColor} disabled={isLoading}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {colorOptions.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                <div className="flex items-center gap-2">
                                  <div className={`w-4 h-4 rounded ${opt.value} border border-neutral-300`} />
                                  {opt.label}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-green-100 bg-green-50/50 p-3.5 mt-2 md:mt-5">
                        <div>
                          <Label htmlFor="published-toggle" className="font-semibold text-[#00712C] cursor-pointer">
                            Published on Website
                          </Label>
                          <p className="text-xs text-neutral-500">Visible to website visitors</p>
                        </div>
                        <Switch
                          id="published-toggle"
                          checked={published}
                          onCheckedChange={setPublished}
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2 border-t border-neutral-100">
                      <Button
                        type="submit"
                        className="bg-[#00712C] hover:bg-[#00712C]/90 px-6"
                        disabled={isLoading || uploadingPdf || uploadingCover}
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Saving...
                          </>
                        ) : editingId ? (
                          "Update Catalogue"
                        ) : (
                          "Publish Catalogue"
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          handleCancelEdit()
                          setActiveTab("list")
                        }}
                        disabled={isLoading}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              {/* Live Card Preview */}
              <Card className="border-neutral-200/90 shadow-sm lg:sticky lg:top-20">
                <CardHeader className="pb-3 border-b border-neutral-100">
                  <CardTitle className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#00712C]" />
                    Live Card Preview
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                  <div className={`rounded-xl overflow-hidden border border-neutral-200 ${color}`}>
                    <div className="aspect-[4/3] bg-neutral-200/60 relative flex items-center justify-center overflow-hidden">
                      {coverPreviewUrl ? (
                        <img
                          src={coverPreviewUrl}
                          alt="Cover preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center text-neutral-400 p-4">
                          <BookOpen className="h-10 w-10 mx-auto mb-1 opacity-60" />
                          <p className="text-xs">Cover preview appears here</p>
                        </div>
                      )}
                      <span className="absolute top-2.5 left-2.5 text-[10px] font-semibold uppercase bg-white/95 px-2 py-0.5 rounded-full text-neutral-800">
                        {category}
                      </span>
                    </div>
                    <div className="p-4 bg-white">
                      <h4 className="font-bold text-neutral-900 line-clamp-1">
                        {title || "Catalogue Title"}
                      </h4>
                      <p className="text-xs text-neutral-500 mt-1 line-clamp-2">
                        {subtitle || "Subtitle describing the uniform collection"}
                      </p>
                      {previewLines.length > 0 && (
                        <ul className="mt-3 space-y-1">
                          {previewLines.map((line, idx) => (
                            <li key={idx} className="text-xs text-neutral-600 flex items-center gap-1.5">
                              <CheckCircle2 className="h-3 w-3 text-[#00712C] shrink-0" />
                              <span className="truncate">{line}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the catalogue
              from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Download Details Dialog */}
      <AlertDialog open={!!viewDownloadsId} onOpenChange={() => setViewDownloadsId(null)}>
        <AlertDialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#00712C]" />
              Download Details
            </AlertDialogTitle>
            <AlertDialogDescription>
              Total downloads: <span className="font-semibold text-[#00712C]">{downloadCount}</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex-1 overflow-y-auto">
            {downloads.length === 0 ? (
              <p className="text-center text-neutral-500 py-8">
                No downloads yet for this catalogue.
              </p>
            ) : (
              <div className="space-y-3">
                {downloads.map((download) => (
                  <div
                    key={download.id}
                    className="border border-neutral-200 rounded-lg p-4 bg-neutral-50"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-neutral-500 text-xs">Downloaded At</p>
                        <p className="font-medium">
                          {new Date(download.downloadedAt).toLocaleString()}
                        </p>
                      </div>
                      {download.userName && (
                        <div>
                          <p className="text-neutral-500 text-xs">Name</p>
                          <p className="font-medium">{download.userName}</p>
                        </div>
                      )}
                      {download.userEmail && (
                        <div>
                          <p className="text-neutral-500 text-xs">Email</p>
                          <p className="font-medium">{download.userEmail}</p>
                        </div>
                      )}
                      {download.userPhone && (
                        <div>
                          <p className="text-neutral-500 text-xs">Phone</p>
                          <p className="font-medium">{download.userPhone}</p>
                        </div>
                      )}
                      {download.ipAddress && (
                        <div>
                          <p className="text-neutral-500 text-xs">IP Address</p>
                          <p className="font-medium text-xs">{download.ipAddress}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <AlertDialogFooter className="mt-4">
            <AlertDialogCancel>Close</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
