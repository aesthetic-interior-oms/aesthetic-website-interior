"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileSignature,
  Hammer,
  KeyRound,
  MapPin,
  Maximize2,
  Ruler,
  Sparkles,
  Users,
  X,
} from "lucide-react"
import type { WebsiteProject } from "@/lib/website-projects"
import { Button } from "@/components/ui/button"

interface ProjectShowcaseProps {
  project: WebsiteProject
}

type LightboxState = {
  items: Array<{ url: string; title?: string | null }>
  index: number
  label: string
} | null

function formatMilestoneDate(dateStr?: string | null): string | null {
  if (!dateStr) return null
  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return dateStr
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function ProjectShowcase({ project }: ProjectShowcaseProps) {
  const [lightbox, setLightbox] = useState<LightboxState>(null)

  const milestones = [
    {
      key: "agreementAt",
      label: "Agreement Made",
      date: formatMilestoneDate(project.timeline?.agreementAt),
      icon: FileSignature,
    },
    {
      key: "startedAt",
      label: "Project Started",
      date: formatMilestoneDate(project.timeline?.startedAt),
      icon: Hammer,
    },
    {
      key: "sixtyPercentAt",
      label: "60% Work Completed",
      date: formatMilestoneDate(project.timeline?.sixtyPercentAt),
      icon: CheckCircle2,
    },
    {
      key: "finishedAt",
      label: "Work Finished",
      date: formatMilestoneDate(project.timeline?.finishedAt),
      icon: CalendarCheck2,
    },
    {
      key: "handedOverAt",
      label: "Project Handed Over",
      date: formatMilestoneDate(project.timeline?.handedOverAt),
      icon: KeyRound,
    },
  ]

  const hasAnyTimelineDate = milestones.some((m) => Boolean(m.date))
  const teamMembers = project.teamMembers ?? []

  const openPhotoLightbox = (index: number) => {
    setLightbox({
      items: project.images.map((url, idx) => ({
        url,
        title: `${project.title} — Photo ${idx + 1}`,
      })),
      index,
      label: "Project Gallery",
    })
  }

  const openCadLightbox = (index: number) => {
    setLightbox({
      items: project.cadDrawings.map((cad, idx) => ({
        url: cad.url,
        title: cad.title || `2D CAD Drawing ${idx + 1}`,
      })),
      index,
      label: "2D CAD Drawings",
    })
  }

  return (
    <div className="bg-[#faf9f6]">
      {/* 1. Top Hero Banner */}
      <section className="relative h-[56vh] min-h-[420px] md:h-[72vh] overflow-hidden bg-[#0d3d3d]">
        <Image
          src={project.bannerImage}
          alt={`${project.title} banner`}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#082424] via-[#082424]/45 to-black/25" />

        <div className="absolute top-6 left-0 right-0 z-10">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/35 backdrop-blur-md border border-white/15 text-xs font-medium text-white hover:bg-black/55 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Portfolio
            </Link>
          </div>
        </div>

        <div className="absolute inset-0 flex items-end">
          <div className="mx-auto w-full max-w-7xl px-6 lg:px-8 pb-10 md:pb-16 text-white">
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <span className="px-3.5 py-1 rounded-full bg-[#d8b251] text-[#0d3d3d] text-xs font-semibold uppercase tracking-widest">
                {project.category}
              </span>
              {project.type && (
                <span className="px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs text-white">
                  {project.type}
                </span>
              )}
              {project.completionYear && (
                <span className="px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs text-white">
                  {project.completionYear}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-light tracking-tight max-w-4xl">
              {project.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/85">
              {project.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#d8b251]" />
                  {project.location}
                </span>
              )}
              {project.sqft && (
                <span className="inline-flex items-center gap-1.5">
                  <Ruler className="w-4 h-4 text-[#d8b251]" />
                  {project.sqft} sqft
                </span>
              )}
              {project.ownerName && (
                <span className="text-white/75">Client: {project.ownerName}</span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Project Information Cards */}
      <section className="relative z-10 -mt-8 mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          <div className="rounded-2xl bg-white border border-[#e7e3d9] p-5 shadow-sm">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#a57c00] font-medium mb-1.5">
              <Building2 className="w-3.5 h-3.5" />
              Project Type
            </div>
            <p className="text-base sm:text-lg font-serif text-[#0d3d3d] capitalize">
              {project.category}
              {project.type ? ` · ${project.type}` : ""}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#e7e3d9] p-5 shadow-sm">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#a57c00] font-medium mb-1.5">
              <MapPin className="w-3.5 h-3.5" />
              Project Address
            </div>
            <p className="text-base sm:text-lg font-serif text-[#0d3d3d]">
              {project.location || "Dhaka, Bangladesh"}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#e7e3d9] p-5 shadow-sm">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#a57c00] font-medium mb-1.5">
              <Ruler className="w-3.5 h-3.5" />
              Square Footage
            </div>
            <p className="text-base sm:text-lg font-serif text-[#0d3d3d]">
              {project.sqft ? `${project.sqft} sq. ft.` : "Custom Scope"}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#e7e3d9] p-5 shadow-sm">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#a57c00] font-medium mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {project.style ? "Design Style" : "Duration"}
            </div>
            <p className="text-base sm:text-lg font-serif text-[#0d3d3d]">
              {project.style || project.duration || "Turnkey Execution"}
            </p>
          </div>
        </div>
      </section>

      {/* 3. Short & Long Descriptions */}
      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-[#a57c00] text-xs uppercase tracking-[0.2em] font-semibold mb-3">
                Overview
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif font-light text-[#0d3d3d] leading-snug">
                {project.description}
              </h2>

              {project.highlights.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {project.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="px-3.5 py-1.5 rounded-full bg-white border border-[#e7e3d9] text-xs font-medium text-[#0d3d3d]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              {project.details ? (
                <div className="rounded-3xl bg-white border border-[#e7e3d9] p-7 sm:p-9 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#a57c00] font-semibold mb-3">
                    Design Narrative & Execution
                  </p>
                  <p className="text-[#0d3d3d]/80 leading-relaxed whitespace-pre-line text-base">
                    {project.details}
                  </p>
                </div>
              ) : (
                <div className="rounded-3xl bg-white border border-[#e7e3d9] p-7 sm:p-9 shadow-sm">
                  <p className="text-[#0d3d3d]/75 leading-relaxed">
                    Crafted by Aesthetic Interior Studio with tailored spatial planning, curated
                    materials, and end-to-end execution.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Project Photos Gallery */}
      <section className="py-12 md:py-16 bg-white border-y border-[#e7e3d9]">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[#a57c00] text-xs uppercase tracking-[0.2em] font-semibold mb-2">
                Visual Gallery
              </p>
              <h2 className="text-3xl sm:text-4xl font-serif font-light text-[#0d3d3d]">
                Project Photographs
              </h2>
            </div>
            <p className="text-sm text-[#6a6a6a]">
              Click any photo to view full screen ({project.images.length} photos)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {project.images.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => openPhotoLightbox(index)}
                className={`group relative overflow-hidden rounded-2xl border border-[#e7e3d9] bg-[#f5f4f0] text-left ${
                  index === 0 && project.images.length > 2
                    ? "md:col-span-2 aspect-[16/10]"
                    : "aspect-[4/3]"
                }`}
              >
                <Image
                  src={image}
                  alt={`${project.title} photo ${index + 1}`}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-end justify-end p-4">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 text-[#0d3d3d] text-xs font-medium shadow">
                    <Maximize2 className="w-3.5 h-3.5" />
                    Expand
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. 2D CAD Drawings */}
      {project.cadDrawings.length > 0 && (
        <section className="py-16 md:py-20 bg-[#0d3d3d] text-white relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.25) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />
          <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <div className="inline-flex items-center gap-2 text-[#d8b251] text-xs uppercase tracking-[0.2em] font-semibold mb-2">
                  <Compass className="w-4 h-4" />
                  Architectural Planning
                </div>
                <h2 className="text-3xl sm:text-4xl font-serif font-light">
                  2D CAD Drawings & Floor Plans
                </h2>
              </div>
              <p className="text-sm text-white/70">
                Click any blueprint to inspect dimensions & layout
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.cadDrawings.map((cad, idx) => (
                <button
                  key={`${cad.url}-${idx}`}
                  type="button"
                  onClick={() => openCadLightbox(idx)}
                  className="group rounded-2xl border border-white/15 bg-white/5 backdrop-blur-sm overflow-hidden text-left hover:border-[#d8b251]/60 transition-colors"
                >
                  <div className="relative aspect-[16/10] bg-white">
                    <Image
                      src={cad.url}
                      alt={cad.title || `2D CAD Drawing ${idx + 1}`}
                      fill
                      className="object-contain p-3 transition-transform duration-500 group-hover:scale-[1.03]"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0d3d3d]/85 text-white text-xs font-medium">
                      <Maximize2 className="w-3 h-3" />
                      Inspect Plan
                    </span>
                  </div>
                  <div className="px-5 py-3.5 flex items-center justify-between border-t border-white/10">
                    <span className="text-sm font-medium text-white">
                      {cad.title || `2D CAD Plan ${idx + 1}`}
                    </span>
                    <span className="text-xs text-[#d8b251] uppercase tracking-wider">
                      Blueprint {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Project Timeline */}
      {hasAnyTimelineDate && (
        <section className="py-16 md:py-20 bg-[#faf9f6]">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-[#a57c00] text-xs uppercase tracking-[0.2em] font-semibold mb-2">
                Execution Journey
              </p>
              <h2 className="text-3xl sm:text-4xl font-serif font-light text-[#0d3d3d]">
                Project Timeline
              </h2>
              <p className="mt-3 text-sm text-[#4a4a4a]">
                Every milestone from initial agreement to final handover.
              </p>
            </div>

            <div className="relative">
              {/* Desktop horizontal connector */}
              <div className="hidden lg:block absolute top-8 left-[10%] right-[10%] h-0.5 bg-[#e2ddd2]" />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                {milestones.map((milestone, idx) => {
                  const Icon = milestone.icon
                  const completed = Boolean(milestone.date)
                  return (
                    <div
                      key={milestone.key}
                      className="relative flex lg:flex-col items-start lg:items-center gap-4 lg:gap-0 lg:text-center"
                    >
                      <div
                        className={`relative z-10 w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 border transition-colors ${
                          completed
                            ? "bg-[#0d3d3d] border-[#0d3d3d] text-[#d8b251] shadow-md"
                            : "bg-white border-[#e2ddd2] text-[#9a9a9a]"
                        }`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>

                      <div className="lg:mt-4 rounded-2xl bg-white border border-[#e7e3d9] p-4 w-full shadow-sm">
                        <span className="text-[11px] font-semibold uppercase tracking-widest text-[#a57c00]">
                          Phase 0{idx + 1}
                        </span>
                        <h3 className="text-sm font-semibold text-[#0d3d3d] mt-1">
                          {milestone.label}
                        </h3>
                        <p
                          className={`text-xs mt-1.5 font-medium ${
                            completed ? "text-[#1a3a2f]" : "text-[#9a9a9a]"
                          }`}
                        >
                          {milestone.date || "Scheduled"}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. Project Team */}
      {(project.teamName || teamMembers.length > 0) && (
        <section className="py-16 md:py-20 bg-white border-t border-[#e7e3d9]">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <div className="inline-flex items-center gap-2 text-[#a57c00] text-xs uppercase tracking-[0.2em] font-semibold mb-2">
                  <Users className="w-4 h-4" />
                  Behind The Design
                </div>
                <h2 className="text-3xl sm:text-4xl font-serif font-light text-[#0d3d3d]">
                  {project.teamName || "Project Team"}
                </h2>
              </div>
              <Link
                href="/about#our-team"
                className="text-sm font-medium text-[#a57c00] hover:underline underline-offset-4"
              >
                Meet our full studio team →
              </Link>
            </div>

            {teamMembers.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className="rounded-2xl border border-[#e7e3d9] bg-[#faf9f6] overflow-hidden shadow-sm"
                  >
                    <div className="relative aspect-[4/4] bg-[#f0ede6]">
                      <Image
                        src={member.image}
                        alt={member.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 25vw"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="text-base font-serif text-[#0d3d3d]">{member.name}</h3>
                      <p className="text-xs font-medium text-[#a57c00] mt-0.5">{member.role}</p>
                      {member.specialty && (
                        <p className="text-xs text-[#6a6a6a] mt-1.5">{member.specialty}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 8. Bottom CTA */}
      <section className="py-16 bg-[#0d3d3d] text-white">
        <div className="mx-auto max-w-4xl px-6 lg:px-8 text-center">
          <p className="text-[#d8b251] text-xs uppercase tracking-[0.2em] font-semibold mb-3">
            Start Your Project
          </p>
          <h2 className="text-3xl sm:text-4xl font-serif font-light">
            Love how {project.title} came together?
          </h2>
          <p className="mt-3 text-white/75 max-w-xl mx-auto text-sm sm:text-base">
            Book a consultation with our interior architects to design and execute your space.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/contact">
              <Button className="rounded-full bg-[#d8b251] hover:bg-[#c5a34a] text-[#0d3d3d] font-semibold px-7 py-6">
                Book a Consultation
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/projects">
              <Button
                variant="outline"
                className="rounded-full border-white/30 bg-transparent text-white hover:bg-white hover:text-[#0d3d3d] px-7 py-6"
              >
                Explore More Projects
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6"
          onClick={() => setLightbox(null)}
        >
          <div
            className="flex items-center justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <p className="text-xs uppercase tracking-widest text-[#d8b251]">{lightbox.label}</p>
              <p className="text-sm sm:text-base font-medium">
                {lightbox.items[lightbox.index]?.title} ({lightbox.index + 1} /{" "}
                {lightbox.items.length})
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative flex-1 my-4 flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={lightbox.items[lightbox.index].url}
              alt={lightbox.items[lightbox.index].title || "Preview"}
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>

          {lightbox.items.length > 1 && (
            <div
              className="flex items-center justify-center gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() =>
                  setLightbox((prev) =>
                    prev
                      ? {
                          ...prev,
                          index: (prev.index - 1 + prev.items.length) % prev.items.length,
                        }
                      : null
                  )
                }
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white inline-flex items-center gap-1.5 text-xs"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightbox((prev) =>
                    prev
                      ? {
                          ...prev,
                          index: (prev.index + 1) % prev.items.length,
                        }
                      : null
                  )
                }
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white inline-flex items-center gap-1.5 text-xs"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
