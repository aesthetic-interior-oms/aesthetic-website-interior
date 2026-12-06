"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import { ArrowUpRight, Users } from "lucide-react"
import type { WebsiteTeamMember } from "@/lib/website-team"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface OurTeamShowcaseProps {
  members: WebsiteTeamMember[]
}

const ALL_DEPARTMENT = "All"
const CARDS_PER_ROW = 6

export function OurTeamShowcase({ members }: OurTeamShowcaseProps) {
  const [selectedDept, setSelectedDept] = useState<string>(ALL_DEPARTMENT)
  const [activeMember, setActiveMember] = useState<WebsiteTeamMember | null>(null)

  const departments = useMemo(() => {
    return Array.from(
      new Set(
        members
          .map((member) => member.specialty?.trim())
          .filter((dept): dept is string => Boolean(dept))
      )
    )
  }, [members])

  const filteredMembers = useMemo(() => {
    if (selectedDept === ALL_DEPARTMENT) return members
    return members.filter((member) => member.specialty?.trim() === selectedDept)
  }, [members, selectedDept])

  const rows = useMemo(() => {
    const chunked: WebsiteTeamMember[][] = []
    for (let i = 0; i < filteredMembers.length; i += CARDS_PER_ROW) {
      chunked.push(filteredMembers.slice(i, i + CARDS_PER_ROW))
    }
    return chunked
  }, [filteredMembers])

  const renderCard = (member: WebsiteTeamMember, keySuffix: string) => (
    <article
      key={`${member.id}-${keySuffix}`}
      className="group w-[320px] sm:w-[380px] lg:w-[410px] shrink-0 rounded-full bg-white border border-[#e7e3d9] p-3 sm:p-3.5 pr-5 sm:pr-7 flex items-center justify-between gap-4 shadow-sm hover:shadow-md hover:border-[#a57c00]/45 transition-all duration-300"
    >
      <div className="flex items-center gap-4 sm:gap-5 min-w-0">
        <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-[#f5f4f0] ring-1 ring-[#e7e3d9] shrink-0 bg-[#e9e6dd]">
          <Image
            src={member.image || "/placeholder.svg"}
            alt={`${member.name}, ${member.role} at Aesthetic Interior Studio`}
            fill
            sizes="96px"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="flex flex-col gap-1 min-w-0">
          <h3 className="font-serif text-xl sm:text-2xl text-[#1a3a2f] truncate">
            {member.name}
          </h3>
          <p className="text-sm sm:text-base text-[#6a6a6a] truncate">
            {member.role}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setActiveMember(member)}
        aria-label={`View ${member.name} details`}
        className="w-10 h-10 rounded-full bg-[#faf9f6] border border-[#e7e3d9] inline-flex items-center justify-center text-[#5c5c5c] hover:text-[#a57c00] hover:border-[#a57c00]/50 group-hover:text-[#a57c00] transition-colors duration-200 shrink-0"
      >
        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </article>
  )

  return (
    <section
      id="our-team"
      aria-labelledby="team-heading"
      className="py-24 bg-[#f5f4f0] overflow-hidden"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col gap-12 sm:gap-14">
        {/* Section Header */}
        <header className="flex flex-col items-center text-center gap-5">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#e7e3d9] shadow-sm">
            <Users className="w-4 h-4 text-[#a57c00]" aria-hidden="true" />
            <span className="text-xs font-medium tracking-[0.18em] uppercase text-[#1a3a2f]">
              Our People
            </span>
          </div>

          <div className="flex flex-col gap-3 max-w-2xl">
            <h2
              id="team-heading"
              className="text-3xl sm:text-4xl lg:text-5xl font-serif font-light text-[#1a3a2f] text-balance"
            >
              Meet Our Team
            </h2>
            <p className="text-[#4a4a4a] text-base leading-relaxed text-pretty">
              The architects, designers, and project leaders behind our craft at Aesthetic Interior Studio.
            </p>
          </div>

          {/* Interactive Department Filter */}
          {departments.length > 1 && (
            <div
              role="group"
              aria-label="Filter team by department"
              className="inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-full bg-[#ebe8e0]/80 border border-[#e7e3d9]"
            >
              <button
                type="button"
                onClick={() => setSelectedDept(ALL_DEPARTMENT)}
                aria-pressed={selectedDept === ALL_DEPARTMENT}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                  selectedDept === ALL_DEPARTMENT
                    ? "bg-white text-[#1a3a2f] shadow-sm"
                    : "text-[#5c5c5c] hover:text-[#1a3a2f]"
                }`}
              >
                All ({members.length})
              </button>
              {departments.map((dept) => {
                const isActive = selectedDept === dept
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setSelectedDept(dept)}
                    aria-pressed={isActive}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-white text-[#1a3a2f] shadow-sm"
                        : "text-[#5c5c5c] hover:text-[#1a3a2f]"
                    }`}
                  >
                    {dept}
                  </button>
                )
              })}
            </div>
          )}
        </header>
      </div>

      {/* Horizontal Ambient Marquee Rows (up to 6 cards per row) */}
      <div className="mt-12 sm:mt-14 flex flex-col gap-6">
        {rows.map((row, rowIndex) => {
          const shouldAnimate = row.length >= 3
          const isReverse = rowIndex % 2 === 1

          if (!shouldAnimate) {
            return (
              <div
                key={`static-row-${rowIndex}`}
                className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-center gap-5 sm:gap-6"
              >
                {row.map((member) => renderCard(member, "static"))}
              </div>
            )
          }

          return (
            <div
              key={`marquee-row-${rowIndex}-${selectedDept}`}
              className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]"
            >
              <div
                className={`flex w-max gap-5 sm:gap-6 py-1 hover:[animation-play-state:paused] motion-reduce:animate-none ${
                  isReverse
                    ? "animate-[team-marquee-reverse_46s_linear_infinite]"
                    : "animate-[team-marquee_46s_linear_infinite]"
                }`}
              >
                {row.map((member) => renderCard(member, "a"))}
                {row.map((member) => renderCard(member, "b"))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Member Detail Modal */}
      <Dialog open={Boolean(activeMember)} onOpenChange={(open) => !open && setActiveMember(null)}>
        <DialogContent className="sm:max-w-md bg-[#faf9f6] border-[#e7e3d9] rounded-3xl p-6 sm:p-8">
          {activeMember && (
            <div className="flex flex-col items-center text-center gap-4">
              <div className="relative w-28 h-28 rounded-full overflow-hidden border-4 border-white shadow-md ring-1 ring-[#e7e3d9] bg-[#e9e6dd]">
                <Image
                  src={activeMember.image || "/placeholder.svg"}
                  alt={`${activeMember.name}, ${activeMember.role}`}
                  fill
                  sizes="112px"
                  className="object-cover object-top"
                />
              </div>
              <DialogHeader className="items-center text-center space-y-1.5">
                {activeMember.specialty && (
                  <span className="inline-block px-3 py-1 rounded-full bg-white border border-[#e7e3d9] text-[11px] font-medium uppercase tracking-[0.16em] text-[#a57c00]">
                    {activeMember.specialty}
                  </span>
                )}
                <DialogTitle className="font-serif text-2xl font-normal text-[#1a3a2f] pt-1">
                  {activeMember.name}
                </DialogTitle>
                <DialogDescription className="text-sm font-medium text-[#6a6a6a]">
                  {activeMember.role}
                </DialogDescription>
              </DialogHeader>
              {activeMember.quote && (
                <blockquote className="mt-1 text-sm sm:text-base text-[#4a4a4a] leading-relaxed italic border-t border-[#e7e3d9] pt-4">
                  “{activeMember.quote}”
                </blockquote>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
