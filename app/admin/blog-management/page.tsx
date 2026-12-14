"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { toast } from "@/hooks/use-toast"
import { Pencil, Trash2, Plus, ArrowLeft, Eye, Upload, X, Heading2, Image as ImageIcon, Search, CalendarDays, FileText, Clock3, Loader2 } from "lucide-react"
import Link from "next/link"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  image: string
  category: string
  author: string
  published: boolean
  createdAt: string
  updatedAt: string
  publishedAt: string | null
}

export default function BlogManagementPage() {
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [activeView, setActiveView] = useState<"posts" | "editor">("posts")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [postToDelete, setPostToDelete] = useState<string | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imagePreview, setImagePreview] = useState<string>("")
  const [uploadingContentImage, setUploadingContentImage] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    image: "",
    category: "TRENDS",
    author: "Deepak Goyal",
    published: true,
    publishedAt: "",
  })

  useEffect(() => {
    fetchBlogPosts()
  }, [])

  const fetchBlogPosts = async () => {
    try {
      const response = await fetch("/api/blog?includeUnpublished=true")
      if (response.ok) {
        const data = await response.json()
        setBlogPosts(data)
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch blog posts",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching blog posts:", error)
      toast({
        title: "Error",
        description: "An error occurred while fetching blog posts",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "title" && !isEditing ? { slug: generateSlug(value) } : {}),
    }))

    // Update image preview when URL changes
    if (name === "image") {
      setImagePreview(value)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please upload an image file",
        variant: "destructive",
      })
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 5MB",
        variant: "destructive",
      })
      return
    }

    setUploadingImage(true)

    try {
      const uploadFormData = new FormData()
      uploadFormData.append("file", file)
      uploadFormData.append("type", "image")

      const response = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      })

      if (!response.ok) {
        throw new Error("Upload failed")
      }

      const data = await response.json()

      setFormData((prev) => ({ ...prev, image: data.url }))
      setImagePreview(data.url)

      toast({
        title: "Success",
        description: "Image uploaded successfully",
      })
    } catch (error) {
      console.error("Error uploading image:", error)
      toast({
        title: "Error",
        description: "Failed to upload image",
        variant: "destructive",
      })
    } finally {
      setUploadingImage(false)
      // Reset file input
      e.target.value = ""
    }
  }

  const clearImage = () => {
    setFormData((prev) => ({ ...prev, image: "" }))
    setImagePreview("")
  }

  const insertHeader = () => {
    const textarea = document.getElementById("content") as HTMLTextAreaElement
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = formData.content.substring(start, end)
    const headerText = selectedText || "Header Text"

    const beforeText = formData.content.substring(0, start)
    const afterText = formData.content.substring(end)

    const newContent = `${beforeText}\n\n## ${headerText}\n\n${afterText}`

    setFormData((prev) => ({ ...prev, content: newContent }))

    // Set cursor position after the inserted header
    setTimeout(() => {
      textarea.focus()
      const newPosition = start + 5 + headerText.length
      textarea.setSelectionRange(newPosition, newPosition)
    }, 0)
  }

  const handleContentImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please upload an image file",
        variant: "destructive",
      })
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 5MB",
        variant: "destructive",
      })
      return
    }

    setUploadingContentImage(true)

    try {
      const uploadFormData = new FormData()
      uploadFormData.append("file", file)
      uploadFormData.append("type", "image")

      const response = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      })

      if (!response.ok) {
        throw new Error("Upload failed")
      }

      const data = await response.json()

      // Insert image markdown at cursor position
      const textarea = document.getElementById("content") as HTMLTextAreaElement
      if (textarea) {
        const start = textarea.selectionStart
        const beforeText = formData.content.substring(0, start)
        const afterText = formData.content.substring(start)

        const imageMarkdown = `\n\n![Image](${data.url})\n\n`
        const newContent = `${beforeText}${imageMarkdown}${afterText}`

        setFormData((prev) => ({ ...prev, content: newContent }))

        // Set cursor position after the inserted image
        setTimeout(() => {
          textarea.focus()
          const newPosition = start + imageMarkdown.length
          textarea.setSelectionRange(newPosition, newPosition)
        }, 0)
      }

      toast({
        title: "Success",
        description: "Image uploaded and inserted successfully",
      })
    } catch (error) {
      console.error("Error uploading image:", error)
      toast({
        title: "Error",
        description: "Failed to upload image",
        variant: "destructive",
      })
    } finally {
      setUploadingContentImage(false)
      // Reset file input
      e.target.value = ""
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const url = "/api/blog"
      const method = isEditing ? "PUT" : "POST"
      const body = isEditing ? { id: editingPost?.id, ...formData } : formData

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: `Blog post ${isEditing ? "updated" : "created"} successfully`,
        })
        resetForm()
        fetchBlogPosts()
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || `Failed to ${isEditing ? "update" : "create"} blog post`,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error saving blog post:", error)
      toast({
        title: "Error",
        description: "An error occurred while saving the blog post",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (post: BlogPost) => {
    setIsEditing(true)
    setEditingPost(post)
    setActiveView("editor")
    setFormData({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      image: post.image,
      category: post.category,
      author: post.author,
      published: post.published,
      publishedAt: post.publishedAt ? new Date(post.publishedAt).toISOString().split('T')[0] : "",
    })
    setImagePreview(post.image)
  }

  const handleDelete = async () => {
    if (!postToDelete) return

    setLoading(true)
    try {
      const response = await fetch(`/api/blog?id=${postToDelete}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Blog post deleted successfully",
        })
        fetchBlogPosts()
      } else {
        toast({
          title: "Error",
          description: "Failed to delete blog post",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error deleting blog post:", error)
      toast({
        title: "Error",
        description: "An error occurred while deleting the blog post",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
      setDeleteDialogOpen(false)
      setPostToDelete(null)
    }
  }

  const resetForm = () => {
    setIsEditing(false)
    setEditingPost(null)
    setActiveView("posts")
    setFormData({
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      image: "",
      category: "BLOG",
      author: "BLOGUSER",
      published: false,
      publishedAt: "",
    })
    setImagePreview("")
  }

  const publishedCount = blogPosts.filter((post) => post.published).length
  const draftCount = blogPosts.length - publishedCount
  const filteredBlogPosts = blogPosts.filter((post) => {
    const query = searchTerm.trim().toLowerCase()
    const matchesSearch =
      !query ||
      post.title.toLowerCase().includes(query) ||
      post.excerpt.toLowerCase().includes(query) ||
      post.category.toLowerCase().includes(query)
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "published" && post.published) ||
      (statusFilter === "drafts" && !post.published)

    return matchesSearch && matchesStatus
  })

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-neutral-500">
        <div className="flex items-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-[#00712C]" />
          <span>Loading posts...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="container mx-auto max-w-7xl space-y-8 px-4 py-8 lg:py-10">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <Button asChild variant="ghost" size="sm" className="-ml-3 w-fit gap-2 text-neutral-500 hover:text-neutral-900">
              <Link href="/admin">
                <ArrowLeft className="h-4 w-4" />
                Admin dashboard
              </Link>
            </Button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#00712C]">Content studio</p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">Blog posts</h1>
              <p className="mt-2 text-sm text-neutral-500">Create, edit, and publish stories for your website.</p>
            </div>
          </div>
          {activeView === "posts" ? (
            <Button
              onClick={() => {
                resetForm()
                setActiveView("editor")
              }}
              className="h-11 gap-2 bg-[#00712C] px-5 hover:bg-[#006326]"
            >
              <Plus className="h-4 w-4" />
              New post
            </Button>
          ) : (
            <Button type="button" variant="outline" onClick={resetForm} className="h-11">
              Cancel editing
            </Button>
          )}
        </header>

      {activeView === "posts" && (
        <section className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "Total posts", value: blogPosts.length, note: "Across all categories", Icon: FileText },
              { label: "Published", value: publishedCount, note: "Live on your website", Icon: Eye },
              { label: "Drafts", value: draftCount, note: "Not visible to visitors", Icon: Clock3 },
            ].map(({ label, value, note, Icon }) => (
              <Card key={label} className="border-neutral-200 bg-white shadow-sm">
                <CardContent className="flex items-start justify-between p-5">
                  <div>
                    <p className="text-sm font-medium text-neutral-500">{label}</p>
                    <p className="mt-2 text-3xl font-semibold tracking-tight text-neutral-950">{value}</p>
                    <p className="mt-1 text-xs text-neutral-500">{note}</p>
                  </div>
                  <div className="rounded-xl bg-green-50 p-2.5 text-[#00712C]">
                    <Icon className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-neutral-200 bg-white shadow-sm">
            <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <Input
                  aria-label="Search blog posts"
                  placeholder="Search title, excerpt, or category..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  className="h-10 border-neutral-200 pl-9"
                />
              </div>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span className="text-sm text-neutral-500">
                  {filteredBlogPosts.length} {filteredBlogPosts.length === 1 ? "post" : "posts"}
                </span>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="drafts">Drafts</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </section>
      )}

      {activeView === "editor" && (
        <>
          <div className="flex flex-col gap-2 border-b border-neutral-200 pb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400">
              {isEditing ? "Edit article" : "New article"}
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-neutral-900">
              {isEditing ? formData.title || "Untitled post" : "Start with a story"}
            </h2>
          </div>

      {/* Create/Edit Form */}
      <Card className="border-neutral-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl md:text-2xl">{isEditing ? "Edit Blog Post" : "Create New Blog Post"}</CardTitle>
          <CardDescription className="text-sm">
            {isEditing ? "Update the blog post details below" : "Fill in the details to create a new blog post"}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.8fr)]">
              <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter blog post title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input
                  id="slug"
                  name="slug"
                  value={formData.slug}
                  onChange={handleInputChange}
                  required
                  placeholder="blog-post-slug"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="excerpt">Excerpt *</Label>
              <Textarea
                id="excerpt"
                name="excerpt"
                value={formData.excerpt}
                onChange={handleInputChange}
                required
                placeholder="Brief description of the blog post"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Content *</Label>

              {/* Formatting Toolbar */}
              <div className="flex gap-2 p-2 bg-neutral-50 border rounded-md">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={insertHeader}
                  title="Insert Highlighted Header"
                  className="flex items-center gap-2"
                >
                  <Heading2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Add Header</span>
                </Button>

                <div className="relative">
                  <Input
                    type="file"
                    id="contentImageUpload"
                    accept="image/*"
                    onChange={handleContentImageUpload}
                    disabled={uploadingContentImage}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById("contentImageUpload")?.click()}
                    disabled={uploadingContentImage}
                    title="Upload and Insert Image"
                    className="flex items-center gap-2"
                  >
                    <ImageIcon className="h-4 w-4" />
                    <span className="hidden sm:inline">
                      {uploadingContentImage ? "Uploading..." : "Add Image"}
                    </span>
                  </Button>
                </div>
              </div>

              <Textarea
                id="content"
                name="content"
                value={formData.content}
                onChange={handleInputChange}
                required
                placeholder="Write your article content here..."
                rows={18}
                className="min-h-[360px] resize-y text-sm leading-7"
              />
              <div className="space-y-1 rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-xs text-neutral-500">
                <p className="font-medium text-neutral-700">Writing tips</p>
                <ul className="space-y-1">
                  <li><code className="rounded bg-white px-1.5 py-0.5 text-neutral-700">## Heading</code> adds a section heading.</li>
                  <li><code className="rounded bg-white px-1.5 py-0.5 text-neutral-700">![Image](url)</code> embeds an image in the article.</li>
                  <li>Use the buttons above to easily insert headers and images</li>
                  <li>Line breaks will be preserved automatically</li>
                </ul>
              </div>
            </div>
              </div>

              <aside className="space-y-5">
            <div className="space-y-3 rounded-xl border border-neutral-200 p-4">
              <Label>Image *</Label>
              <div className="space-y-3">
                {/* Image Preview */}
                {imagePreview && (
                  <div className="relative">
                    <div className="relative h-48 w-full rounded-lg overflow-hidden border">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={clearImage}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                {/* Upload Button */}
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Input
                      type="file"
                      id="imageUpload"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => document.getElementById("imageUpload")?.click()}
                      disabled={uploadingImage}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      {uploadingImage ? "Uploading..." : "Upload Image"}
                    </Button>
                  </div>
                </div>

                {/* URL Input */}
                <div className="space-y-1">
                  <Label htmlFor="image" className="text-sm text-neutral-600">Or enter image URL</Label>
                  <Input
                    id="image"
                    name="image"
                    value={formData.image}
                    onChange={handleInputChange}
                    required
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <p className="text-xs text-neutral-500">
                  Upload an image (max 5MB) or provide a URL. Supported formats: JPG, PNG, GIF, WebP
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <div className="flex gap-2">
                  <Select 
                    value={formData.category} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TRENDS">TRENDS</SelectItem>
                      <SelectItem value="GUIDES">GUIDES</SelectItem>
                      <SelectItem value="NEWS">NEWS</SelectItem>
                      <SelectItem value="BLOG">GENERAL BLOG</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="author">Author</Label>
                <Input
                  id="author"
                  name="author"
                  value={formData.author}
                  onChange={handleInputChange}
                  placeholder="BLOGUSER"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="publishedAt">Publish Date (Optional)</Label>
              <Input
                type="date"
                id="publishedAt"
                name="publishedAt"
                value={formData.publishedAt}
                onChange={handleInputChange}
                placeholder="Select publish date"
              />
              <p className="text-sm text-neutral-500">
                Leave empty to use current date when publishing. This date will be shown on the blog post.
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="published"
                checked={formData.published}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, published: checked }))
                }
              />
              <Label htmlFor="published">Publish immediately</Label>
            </div>
              </aside>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
              <Button type="submit" disabled={loading || uploadingImage || uploadingContentImage} className="w-full sm:w-auto bg-[#00712C] hover:bg-[#006326]">
                {loading ? "Saving..." : isEditing ? "Save changes" : "Create post"}
              </Button>
              <Button type="button" variant="outline" onClick={resetForm} className="w-full sm:w-auto">
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
        </>
      )}

      {activeView === "posts" && (
      <Card className="border-neutral-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Your posts</CardTitle>
          <CardDescription>Manage drafts and published stories.</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredBlogPosts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-6 py-14 text-center">
              <FileText className="mx-auto h-9 w-9 text-neutral-300" />
              <h3 className="mt-4 font-medium text-neutral-900">
                {blogPosts.length === 0 ? "No posts yet" : "No matching posts"}
              </h3>
              <p className="mt-1 text-sm text-neutral-500">
                {blogPosts.length === 0
                  ? "Create your first post to start building your stories."
                  : "Try another search or status filter."}
              </p>
              {blogPosts.length === 0 && (
                <Button
                  onClick={() => {
                    resetForm()
                    setActiveView("editor")
                  }}
                  className="mt-5 gap-2 bg-[#00712C] hover:bg-[#006326]"
                >
                  <Plus className="h-4 w-4" />
                  Create a post
                </Button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {filteredBlogPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-lg bg-neutral-100 sm:h-24 sm:w-36">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-neutral-600">
                          {post.category}
                        </span>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          post.published ? "bg-green-50 text-[#00712C]" : "bg-amber-50 text-amber-700"
                        }`}>
                          {post.published ? "Published" : "Draft"}
                        </span>
                      </div>
                      <h3 className="truncate text-base font-semibold text-neutral-900">{post.title}</h3>
                      <p className="mt-1 line-clamp-2 text-sm text-neutral-500">{post.excerpt}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-400">
                        <span className="truncate">/{post.slug}</span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5" />
                          {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(`/blog/${post.slug}`, "_blank")}
                      aria-label={`Preview ${post.title}`}
                      className="h-9 w-9 p-0"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(post)}
                      aria-label={`Edit ${post.title}`}
                      className="h-9 w-9 p-0"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        setPostToDelete(post.id)
                        setDeleteDialogOpen(true)
                      }}
                      aria-label={`Delete ${post.title}`}
                      className="h-9 w-9 p-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="max-w-[90%] sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg md:text-xl">Are you sure?</AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              This action cannot be undone. This will permanently delete the blog post.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel onClick={() => setPostToDelete(null)} className="w-full sm:w-auto">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 w-full sm:w-auto">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      </div>
    </div>
  )
}
