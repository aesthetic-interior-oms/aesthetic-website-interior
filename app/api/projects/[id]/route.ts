import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import crypto from "node:crypto"
import prisma from "@/lib/prisma"
import { isAdminAuthenticated } from "@/lib/admin-auth"
import { ensureWebsiteProjectTables, getWebsiteProjects } from "@/lib/website-projects"

const urlSchema = z
  .string()
  .trim()
  .min(1)
  .refine(
    (val) =>
      val.startsWith("https://") ||
      val.startsWith("http://") ||
      val.startsWith("/") ||
      val.startsWith("data:image/"),
    "Must be a valid image URL"
  )

const updateProjectSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug format")
    .optional(),
  category: z.enum(["residential", "commercial", "renovation", "furniture"]).optional(),
  type: z.string().trim().max(120).nullable().optional(),
  location: z.string().trim().max(240).nullable().optional(),
  sqft: z.string().trim().max(60).nullable().optional(),
  duration: z.string().trim().max(80).nullable().optional(),
  ownerName: z.string().trim().max(120).nullable().optional(),
  style: z.string().trim().max(120).nullable().optional(),
  completionYear: z.string().trim().max(20).nullable().optional(),
  highlights: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
  bannerImage: urlSchema.optional(),
  images: z.array(urlSchema).max(60).optional(),
  cadDrawings: z
    .array(
      z.object({
        url: urlSchema,
        title: z.string().trim().max(120).optional().nullable(),
      })
    )
    .max(40)
    .optional(),
  timeline: z
    .object({
      agreementAt: z.string().trim().max(40).optional().nullable(),
      startedAt: z.string().trim().max(40).optional().nullable(),
      sixtyPercentAt: z.string().trim().max(40).optional().nullable(),
      finishedAt: z.string().trim().max(40).optional().nullable(),
      handedOverAt: z.string().trim().max(40).optional().nullable(),
    })
    .optional(),
  teamName: z.string().trim().max(160).nullable().optional(),
  teamMemberIds: z.array(z.string().trim().min(1)).max(40).optional(),
  description: z.string().trim().min(1).max(1000).optional(),
  details: z.string().trim().max(10000).nullable().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
})

