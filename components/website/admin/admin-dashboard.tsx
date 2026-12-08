"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { FolderKanban, LogOut, Users } from "lucide-react"
import { toast } from "sonner"
import type { WebsiteTeamMember } from "@/lib/website-team"
import { TeamUploadManager } from "@/components/website/about/team-upload-manager"

interface AdminDashboardProps {
  initialMembers: WebsiteTeamMember[]
}

export function AdminDashboard({ initialMembers }: AdminDashboardProps) {
  const router = useRouter()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await fetch("/api/admin/logout", { method: "POST" })
      toast.success("Signed out")
      router.refresh()
    } catch {
      toast.error("Failed to sign out")
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div>
      {/* Admin Navigation Bar */}
      <div className="border-b border-[#e7e3d9] bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1a3a2f] text-white text-xs font-medium tracking-wide">
              <Users className="w-3.5 h-3.5 text-[#c5a34a]" />
              Team Members
            </span>
            <span
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f5f4f0] border border-[#e7e3d9] text-xs font-medium text-[#6a6a6a]"
              title="Ready for additional content sections"
            >
              <FolderKanban className="w-3.5 h-3.5" />
              More Sections Soon
            </span>
          </div>

          <button
            type="button"
            disabled={isLoggingOut}
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#e7e3d9] bg-white text-xs font-medium text-[#4a4a4a] hover:text-red-600 hover:border-red-200 transition-colors disabled:opacity-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            {isLoggingOut ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      </div>

      {/* Team Upload Section */}
      <TeamUploadManager initialMembers={initialMembers} />
    </div>
  )
}
