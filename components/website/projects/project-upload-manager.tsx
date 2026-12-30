"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowLeft,
  Calendar,
  Check,
  Compass,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react"
import { toast } from "sonner"
import type {
  ProjectCadDrawing,
  ProjectCategory,
  ProjectTimeline,
  WebsiteProject,
} from "@/lib/website-projects"
import type { WebsiteTeamMember } from "@/lib/website-team"
import { Button } from "@/components/ui/button"

interface ProjectUploadManagerProps {
  initialProjects: WebsiteProject[]
  teamMembers: WebsiteTeamMember[]
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

function resizeImageToDataUrl(file: File, maxSize = 1400, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error("Failed to read file"))
    reader.onload = () => {
      const img = new window.Image()
      img.onerror = () => reject(new Error("Invalid image file"))
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))

        const canvas = document.createElement("canvas")
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext("2d")
        if (!ctx) {
          reject(new Error("Canvas not supported"))
          return
        }
        ctx.drawImage(img, 0, 0, width, height)

        const webp = canvas.toDataURL("image/webp", quality)
        if (webp.startsWith("data:image/webp")) {
          resolve(webp)
        } else {
          resolve(canvas.toDataURL("image/jpeg", quality))
        }
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

async function uploadToVercelBlob(file: File, folder: string): Promise<string> {
  const formData = new FormData()
  formData.append("file", file)
  formData.append("folder", folder)

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  })
  const json = await res.json()
  if (res.status === 503 && json.code === "BLOB_NOT_CONFIGURED") {
    return resizeImageToDataUrl(file, folder.includes("cad") ? 1800 : 1400, 0.82)
  }
  if (!res.ok || !json.success || !json.url) {
    throw new Error(json.error || "Failed to upload image")
  }
  return json.url as string
}