function revalidateProjectPaths(slug?: string) {
  revalidatePath("/")
  revalidatePath("/projects")
  revalidatePath("/services")
  revalidatePath("/sitemap.xml")
  if (slug) {
    revalidatePath(`/projects/${slug}`)
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await context.params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON body" }, { status: 400 })
  }

  const parsed = updateProjectSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message || "Invalid update data" },
      { status: 400 }
    )
  }

  const data = parsed.data

  try {
    await ensureWebsiteProjectTables()

    const existingList = await getWebsiteProjects({ includeDrafts: true })
    const current = existingList.find((p) => p.id === id)
    if (!current) {
      return NextResponse.json({ success: false, error: "Project not found" }, { status: 404 })
    }

    const nextSlug = data.slug ?? current.slug
    if (nextSlug !== current.slug) {
      const slugConflict = existingList.find((p) => p.slug === nextSlug && p.id !== id)
      if (slugConflict) {
        return NextResponse.json(
          { success: false, error: `A project with slug "${nextSlug}" already exists.` },
          { status: 409 }
        )
      }
    }

    const nextTitle = data.title ?? current.title
    const nextCategory = data.category ?? current.category
    const nextType = data.type === undefined ? current.type : data.type?.trim() || null
    const nextLocation = data.location === undefined ? current.location : data.location?.trim() || null
    const nextSqft = data.sqft === undefined ? current.sqft : data.sqft?.trim() || null
    const nextDuration = data.duration === undefined ? current.duration : data.duration?.trim() || null
    const nextOwnerName = data.ownerName === undefined ? current.ownerName : data.ownerName?.trim() || null
    const nextStyle = data.style === undefined ? current.style : data.style?.trim() || null
    const nextCompletionYear =
      data.completionYear === undefined ? current.completionYear : data.completionYear?.trim() || null
    const nextHighlights = data.highlights ?? current.highlights
    const nextBanner = data.bannerImage ?? current.bannerImage
    const nextCadDrawings = data.cadDrawings ?? current.cadDrawings
    const nextTimeline = data.timeline ?? current.timeline
    const nextTeamName = data.teamName === undefined ? current.teamName : data.teamName?.trim() || null
    const nextTeamMemberIds = data.teamMemberIds ?? current.teamMemberIds
    const nextDescription = data.description ?? current.description
    const nextDetails = data.details === undefined ? current.details : data.details?.trim() || null
    const nextPublished = data.isPublished ?? current.isPublished
    const nextSortOrder = data.sortOrder ?? current.sortOrder

    await prisma.$queryRaw`
      UPDATE "WebsiteProject"
      SET
        "slug" = ${nextSlug},
        "title" = ${nextTitle},
        "ownerName" = ${nextOwnerName},
        "type" = ${nextType},
        "sqft" = ${nextSqft},
        "duration" = ${nextDuration},
        "category" = ${nextCategory},
        "location" = ${nextLocation},
        "thumbnailUrl" = ${nextBanner},
        "description" = ${nextDescription},
        "details" = ${nextDetails},
        "isPublished" = ${nextPublished},
        "sortOrder" = ${nextSortOrder},
        "cadDrawings" = ${JSON.stringify(nextCadDrawings)}::jsonb,
        "timeline" = ${JSON.stringify(nextTimeline)}::jsonb,
        "teamName" = ${nextTeamName},
        "teamMemberIds" = ${JSON.stringify(nextTeamMemberIds)}::jsonb,
        "style" = ${nextStyle},
        "completionYear" = ${nextCompletionYear},
        "highlights" = ${JSON.stringify(nextHighlights)}::jsonb,
        "updatedAt" = CURRENT_TIMESTAMP
      WHERE "id" = ${id}
    `

    if (data.images !== undefined) {
      await prisma.$queryRaw`DELETE FROM "WebsiteProjectImage" WHERE "projectId" = ${id}`
      const nextImages = data.images.length > 0 ? data.images : [nextBanner]
      for (let i = 0; i < nextImages.length; i++) {
        const imageId = crypto.randomUUID()
        await prisma.$queryRaw`
          INSERT INTO "WebsiteProjectImage" ("id", "projectId", "url", "sortOrder", "createdAt")
          VALUES (${imageId}, ${id}, ${nextImages[i]}, ${i}, CURRENT_TIMESTAMP)
        `
      }
    }

    revalidateProjectPaths(current.slug)
    if (nextSlug !== current.slug) {
      revalidateProjectPaths(nextSlug)
    }

    const updatedList = await getWebsiteProjects({ includeDrafts: true })
    const updated = updatedList.find((p) => p.id === id)

    return NextResponse.json({ success: true, data: updated })
  } catch (error) {
    console.error("Failed to update project:", error)
    return NextResponse.json(
      { success: false, error: "Failed to update project" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await context.params

  try {
    await ensureWebsiteProjectTables()
    await prisma.$queryRaw`DELETE FROM "WebsiteProjectImage" WHERE "projectId" = ${id}`
    const deleted = await prisma.$queryRaw<Array<{ id: string; slug: string }>>`
      DELETE FROM "WebsiteProject"
      WHERE "id" = ${id}
      RETURNING "id", "slug"
    `

    if (!deleted[0]) {
      return NextResponse.json({ success: false, error: "Project not found" }, { status: 404 })
    }

    revalidateProjectPaths(deleted[0].slug)

    return NextResponse.json({ success: true, data: { id } })
  } catch (error) {
    console.error("Failed to delete project:", error)
    return NextResponse.json(
      { success: false, error: "Failed to delete project" },
      { status: 500 }
    )
  }
}
