"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react"
import { toast } from "sonner"
import type { WebsiteTeamMember } from "@/lib/website-team"
import { Button } from "@/components/ui/button"

interface TeamUploadManagerProps {
  initialMembers: WebsiteTeamMember[]
}

function resizeImageToDataUrl(file: File, maxSize = 600, quality = 0.85): Promise<string> {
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

export function TeamUploadManager({ initialMembers }: TeamUploadManagerProps) {
  const [members, setMembers] = useState<WebsiteTeamMember[]>(initialMembers)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [role, setRole] = useState("")
  const [image, setImage] = useState("")
  const [specialty, setSpecialty] = useState("")
  const [quote, setQuote] = useState("")
  const [sortOrder, setSortOrder] = useState<number>(initialMembers.length + 1)
  const [isPublished, setIsPublished] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isProcessingImage, setIsProcessingImage] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const resetForm = (nextOrder = members.length + 1) => {
    setEditingId(null)
    setName("")
    setRole("")
    setImage("")
    setSpecialty("")
    setQuote("")
    setSortOrder(nextOrder)
    setIsPublished(true)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (JPG, PNG, or WebP).")
      return
    }
    setIsProcessingImage(true)
    try {
      const dataUrl = await resizeImageToDataUrl(file)
      setImage(dataUrl)
      toast.success("Photo ready for upload")
    } catch {
      toast.error("Could not process image. Try another file.")
    } finally {
      setIsProcessingImage(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!image.trim()) {
      toast.error("Please upload a team photo or paste an image URL.")
      return
    }
    if (!name.trim() || !role.trim()) {
      toast.error("Name and Designation are required.")
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        name: name.trim(),
        role: role.trim(),
        image: image.trim(),
        specialty: specialty.trim() || null,
        quote: quote.trim() || null,
        sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
        isPublished,
      }

      const url = editingId ? `/api/team/${editingId}` : "/api/team"
      const method = editingId ? "PATCH" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const json = await res.json()

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save team member")
      }

      const saved: WebsiteTeamMember = json.data
      if (editingId) {
        setMembers((prev) =>
          prev
            .map((m) => (m.id === saved.id ? saved : m))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        )
        toast.success(`Updated ${saved.name}`)
        resetForm(members.length + 1)
      } else {
        const nextList = [...members, saved].sort((a, b) => a.sortOrder - b.sortOrder)
        setMembers(nextList)
        toast.success(`Added ${saved.name} to team`)
        resetForm(nextList.length + 1)
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEdit = (member: WebsiteTeamMember) => {
    setEditingId(member.id)
    setName(member.name)
    setRole(member.role)
    setImage(member.image)
    setSpecialty(member.specialty || "")
    setQuote(member.quote || "")
    setSortOrder(member.sortOrder)
    setIsPublished(member.isPublished)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleTogglePublished = async (member: WebsiteTeamMember) => {
    setBusyId(member.id)
    try {
      const res = await fetch(`/api/team/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !member.isPublished }),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to update status")
      }
      setMembers((prev) => prev.map((m) => (m.id === member.id ? json.data : m)))
      toast.success(json.data.isPublished ? "Published on /about" : "Moved to draft")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed")
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (member: WebsiteTeamMember) => {
    setBusyId(member.id)
    try {
      const res = await fetch(`/api/team/${member.id}`, { method: "DELETE" })
      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to delete member")
      }
      setMembers((prev) => prev.filter((m) => m.id !== member.id))
      if (editingId === member.id) {
        resetForm(members.length)
      }
      toast.success(`Removed ${member.name}`)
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
            <Users className="w-4 h-4 text-[#a57c00]" aria-hidden="true" />
            <span className="text-xs font-medium tracking-[0.16em] uppercase text-[#1a3a2f]">
              Team Manager
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-light text-[#1a3a2f]">
            Upload Team Members
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#4a4a4a]">
            Add a team photo, name, and designation. Published members appear automatically on{" "}
            <Link href="/about#our-team" className="text-[#a57c00] underline underline-offset-4">
              /about
            </Link>
            .
          </p>
        </div>

        <Link
          href="/about#our-team"
          className="inline-flex items-center gap-2 self-start sm:self-auto px-5 py-2.5 rounded-full bg-white border border-[#e7e3d9] text-sm font-medium text-[#1a3a2f] hover:border-[#a57c00]/50 shadow-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          View /about Team
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8 items-start">
        {/* Upload Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white border border-[#e7e3d9] p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[#1a3a2f]">
              {editingId ? "Edit Team Member" : "Add New Member"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => resetForm()}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#6a6a6a] hover:text-[#1a3a2f]"
              >
                <X className="w-3.5 h-3.5" />
                Cancel Edit
              </button>
            )}
          </div>

          {/* Photo Upload */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-[#1a3a2f]">
              Team Photo <span className="text-[#a57c00]">*</span>
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-[#f5f4f0] ring-1 ring-[#e7e3d9] bg-[#f5f4f0] shrink-0 flex items-center justify-center">
                {image ? (
                  <Image
                    src={image}
                    alt="Team member preview"
                    fill
                    sizes="96px"
                    className="object-cover object-top"
                  />
                ) : (
                  <Users className="w-8 h-8 text-[#9a968c]" />
                )}
              </div>

              <div className="flex-1 w-full space-y-2.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e.target.files?.[0])}
                  className="hidden"
                  id="team-photo-input"
                />
                <label
                  htmlFor="team-photo-input"
                  className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-2xl border border-dashed border-[#c9c3b4] bg-[#faf9f6] hover:border-[#a57c00] cursor-pointer text-sm font-medium text-[#1a3a2f] transition-colors"
                >
                  {isProcessingImage ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#a57c00]" />
                      Processing photo...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 text-[#a57c00]" />
                      {image ? "Change Photo" : "Upload Photo (JPG, PNG, WebP)"}
                    </>
                  )}
                </label>

                <input
                  type="text"
                  value={image.startsWith("data:") ? "" : image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="Or paste image URL (e.g. https://... or /user/User1.jpg)"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#e7e3d9] bg-white text-xs text-[#1a3a2f] placeholder:text-[#8c887d] focus:outline-none focus:border-[#a57c00]"
                />
              </div>
            </div>
          </div>

          {/* Name & Designation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="member-name" className="block text-sm font-medium text-[#1a3a2f]">
                Name <span className="text-[#a57c00]">*</span>
              </label>
              <input
                id="member-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Jannatul Ferdous Urmi"
                className="w-full px-4 py-2.5 rounded-xl border border-[#e7e3d9] bg-[#faf9f6] text-sm text-[#1a3a2f] placeholder:text-[#8c887d] focus:outline-none focus:border-[#a57c00]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="member-role" className="block text-sm font-medium text-[#1a3a2f]">
                Designation <span className="text-[#a57c00]">*</span>
              </label>
              <input
                id="member-role"
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Senior Architect"
                className="w-full px-4 py-2.5 rounded-xl border border-[#e7e3d9] bg-[#faf9f6] text-sm text-[#1a3a2f] placeholder:text-[#8c887d] focus:outline-none focus:border-[#a57c00]"
              />
            </div>
          </div>

          {/* Department & Sort Order */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="member-dept" className="block text-sm font-medium text-[#1a3a2f]">
                Department <span className="text-xs text-[#6a6a6a]">(Optional filter tag)</span>
              </label>
              <input
                id="member-dept"
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="e.g. Leadership, Architecture, Execution"
                className="w-full px-4 py-2.5 rounded-xl border border-[#e7e3d9] bg-[#faf9f6] text-sm text-[#1a3a2f] placeholder:text-[#8c887d] focus:outline-none focus:border-[#a57c00]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="member-order" className="block text-sm font-medium text-[#1a3a2f]">
                Display Order
              </label>
              <input
                id="member-order"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#e7e3d9] bg-[#faf9f6] text-sm text-[#1a3a2f] focus:outline-none focus:border-[#a57c00]"
              />
            </div>
          </div>

          {/* Quote */}
          <div className="space-y-1.5">
            <label htmlFor="member-quote" className="block text-sm font-medium text-[#1a3a2f]">
              Short Bio / Quote <span className="text-xs text-[#6a6a6a]">(Optional)</span>
            </label>
            <textarea
              id="member-quote"
              rows={2}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="Shown when a visitor clicks on this team member's card..."
              className="w-full px-4 py-2.5 rounded-xl border border-[#e7e3d9] bg-[#faf9f6] text-sm text-[#1a3a2f] placeholder:text-[#8c887d] focus:outline-none focus:border-[#a57c00]"
            />
          </div>

          {/* Publish Checkbox & Submit */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <label className="inline-flex items-center gap-2.5 text-sm text-[#1a3a2f] cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="w-4 h-4 rounded border-[#c9c3b4] accent-[#1a3a2f]"
              />
              Publish immediately on /about
            </label>

            <Button
              type="submit"
              disabled={isSubmitting || isProcessingImage}
              className="rounded-full bg-[#1a3a2f] hover:bg-[#234d3f] text-white px-7 py-2.5 h-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : editingId ? (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Save Changes
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Team Member
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Live Database List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[#1a3a2f]">
              Saved in Database ({members.length})
            </h2>
          </div>

          {members.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#e7e3d9] p-8 text-center text-sm text-[#6a6a6a]">
              No team members in the database yet. Add your first team member on the left — once
              published, it will replace the default fallback list on{" "}
              <span className="font-medium text-[#1a3a2f]">/about</span>.
            </div>
          ) : (
            <div className="space-y-3">
              {members.map((member) => {
                const isBusy = busyId === member.id
                return (
                  <div
                    key={member.id}
                    className="rounded-full bg-white border border-[#e7e3d9] p-2.5 pr-4 flex items-center justify-between gap-3 shadow-sm"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative w-14 h-14 rounded-full overflow-hidden border border-[#e7e3d9] bg-[#e9e6dd] shrink-0">
                        <Image
                          src={member.image || "/placeholder.svg"}
                          alt={member.name}
                          fill
                          sizes="56px"
                          className="object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-serif text-base sm:text-lg text-[#1a3a2f] truncate">
                            {member.name}
                          </h3>
                          {!member.isPublished && (
                            <span className="px-2 py-0.5 rounded-full bg-[#f5f4f0] text-[10px] uppercase tracking-wider text-[#6a6a6a]">
                              Draft
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-[#6a6a6a] truncate">
                          {member.role}
                          {member.specialty ? ` · ${member.specialty}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleTogglePublished(member)}
                        title={member.isPublished ? "Hide from /about" : "Publish on /about"}
                        className="w-8 h-8 rounded-full bg-[#faf9f6] border border-[#e7e3d9] inline-flex items-center justify-center text-[#5c5c5c] hover:text-[#1a3a2f] disabled:opacity-50"
                      >
                        {member.isPublished ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleEdit(member)}
                        title="Edit member"
                        className="w-8 h-8 rounded-full bg-[#faf9f6] border border-[#e7e3d9] inline-flex items-center justify-center text-[#5c5c5c] hover:text-[#a57c00] disabled:opacity-50"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(member)}
                        title="Delete member"
                        className="w-8 h-8 rounded-full bg-[#faf9f6] border border-[#e7e3d9] inline-flex items-center justify-center text-[#5c5c5c] hover:text-red-600 disabled:opacity-50"
                      >
                        {isBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
