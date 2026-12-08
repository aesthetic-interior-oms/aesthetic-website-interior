import type { Metadata } from "next"
import { isAdminAuthenticated } from "@/lib/admin-auth"
import { getWebsiteTeamMembers } from "@/lib/website-team"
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
      <main className="min-h-screen bg-[#faf9f6] pt-24 pb-16">
        <AdminLoginForm />
      </main>
    )
  }

  const members = await getWebsiteTeamMembers({ includeDrafts: true })

  return (
    <main className="min-h-screen bg-[#faf9f6] pt-20 pb-16">
      <AdminDashboard initialMembers={members} />
    </main>
  )
}
