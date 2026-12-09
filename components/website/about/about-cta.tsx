"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export function AboutCTA() {
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-in", "fade-in", "zoom-in-95")
            entry.target.classList.remove("opacity-0")
          }
        })
      },
      { threshold: 0.25 },
    )

    if (contentRef.current) {
      observer.observe(contentRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <section className="py-24 bg-white relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
        <div
          ref={contentRef}
          className="duration-700 relative w-full overflow-hidden rounded-[24px] text-[#FFFDF8]"
          style={{
            background: "linear-gradient(145deg, #9E7318 0%, #845D0C 50%, #684606 100%)",
            boxShadow:
              "inset 0 1px 0 rgba(255, 245, 220, 0.28), 0 24px 60px -20px rgba(74, 50, 5, 0.35)",
          }}
        >
          {/* Interior architecture wireframe background */}
          <svg
            viewBox="0 0 1120 420"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="absolute inset-0 h-full w-full pointer-events-none"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {/* Perspective room floor & ceiling hairlines */}
            <line x1="0" y1="365" x2="1120" y2="365" stroke="#FFF8E6" strokeOpacity="0.14" strokeWidth="1" />
            <line x1="0" y1="54" x2="1120" y2="54" stroke="#FFF8E6" strokeOpacity="0.10" strokeWidth="1" />

            {/* Left: Architectural arched doorway & pendant lamp wireframe */}
            <path
              d="M84 365V188C84 134.981 126.981 92 180 92C233.019 92 276 134.981 276 188V365"
              stroke="#FFF8E6"
              strokeOpacity="0.18"
              strokeWidth="1.2"
            />
            <path
              d="M104 365V192C104 150.026 138.026 116 180 116C221.974 116 256 150.026 256 192V365"
              stroke="#FFF8E6"
              strokeOpacity="0.10"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            {/* Minimal pendant lamp */}
            <line x1="334" y1="0" x2="334" y2="112" stroke="#FFF8E6" strokeOpacity="0.18" strokeWidth="1" />
            <path
              d="M308 134C308 120.745 319.641 110 334 110C348.359 110 360 120.745 360 134H308Z"
              stroke="#FFF8E6"
              strokeOpacity="0.20"
              strokeWidth="1.2"
            />

            {/* Right: Minimalist tall window & lounge chair wireframe */}
            <rect
              x="856"
              y="88"
              width="168"
              height="214"
              rx="2"
              stroke="#FFF8E6"
              strokeOpacity="0.16"
              strokeWidth="1.2"
            />
            <line x1="940" y1="88" x2="940" y2="302" stroke="#FFF8E6" strokeOpacity="0.12" strokeWidth="1" />
            <line x1="856" y1="195" x2="1024" y2="195" stroke="#FFF8E6" strokeOpacity="0.12" strokeWidth="1" />

            {/* Minimalist armchair silhouette */}
            <path
              d="M786 365V312C786 303.163 793.163 296 802 296H870C878.837 296 886 303.163 886 312V365"
              stroke="#FFF8E6"
              strokeOpacity="0.18"
              strokeWidth="1.2"
            />
            <path
              d="M802 296V272C802 265.373 807.373 260 814 260H858C864.627 260 870 265.373 870 272V296"
              stroke="#FFF8E6"
              strokeOpacity="0.15"
              strokeWidth="1"
            />
            <line x1="786" y1="334" x2="886" y2="334" stroke="#FFF8E6" strokeOpacity="0.14" strokeWidth="1" />
          </svg>

          {/* Soft sunlit radial glow behind centered copy */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 65% 60% at 50% 24%, rgba(255, 236, 186, 0.18) 0%, rgba(255, 236, 186, 0) 70%)",
            }}
          />

          {/* Subtle architectural grid fading toward outer edges */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255, 248, 230, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 248, 230, 0.08) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
              maskImage: "radial-gradient(ellipse 85% 85% at 50% 50%, black 40%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 85% 85% at 50% 50%, black 40%, transparent 100%)",
            }}
          />

          {/* Delicate inner architectural hairline frame */}
          <div className="absolute inset-3.5 rounded-[18px] border border-[#FFF8E6]/20 pointer-events-none" />

          {/* Centered Editorial Content */}
          <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 py-16 text-center sm:px-8 md:px-14 md:py-20 gap-6">
            <div className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#FFF3D6]/90">
              <span className="h-px w-6 bg-[#FFF3D6]/50" />
              <span>Home · Office · Commercial</span>
              <span className="h-px w-6 bg-[#FFF3D6]/50" />
            </div>

            <h2
              className="font-serif text-4xl sm:text-[44px] md:text-[56px] font-medium leading-[1.06] tracking-[-0.015em] text-[#FFFDF8] text-balance"
              style={{ textShadow: "0 2px 16px rgba(56, 36, 2, 0.18)" }}
            >
              Let&apos;s Create Your <span className="italic font-normal">Dream Space</span>
            </h2>

            <p className="max-w-[52ch] text-[16px] md:text-[17px] leading-[1.65] text-[#FFF8E8]/90 text-pretty">
              Whether it&apos;s a home, office, or commercial project, we bring your vision to life with
              creativity, precision, and care.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#FFFDF8] px-7 py-3.5 text-[14px] font-semibold text-[#6E4C08] shadow-[0_12px_28px_-6px_rgba(38,24,2,0.38)] transition-colors duration-200 hover:bg-[#FFF5DC] focus:outline-none focus:ring-2 focus:ring-[#FFFDF8]/70"
              >
                <span>Book a Consultation</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>

              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-full border border-[#FFFDF8]/50 bg-[#FFFDF8]/10 px-7 py-3.5 text-[14px] font-medium text-[#FFFDF8] backdrop-blur-sm transition-colors duration-200 hover:border-[#FFFDF8]/85 hover:bg-[#FFFDF8]/20 focus:outline-none focus:ring-2 focus:ring-[#FFFDF8]/50"
              >
                <span>Explore Portfolio</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
