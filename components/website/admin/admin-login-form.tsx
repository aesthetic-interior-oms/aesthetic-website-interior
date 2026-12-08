"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Lock, Mail } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

export function AdminLoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      toast.error("Please enter both email and password.")
      return
    }

    setIsLoading(true)
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const json = await res.json()

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Invalid credentials")
      }

      toast.success("Signed in to Admin")
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign in failed")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
      <div className="rounded-3xl bg-white border border-[#e7e3d9] p-7 sm:p-10 shadow-sm">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 rounded-full bg-[#f5f4f0] border border-[#e7e3d9] flex items-center justify-center mb-4">
            <Lock className="w-5 h-5 text-[#a57c00]" aria-hidden="true" />
          </div>
          <span className="text-xs font-medium tracking-[0.18em] uppercase text-[#a57c00]">
            Aesthetic Interior Studio
          </span>
          <h1 className="mt-2 font-serif text-3xl font-light text-[#1a3a2f]">
            Admin Sign In
          </h1>
          <p className="mt-2 text-sm text-[#6a6a6a]">
            Sign in to upload and manage studio content.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="block text-sm font-medium text-[#1a3a2f]">
              Email / Username
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#8c887d] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-email"
                type="text"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aestheticinteriorstudio"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#e7e3d9] bg-[#faf9f6] text-sm text-[#1a3a2f] placeholder:text-[#8c887d] focus:outline-none focus:border-[#a57c00]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="block text-sm font-medium text-[#1a3a2f]">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8c887d] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#e7e3d9] bg-[#faf9f6] text-sm text-[#1a3a2f] placeholder:text-[#8c887d] focus:outline-none focus:border-[#a57c00]"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-full bg-[#1a3a2f] hover:bg-[#234d3f] text-white py-2.5 h-auto mt-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>
      </div>
    </div>
  )
}
