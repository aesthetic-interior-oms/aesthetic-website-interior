import type { Metadata } from "next"
import { isAdminAuthenticated } from "@/lib/admin-auth"
import { getWebsiteTeamMembers } from "@/lib/website-team"
import { getWebsiteProjects } from "@/lib/website-projects"
import { AdminDashboard } from "@/components/website/admin/admin-dashboard"
import { AdminLoginForm } from "@/components/website/admin/admin-login-form"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Admin | Aesthetic Interior Studio",
  description: "Admin content manager for Aesthetic Interior Studio.",
  robots: {
    index: false,
    follow: false,
  },
}

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated()

  if (!authenticated) {
    return (
      <main className="min-h-screen bg-[#faf9f6] flex items-center justify-center py-12">
        <AdminLoginForm />
      </main>
    )
  }

  const [members, projects] = await Promise.all([
    getWebsiteTeamMembers({ includeDrafts: true }),
    getWebsiteProjects({ includeDrafts: true }),
  ])

  return (
    <main className="min-h-screen bg-[#faf9f6] pb-16">
      <AdminDashboard initialMembers={members} initialProjects={projects} />
    </main>
  )
}