export function ProjectUploadManager({
  initialProjects,
  teamMembers,
}: ProjectUploadManagerProps) {
  const [projects, setProjects] = useState<WebsiteProject[]>(initialProjects)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [slugTouched, setSlugTouched] = useState(false)

  // Core info
  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState("")
  const [category, setCategory] = useState<ProjectCategory>("residential")
  const [type, setType] = useState("")
  const [location, setLocation] = useState("")
  const [sqft, setSqft] = useState("")
  const [duration, setDuration] = useState("")
  const [ownerName, setOwnerName] = useState("")
  const [style, setStyle] = useState("")
  const [completionYear, setCompletionYear] = useState("")
  const [highlightsInput, setHighlightsInput] = useState("")

  // Descriptions
  const [description, setDescription] = useState("")
  const [details, setDetails] = useState("")

  // Media
  const [bannerImage, setBannerImage] = useState("")
  const [images, setImages] = useState<string[]>([])
  const [cadDrawings, setCadDrawings] = useState<ProjectCadDrawing[]>([])

  // Timeline
  const [timeline, setTimeline] = useState<ProjectTimeline>({
    agreementAt: "",
    startedAt: "",
    sixtyPercentAt: "",
    finishedAt: "",
    handedOverAt: "",
  })

  // Team
  const [teamName, setTeamName] = useState("")
  const [teamMemberIds, setTeamMemberIds] = useState<string[]>([])

  // Meta
  const [sortOrder, setSortOrder] = useState<number>(initialProjects.length + 1)
  const [isPublished, setIsPublished] = useState(true)

  // Loading states
  const [isUploadingBanner, setIsUploadingBanner] = useState(false)
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false)
  const [isUploadingCad, setIsUploadingCad] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  const [photoUrlInput, setPhotoUrlInput] = useState("")
  const [cadUrlInput, setCadUrlInput] = useState("")

  const bannerInputRef = useRef<HTMLInputElement>(null)
  const photosInputRef = useRef<HTMLInputElement>(null)
  const cadInputRef = useRef<HTMLInputElement>(null)

  const resetForm = (nextOrder = projects.length + 1) => {
    setEditingId(null)
    setSlugTouched(false)
    setTitle("")
    setSlug("")
    setCategory("residential")
    setType("")
    setLocation("")
    setSqft("")
    setDuration("")
    setOwnerName("")
    setStyle("")
    setCompletionYear("")
    setHighlightsInput("")
    setDescription("")
    setDetails("")
    setBannerImage("")
    setImages([])
    setCadDrawings([])
    setTimeline({
      agreementAt: "",
      startedAt: "",
      sixtyPercentAt: "",
      finishedAt: "",
      handedOverAt: "",
    })
    setTeamName("")
    setTeamMemberIds([])
    setSortOrder(nextOrder)
    setIsPublished(true)
    setPhotoUrlInput("")
    setCadUrlInput("")
    if (bannerInputRef.current) bannerInputRef.current.value = ""
    if (photosInputRef.current) photosInputRef.current.value = ""
    if (cadInputRef.current) cadInputRef.current.value = ""
  }

  const handleTitleChange = (value: string) => {
    setTitle(value)
    if (!editingId && !slugTouched) {
      setSlug(slugify(value))
    }
  }

  const handleBannerUpload = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.")
      return
    }
    setIsUploadingBanner(true)
    try {
      const url = await uploadToVercelBlob(file, "projects/banners")
      setBannerImage(url)
      toast.success("Banner uploaded to Vercel Blob")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Banner upload failed")
    } finally {
      setIsUploadingBanner(false)
      if (bannerInputRef.current) bannerInputRef.current.value = ""
    }
  }

  const handlePhotosUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"))
    if (files.length === 0) {
      toast.error("Please select valid image files.")
      return
    }

    setIsUploadingPhotos(true)
    try {
      const uploadedUrls = await Promise.all(
        files.map((file) => uploadToVercelBlob(file, "projects/photos"))
      )
      setImages((prev) => [...prev, ...uploadedUrls])
      toast.success(`Uploaded ${uploadedUrls.length} photo(s) to Vercel Blob`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Photo upload failed")
    } finally {
      setIsUploadingPhotos(false)
      if (photosInputRef.current) photosInputRef.current.value = ""
    }
  }

  const handleCadUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"))
    if (files.length === 0) {
      toast.error("Please select valid CAD drawing image files (PNG, JPG, WebP, SVG).")
      return
    }

    setIsUploadingCad(true)
    try {
      const uploaded = await Promise.all(
        files.map(async (file) => {
          const url = await uploadToVercelBlob(file, "projects/cad")
          const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ")
          return { url, title: cleanName }
        })
      )
      setCadDrawings((prev) => [...prev, ...uploaded])
      toast.success(`Uploaded ${uploaded.length} CAD drawing(s) to Vercel Blob`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "CAD upload failed")
    } finally {
      setIsUploadingCad(false)
      if (cadInputRef.current) cadInputRef.current.value = ""
    }
  }

  const toggleTeamMember = (memberId: string) => {
    setTeamMemberIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      toast.error("Project name is required.")
      return
    }
    const finalSlug = slugify(slug || title)
    if (!finalSlug) {
      toast.error("Please enter a valid URL slug.")
      return
    }
    if (!bannerImage.trim()) {
      toast.error("Please upload a banner image or paste a banner URL.")
      return
    }
    if (!description.trim()) {
      toast.error("Short description is required.")
      return
    }

    setIsSubmitting(true)
    try {
      const highlights = highlightsInput
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)

      const payload = {
        title: title.trim(),
        slug: finalSlug,
        category,
        type: type.trim() || null,
        location: location.trim() || null,
        sqft: sqft.trim() || null,
        duration: duration.trim() || null,
        ownerName: ownerName.trim() || null,
        style: style.trim() || null,
        completionYear: completionYear.trim() || null,
        highlights,
        bannerImage: bannerImage.trim(),
        images: images.length > 0 ? images : [bannerImage.trim()],
        cadDrawings,
        timeline: {
          agreementAt: timeline.agreementAt || null,
          startedAt: timeline.startedAt || null,
          sixtyPercentAt: timeline.sixtyPercentAt || null,
          finishedAt: timeline.finishedAt || null,
          handedOverAt: timeline.handedOverAt || null,
        },
        teamName: teamName.trim() || null,
        teamMemberIds,
        description: description.trim(),
        details: details.trim() || null,
        sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
        isPublished,
      }

      const url = editingId ? `/api/projects/${editingId}` : "/api/projects"
      const method = editingId ? "PATCH" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const json = await res.json()

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save project")
      }

      const saved: WebsiteProject = json.data
      if (editingId) {
        setProjects((prev) =>
          prev
            .map((p) => (p.id === saved.id ? saved : p))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        )
        toast.success(`Updated "${saved.title}"`)
        resetForm(projects.length + 1)
      } else {
        const nextList = [...projects, saved].sort((a, b) => a.sortOrder - b.sortOrder)
        setProjects(nextList)
        toast.success(`Added "${saved.title}" to portfolio`)
        resetForm(nextList.length + 1)
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save project")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEdit = (project: WebsiteProject) => {
    setEditingId(project.id)
    setSlugTouched(true)
    setTitle(project.title)
    setSlug(project.slug)
    setCategory(project.category)
    setType(project.type || "")
    setLocation(project.location || "")
    setSqft(project.sqft || "")
    setDuration(project.duration || "")
    setOwnerName(project.ownerName || "")
    setStyle(project.style || "")
    setCompletionYear(project.completionYear || "")
    setHighlightsInput(project.highlights.join(", "))
    setDescription(project.description)
    setDetails(project.details || "")
    setBannerImage(project.bannerImage)
    setImages(project.images)
    setCadDrawings(project.cadDrawings)
    setTimeline({
      agreementAt: project.timeline?.agreementAt || "",
      startedAt: project.timeline?.startedAt || "",
      sixtyPercentAt: project.timeline?.sixtyPercentAt || "",
      finishedAt: project.timeline?.finishedAt || "",
      handedOverAt: project.timeline?.handedOverAt || "",
    })
    setTeamName(project.teamName || "")
    setTeamMemberIds(project.teamMemberIds || [])
    setSortOrder(project.sortOrder)
    setIsPublished(project.isPublished)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleTogglePublished = async (project: WebsiteProject) => {
    setBusyId(project.id)
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !project.isPublished }),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to update status")
      }
      setProjects((prev) => prev.map((p) => (p.id === project.id ? json.data : p)))
      toast.success(json.data.isPublished ? "Published to portfolio" : "Moved to draft")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed")
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (project: WebsiteProject) => {
    if (!confirm(`Delete "${project.title}"? This cannot be undone.`)) return
    setBusyId(project.id)
    try {
      const res = await fetch(`/api/projects/${project.id}`, { method: "DELETE" })
      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to delete project")
      }
      setProjects((prev) => prev.filter((p) => p.id !== project.id))
      if (editingId === project.id) {
        resetForm(projects.length)
      }
      toast.success(`Removed "${project.title}"`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#e7e3d9] shadow-sm mb-3">
            <FolderKanban className="w-4 h-4 text-[#a57c00]" aria-hidden="true" />
            <span className="text-xs font-medium tracking-[0.16em] uppercase text-[#1a3a2f]">
              Portfolio Manager
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-light text-[#1a3a2f]">
            Upload & Showcase Projects
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#4a4a4a]">
            Published projects appear automatically on the{" "}
            <Link href="/" className="text-[#a57c00] underline underline-offset-4">
              Home Portfolio
            </Link>{" "}
            and{" "}
            <Link href="/projects" className="text-[#a57c00] underline underline-offset-4">
              /projects
            </Link>
            .
          </p>
        </div>

        <Link
          href="/projects"
          className="inline-flex items-center gap-2 self-start sm:self-auto px-5 py-2.5 rounded-full bg-white border border-[#e7e3d9] text-sm font-medium text-[#1a3a2f] hover:border-[#a57c00]/50 shadow-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          View /projects
        </Link>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-white border border-[#e7e3d9] shadow-sm p-6 sm:p-8 lg:p-10 mb-14 space-y-10"
      >
        <div className="flex items-center justify-between border-b border-[#f0ede6] pb-4">
          <h2 className="text-xl sm:text-2xl font-serif text-[#1a3a2f]">
            {editingId ? "Edit Project" : "Add New Portfolio Project"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => resetForm()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6a6a6a] hover:text-[#1a3a2f]"
            >
              <X className="w-4 h-4" />
              Cancel Edit
            </button>
          )}
        </div>

        {/* 1. Banner Image */}
        <section className="space-y-4">
          <div>
            <h3 className="text-base font-medium text-[#1a3a2f]">1. Top Banner Image *</h3>
            <p className="text-xs text-[#6a6a6a]">
              Displayed at the very top of the project showcase page and as the portfolio card cover.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-5">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border-2 border-dashed border-[#d8d2c5] bg-[#faf9f6] flex items-center justify-center">
                {bannerImage ? (
                  <>
                    <Image
                      src={bannerImage}
                      alt="Banner preview"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    <button
                      type="button"
                      onClick={() => setBannerImage("")}
                      className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black"
                      title="Remove banner"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <div className="text-center p-4">
                    <Upload className="w-7 h-7 mx-auto text-[#a57c00] mb-1.5" />
                    <p className="text-xs text-[#6a6a6a]">Banner Preview (16:9)</p>
                  </div>
                )}
              </div>
            </div>
            <div className="md:col-span-7 space-y-3">
              <input
                ref={bannerInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleBannerUpload(e.target.files?.[0])}
              />
              <Button
                type="button"
                variant="outline"
                disabled={isUploadingBanner}
                onClick={() => bannerInputRef.current?.click()}
                className="rounded-full border-[#1a3a2f]/30 text-[#1a3a2f] hover:bg-[#1a3a2f] hover:text-white"
              >
                {isUploadingBanner ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading to Vercel Blob...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Banner to Vercel Blob
                  </>
                )}
              </Button>
              <div>
                <label className="block text-xs text-[#6a6a6a] mb-1">Or paste Banner URL</label>
                <input
                  type="text"
                  value={bannerImage}
                  onChange={(e) => setBannerImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-4 py-2.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Project Information */}
        <section className="space-y-4 pt-4 border-t border-[#f0ede6]">
          <h3 className="text-base font-medium text-[#1a3a2f]">2. Project Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#4a4a4a] mb-1.5">
                Project Name *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Gulshan Lakeview Duplex"
                className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-4 py-2.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#4a4a4a] mb-1.5">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  setSlug(slugify(e.target.value))
                }}
                placeholder="gulshan-lakeview-duplex"
                className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-4 py-2.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#4a4a4a] mb-1.5">
                Project Type *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-4 py-2.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              >
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="renovation">Renovation</option>
                <option value="furniture">Furniture</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#4a4a4a] mb-1.5">
                Project Address *
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Road 71, Gulshan 2, Dhaka"
                className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-4 py-2.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#4a4a4a] mb-1.5">
                Square Footage (sqft)
              </label>
              <input
                type="text"
                value={sqft}
                onChange={(e) => setSqft(e.target.value)}
                placeholder="e.g. 3,400"
                className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-4 py-2.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#4a4a4a] mb-1.5">
                Scope / Subtype
              </label>
              <input
                type="text"
                value={type}
                onChange={(e) => setType(e.target.value)}
                placeholder="e.g. Turnkey Residential Interior"
                className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-4 py-2.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#4a4a4a] mb-1.5">
                Client / Owner Name
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-4 py-2.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#4a4a4a] mb-1.5">
                Design Style
              </label>
              <input
                type="text"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                placeholder="e.g. Modern Contemporary"
                className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-4 py-2.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#4a4a4a] mb-1.5">
                Duration / Year
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="4 Months"
                  className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-3 py-2.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
                />
                <input
                  type="text"
                  value={completionYear}
                  onChange={(e) => setCompletionYear(e.target.value)}
                  placeholder="2026"
                  className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-3 py-2.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#4a4a4a] mb-1.5">
              Key Highlights (comma separated)
            </label>
            <input
              type="text"
              value={highlightsInput}
              onChange={(e) => setHighlightsInput(e.target.value)}
              placeholder="e.g. Custom Cabinetry, Smart Lighting, Acoustic Paneling, Italian Marble"
              className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-4 py-2.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
            />
          </div>
        </section>

        {/* 3. Descriptions */}
        <section className="space-y-4 pt-4 border-t border-[#f0ede6]">
          <h3 className="text-base font-medium text-[#1a3a2f]">3. Descriptions</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#4a4a4a] mb-1.5">
                Short Description *
              </label>
              <textarea
                required
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A concise 1–2 sentence overview shown on cards and at the top of the project page."
                className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-4 py-2.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#4a4a4a] mb-1.5">
                Long Description (Design Story & Execution Details)
              </label>
              <textarea
                rows={5}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Describe the client brief, material palette, spatial planning, lighting strategy, and challenges solved..."
                className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-4 py-2.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* 4. Project Photos (Vercel Blob) */}
        <section className="space-y-4 pt-4 border-t border-[#f0ede6]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-medium text-[#1a3a2f]">4. Project Photos</h3>
              <p className="text-xs text-[#6a6a6a]">
                Upload multiple project photos directly to Vercel Blob.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={photosInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handlePhotosUpload(e.target.files)}
              />
              <Button
                type="button"
                variant="outline"
                disabled={isUploadingPhotos}
                onClick={() => photosInputRef.current?.click()}
                className="rounded-full border-[#1a3a2f]/30 text-[#1a3a2f] hover:bg-[#1a3a2f] hover:text-white"
              >
                {isUploadingPhotos ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <ImagePlus className="w-4 h-4 mr-2" />
                    Upload Photos
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={photoUrlInput}
              onChange={(e) => setPhotoUrlInput(e.target.value)}
              placeholder="Or paste an image URL and click Add..."
              className="flex-1 rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-4 py-2 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (!photoUrlInput.trim()) return
                setImages((prev) => [...prev, photoUrlInput.trim()])
                setPhotoUrlInput("")
              }}
              className="rounded-xl"
            >
              Add URL
            </Button>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {images.map((imgUrl, idx) => (
                <div
                  key={`${imgUrl}-${idx}`}
                  className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-[#e7e3d9] bg-[#faf9f6]"
                >
                  <Image
                    src={imgUrl}
                    alt={`Project photo ${idx + 1}`}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center opacity-90 hover:bg-red-600 transition-colors"
                    title="Remove photo"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 5. 2D CAD Drawings */}
        <section className="space-y-4 pt-4 border-t border-[#f0ede6]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-medium text-[#1a3a2f] flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#a57c00]" />
                5. 2D CAD Drawings & Floor Plans
              </h3>
              <p className="text-xs text-[#6a6a6a]">
                Upload multiple 2D CAD drawings so visitors can inspect the project&apos;s planning.
              </p>
            </div>
            <div>
              <input
                ref={cadInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleCadUpload(e.target.files)}
              />
              <Button
                type="button"
                variant="outline"
                disabled={isUploadingCad}
                onClick={() => cadInputRef.current?.click()}
                className="rounded-full border-[#1a3a2f]/30 text-[#1a3a2f] hover:bg-[#1a3a2f] hover:text-white"
              >
                {isUploadingCad ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading CAD...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload 2D CAD Drawings
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={cadUrlInput}
              onChange={(e) => setCadUrlInput(e.target.value)}
              placeholder="Or paste a CAD drawing URL and click Add..."
              className="flex-1 rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-4 py-2 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (!cadUrlInput.trim()) return
                setCadDrawings((prev) => [...prev, { url: cadUrlInput.trim(), title: "" }])
                setCadUrlInput("")
              }}
              className="rounded-xl"
            >
              Add URL
            </Button>
          </div>

          {cadDrawings.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {cadDrawings.map((cad, idx) => (
                <div
                  key={`${cad.url}-${idx}`}
                  className="rounded-xl border border-[#e7e3d9] bg-[#faf9f6] overflow-hidden"
                >
                  <div className="relative aspect-[16/10] bg-white">
                    <Image
                      src={cad.url}
                      alt={cad.title || `CAD Drawing ${idx + 1}`}
                      fill
                      className="object-contain p-2"
                      unoptimized
                    />
                    <button
                      type="button"
                      onClick={() => setCadDrawings((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-2.5 border-t border-[#e7e3d9]">
                    <input
                      type="text"
                      value={cad.title || ""}
                      onChange={(e) =>
                        setCadDrawings((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, title: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Drawing title (e.g. Ground Floor Plan)"
                      className="w-full rounded-lg border border-[#e2ddd2] bg-white px-2.5 py-1.5 text-xs text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 6. Timeline */}
        <section className="space-y-4 pt-4 border-t border-[#f0ede6]">
          <div>
            <h3 className="text-base font-medium text-[#1a3a2f] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#a57c00]" />
              6. Project Timeline
            </h3>
            <p className="text-xs text-[#6a6a6a]">
              Select key milestone dates to display an interactive progress timeline on the project page.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4a4a4a] mb-1.5">
                Agreement Made
              </label>
              <input
                type="date"
                value={timeline.agreementAt || ""}
                onChange={(e) => setTimeline((t) => ({ ...t, agreementAt: e.target.value }))}
                className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-3 py-2 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4a4a4a] mb-1.5">
                Project Started
              </label>
              <input
                type="date"
                value={timeline.startedAt || ""}
                onChange={(e) => setTimeline((t) => ({ ...t, startedAt: e.target.value }))}
                className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-3 py-2 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4a4a4a] mb-1.5">
                60% Completed
              </label>
              <input
                type="date"
                value={timeline.sixtyPercentAt || ""}
                onChange={(e) => setTimeline((t) => ({ ...t, sixtyPercentAt: e.target.value }))}
                className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-3 py-2 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4a4a4a] mb-1.5">
                Work Finished
              </label>
              <input
                type="date"
                value={timeline.finishedAt || ""}
                onChange={(e) => setTimeline((t) => ({ ...t, finishedAt: e.target.value }))}
                className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-3 py-2 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4a4a4a] mb-1.5">
                Handed Over
              </label>
              <input
                type="date"
                value={timeline.handedOverAt || ""}
                onChange={(e) => setTimeline((t) => ({ ...t, handedOverAt: e.target.value }))}
                className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-3 py-2 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* 7. Project Team */}
        <section className="space-y-4 pt-4 border-t border-[#f0ede6]">
          <div>
            <h3 className="text-base font-medium text-[#1a3a2f] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#a57c00]" />
              7. Project Team
            </h3>
            <p className="text-xs text-[#6a6a6a]">
              Name the team and select team members from your existing roster to showcase with their photos.
            </p>
          </div>

          <div className="max-w-md">
            <label className="block text-xs font-medium uppercase tracking-wider text-[#4a4a4a] mb-1.5">
              Team / Studio Unit Name
            </label>
            <input
              type="text"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="e.g. Studio Alpha — Residential Design & Execution"
              className="w-full rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-4 py-2.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
            />
          </div>

          {teamMembers.length === 0 ? (
            <p className="text-xs text-[#6a6a6a] italic">
              No team members found yet. Add team members in the Team Members tab first.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {teamMembers.map((member) => {
                const selected = teamMemberIds.includes(member.id)
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => toggleTeamMember(member.id)}
                    className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all ${
                      selected
                        ? "border-[#1a3a2f] bg-[#1a3a2f]/5 ring-1 ring-[#1a3a2f]"
                        : "border-[#e7e3d9] bg-[#faf9f6] hover:border-[#c5a34a]"
                    }`}
                  >
                    <div className="relative w-11 h-11 rounded-full overflow-hidden shrink-0 border border-[#e7e3d9] bg-white">
                      <Image
                        src={member.image}
                        alt={member.name}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#1a3a2f] truncate">{member.name}</p>
                      <p className="text-xs text-[#6a6a6a] truncate">{member.role}</p>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        selected ? "bg-[#1a3a2f] text-white" : "border border-[#d8d2c5] bg-white"
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </section>

        {/* Submit & Publish */}
        <div className="pt-4 border-t border-[#f0ede6] flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium uppercase tracking-wider text-[#4a4a4a]">
                Display Order:
              </label>
              <input
                type="number"
                min={0}
                max={9999}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                className="w-20 rounded-xl border border-[#e2ddd2] bg-[#faf9f6] px-3 py-1.5 text-sm text-[#1a3a2f] focus:border-[#a57c00] focus:outline-none"
              />
            </div>

            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-[#d8d2c5] accent-[#1a3a2f]"
              />
              <span className="text-sm text-[#1a3a2f] font-medium">
                Publish immediately
              </span>
            </label>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting || isUploadingBanner || isUploadingPhotos || isUploadingCad}
            className="rounded-full bg-[#1a3a2f] hover:bg-[#142d24] text-white px-7 py-5 text-sm font-medium"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving Project...
              </>
            ) : editingId ? (
              "Update Project"
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                Save & Publish Project
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Existing Projects */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-serif text-[#1a3a2f]">
            Portfolio Projects ({projects.length})
          </h2>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#e7e3d9] p-10 text-center">
            <p className="text-[#4a4a4a] text-sm">
              No projects uploaded yet. Use the form above to add your first portfolio project.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => {
              const isBusy = busyId === project.id
              return (
                <div
                  key={project.id}
                  className="rounded-2xl bg-white border border-[#e7e3d9] overflow-hidden shadow-sm flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-[#f5f4f0]">
                    <Image
                      src={project.bannerImage}
                      alt={project.title}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-medium uppercase tracking-wider bg-black/70 text-white">
                        {project.category}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium ${
                          project.isPublished
                            ? "bg-emerald-700 text-white"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {project.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="text-lg font-serif text-[#1a3a2f] line-clamp-1">
                      {project.title}
                    </h3>
                    {project.location && (
                      <p className="text-xs text-[#6a6a6a] mt-0.5 line-clamp-1">
                        {project.location}
                      </p>
                    )}
                    <p className="text-xs text-[#4a4a4a] mt-2 line-clamp-2 flex-1">
                      {project.description}
                    </p>

                    <div className="mt-3 pt-3 border-t border-[#f0ede6] flex items-center justify-between text-[11px] text-[#6a6a6a]">
                      <span>{project.images.length} photos</span>
                      <span>{project.cadDrawings.length} CAD plans</span>
                      <span>{project.teamMemberIds.length} team</span>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(project)}
                        disabled={isBusy}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#e2ddd2] text-xs font-medium text-[#1a3a2f] hover:border-[#a57c00]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>

                      <Link
                        href={`/projects/${project.slug}`}
                        target="_blank"
                        className="inline-flex items-center justify-center p-2 rounded-xl border border-[#e2ddd2] text-[#1a3a2f] hover:border-[#a57c00]"
                        title="View project page"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleTogglePublished(project)}
                        disabled={isBusy}
                        className="inline-flex items-center justify-center p-2 rounded-xl border border-[#e2ddd2] text-[#1a3a2f] hover:border-[#a57c00]"
                        title={project.isPublished ? "Move to draft" : "Publish"}
                      >
                        {project.isPublished ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(project)}
                        disabled={isBusy}
                        className="inline-flex items-center justify-center p-2 rounded-xl border border-[#e2ddd2] text-red-600 hover:bg-red-50"
                        title="Delete project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
