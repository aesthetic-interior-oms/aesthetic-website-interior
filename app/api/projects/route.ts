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

const timelineSchema = z
  .object({
    agreementAt: z.string().trim().max(40).optional().nullable(),
    startedAt: z.string().trim().max(40).optional().nullable(),
    sixtyPercentAt: z.string().trim().max(40).optional().nullable(),
    finishedAt: z.string().trim().max(40).optional().nullable(),
    handedOverAt: z.string().trim().max(40).optional().nullable(),
  })
  .optional()
  .default({})

const cadDrawingSchema = z.object({
  url: urlSchema,
  title: z.string().trim().max(120).optional().nullable(),
})

const createProjectSchema = z.object({
  title: z.string().trim().min(1, "Project name is required").max(160),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  category: z.enum(["residential", "commercial", "renovation", "furniture"]).default("residential"),
  type: z.string().trim().max(120).optional().nullable(),
  location: z.string().trim().max(240).optional().nullable(),
  sqft: z.string().trim().max(60).optional().nullable(),
  duration: z.string().trim().max(80).optional().nullable(),
  ownerName: z.string().trim().max(120).optional().nullable(),
  style: z.string().trim().max(120).optional().nullable(),
  completionYear: z.string().trim().max(20).optional().nullable(),
  highlights: z.array(z.string().trim().min(1).max(80)).max(20).optional().default([]),
  bannerImage: urlSchema,
  images: z.array(urlSchema).max(60).optional().default([]),
  cadDrawings: z.array(cadDrawingSchema).max(40).optional().default([]),
  timeline: timelineSchema,
  teamName: z.string().trim().max(160).optional().nullable(),
  teamMemberIds: z.array(z.string().trim().min(1)).max(40).optional().default([]),
  description: z.string().trim().min(1, "Short description is required").max(1000),
  details: z.string().trim().max(10000).optional().nullable(),
  isPublished: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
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

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  try {
    const projects = await getWebsiteProjects({ includeDrafts: true })
    return NextResponse.json({ success: true, data: projects })
  } catch (error) {
    console.error("Failed to list projects:", error)
    return NextResponse.json({ success: false, error: "Failed to load projects" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON body" }, { status: 400 })
  }

  const parsed = createProjectSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid project data",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    )
  }

  const data = parsed.data
  const id = crypto.randomUUID()

  try {
    await ensureWebsiteProjectTables()

    const existingSlug = await prisma.$queryRaw<Array<{ id: string }>>`
      SELECT "id" FROM "WebsiteProject" WHERE "slug" = ${data.slug} LIMIT 1
    `
    if (existingSlug[0]) {
      return NextResponse.json(
        { success: false, error: `A project with slug "${data.slug}" already exists.` },
        { status: 409 }
      )
    }

    await prisma.$queryRaw`
      INSERT INTO "WebsiteProject" (
        "id",
        "slug",
        "title",
        "ownerName",
        "type",
        "sqft",
        "duration",
        "category",
        "location",
        "thumbnailUrl",
        "description",
        "details",
        "isPublished",
        "sortOrder",
        "cadDrawings",
        "timeline",
        "teamName",
        "teamMemberIds",
        "style",
        "completionYear",
        "highlights",
        "createdAt",
        "updatedAt"
      )
      VALUES (
        ${id},
        ${data.slug},
        ${data.title},
        ${data.ownerName?.trim() || null},
        ${data.type?.trim() || null},
        ${data.sqft?.trim() || null},
        ${data.duration?.trim() || null},
        ${data.category},
        ${data.location?.trim() || null},
        ${data.bannerImage},
        ${data.description},
        ${data.details?.trim() || null},
        ${data.isPublished},
        ${data.sortOrder},
        ${JSON.stringify(data.cadDrawings)}::jsonb,
        ${JSON.stringify(data.timeline)}::jsonb,
        ${data.teamName?.trim() || null},
        ${JSON.stringify(data.teamMemberIds)}::jsonb,
        ${data.style?.trim() || null},
        ${data.completionYear?.trim() || null},
        ${JSON.stringify(data.highlights)}::jsonb,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
      )
    `

    const galleryImages = data.images.length > 0 ? data.images : [data.bannerImage]
    for (let i = 0; i < galleryImages.length; i++) {
      const imageId = crypto.randomUUID()
      await prisma.$queryRaw`
        INSERT INTO "WebsiteProjectImage" ("id", "projectId", "url", "sortOrder", "createdAt")
        VALUES (${imageId}, ${id}, ${galleryImages[i]}, ${i}, CURRENT_TIMESTAMP)
      `
    }

    revalidateProjectPaths(data.slug)

    const all = await getWebsiteProjects({ includeDrafts: true })
    const created = all.find((p) => p.id === id)

    return NextResponse.json({ success: true, data: created }, { status: 201 })
  } catch (error) {
    console.error("Failed to create project:", error)
    return NextResponse.json(
      { success: false, error: "Failed to save project" },
      { status: 500 }
    )
  }
}
