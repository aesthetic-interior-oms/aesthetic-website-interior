import prisma from "@/lib/prisma"
import type { WebsiteTeamMember } from "@/lib/website-team"

export type ProjectCategory = "residential" | "commercial" | "renovation" | "furniture"

export type ProjectTimeline = {
  agreementAt?: string | null
  startedAt?: string | null
  sixtyPercentAt?: string | null
  finishedAt?: string | null
  handedOverAt?: string | null
}

export type ProjectCadDrawing = {
  url: string
  title?: string | null
}

export type WebsiteProject = {
  id: string
  slug: string
  title: string
  ownerName: string | null
  type: string | null
  sqft: string | null
  duration: string | null
  category: ProjectCategory
  location: string | null
  bannerImage: string
  images: string[]
  cadDrawings: ProjectCadDrawing[]
  timeline: ProjectTimeline
  teamName: string | null
  teamMemberIds: string[]
  teamMembers?: WebsiteTeamMember[]
  style: string | null
  completionYear: string | null
  highlights: string[]
  description: string
  details: string | null
  isPublished: boolean
  sortOrder: number
}

type WebsiteProjectRow = {
  id: string
  slug: string
  title: string
  ownerName: string | null
  type: string | null
  sqft: string | null
  duration: string | null
  category: string
  location: string | null
  thumbnailUrl: string
  description: string
  details: string | null
  isPublished: boolean
  sortOrder: number
  images: string[] | null
  cadDrawings: unknown
  timeline: unknown
  teamName: string | null
  teamMemberIds: unknown
  style: string | null
  completionYear: string | null
  highlights: unknown
}

let schemaReadyPromise: Promise<void> | null = null

export async function ensureWebsiteProjectTables() {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "WebsiteProject" (
          "id" TEXT NOT NULL PRIMARY KEY,
          "slug" TEXT NOT NULL UNIQUE,
          "title" TEXT NOT NULL,
          "ownerName" TEXT,
          "type" TEXT,
          "sqft" TEXT,
          "duration" TEXT,
          "category" TEXT NOT NULL DEFAULT 'residential',
          "location" TEXT,
          "thumbnailUrl" TEXT NOT NULL,
          "description" TEXT NOT NULL DEFAULT '',
          "details" TEXT,
          "isPublished" BOOLEAN NOT NULL DEFAULT true,
          "sortOrder" INTEGER NOT NULL DEFAULT 0,
          "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `)
      await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "WebsiteProjectImage" (
          "id" TEXT NOT NULL PRIMARY KEY,
          "projectId" TEXT NOT NULL,
          "url" TEXT NOT NULL,
          "sortOrder" INTEGER NOT NULL DEFAULT 0,
          "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `)
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "WebsiteProject"
          ADD COLUMN IF NOT EXISTS "cadDrawings" JSONB NOT NULL DEFAULT '[]'::jsonb,
          ADD COLUMN IF NOT EXISTS "timeline" JSONB NOT NULL DEFAULT '{}'::jsonb,
          ADD COLUMN IF NOT EXISTS "teamName" TEXT,
          ADD COLUMN IF NOT EXISTS "teamMemberIds" JSONB NOT NULL DEFAULT '[]'::jsonb,
          ADD COLUMN IF NOT EXISTS "style" TEXT,
          ADD COLUMN IF NOT EXISTS "completionYear" TEXT,
          ADD COLUMN IF NOT EXISTS "highlights" JSONB NOT NULL DEFAULT '[]'::jsonb
      `)
    })().catch((err) => {
      schemaReadyPromise = null
      throw err
    })
  }
  return schemaReadyPromise
}

function parseJsonArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[]
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? (parsed as T[]) : []
    } catch {
      return []
    }
  }
  return []
}

function parseTimeline(value: unknown): ProjectTimeline {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as ProjectTimeline
  }
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value)
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as ProjectTimeline
      }
    } catch {
      return {}
    }
  }
  return {}
}

function normalizeCadDrawings(value: unknown): ProjectCadDrawing[] {
  const arr = parseJsonArray<unknown>(value)
  return arr
    .map<ProjectCadDrawing | null>((item) => {
      if (typeof item === "string") return { url: item, title: null }
      if (item && typeof item === "object" && "url" in item && typeof (item as { url: unknown }).url === "string") {
        const obj = item as { url: string; title?: unknown }
        return { url: obj.url, title: typeof obj.title === "string" ? obj.title : null }
      }
      return null
    })
    .filter((item): item is ProjectCadDrawing => Boolean(item && item.url))
}

function normalizeProject(row: WebsiteProjectRow): WebsiteProject {
  const rawImages = row.images?.filter(Boolean) ?? []
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    ownerName: row.ownerName,
    type: row.type,
    sqft: row.sqft,
    duration: row.duration,
    category: row.category as ProjectCategory,
    location: row.location,
    bannerImage: row.thumbnailUrl,
    images: rawImages.length ? rawImages : [row.thumbnailUrl],
    cadDrawings: normalizeCadDrawings(row.cadDrawings),
    timeline: parseTimeline(row.timeline),
    teamName: row.teamName,
    teamMemberIds: parseJsonArray<string>(row.teamMemberIds).filter((id) => typeof id === "string"),
    style: row.style,
    completionYear: row.completionYear,
    highlights: parseJsonArray<string>(row.highlights).filter((h) => typeof h === "string"),
    description: row.description,
    details: row.details,
    isPublished: row.isPublished,
    sortOrder: row.sortOrder,
  }
}

export async function getWebsiteProjects({ includeDrafts = false } = {}): Promise<WebsiteProject[]> {
  try {
    await ensureWebsiteProjectTables()
    const rows = await prisma.$queryRaw<WebsiteProjectRow[]>`
      SELECT
        p."id",
        p."slug",
        p."title",
        p."ownerName",
        p."type",
        p."sqft",
        p."duration",
        p."category",
        p."location",
        p."thumbnailUrl",
        p."description",
        p."details",
        p."isPublished",
        p."sortOrder",
        p."cadDrawings",
        p."timeline",
        p."teamName",
        p."teamMemberIds",
        p."style",
        p."completionYear",
        p."highlights",
        COALESCE(
          array_agg(i."url" ORDER BY i."sortOrder", i."createdAt") FILTER (WHERE i."url" IS NOT NULL),
          ARRAY[]::TEXT[]
        ) AS "images"
      FROM "WebsiteProject" p
      LEFT JOIN "WebsiteProjectImage" i ON i."projectId" = p."id"
      WHERE (${includeDrafts}::BOOLEAN = true OR p."isPublished" = true)
      GROUP BY p."id"
      ORDER BY p."sortOrder" ASC, p."createdAt" DESC
    `

    return rows.map(normalizeProject)
  } catch (error) {
    console.error("Failed to query WebsiteProject:", error)
    return []
  }
}

export async function getProjectBySlug(
  slug: string,
  { includeDrafts = false } = {}
): Promise<WebsiteProject | null> {
  try {
    await ensureWebsiteProjectTables()
    const rows = await prisma.$queryRaw<WebsiteProjectRow[]>`
      SELECT
        p."id",
        p."slug",
        p."title",
        p."ownerName",
        p."type",
        p."sqft",
        p."duration",
        p."category",
        p."location",
        p."thumbnailUrl",
        p."description",
        p."details",
        p."isPublished",
        p."sortOrder",
        p."cadDrawings",
        p."timeline",
        p."teamName",
        p."teamMemberIds",
        p."style",
        p."completionYear",
        p."highlights",
        COALESCE(
          array_agg(i."url" ORDER BY i."sortOrder", i."createdAt") FILTER (WHERE i."url" IS NOT NULL),
          ARRAY[]::TEXT[]
        ) AS "images"
      FROM "WebsiteProject" p
      LEFT JOIN "WebsiteProjectImage" i ON i."projectId" = p."id"
      WHERE p."slug" = ${slug} AND (${includeDrafts}::BOOLEAN = true OR p."isPublished" = true)
      GROUP BY p."id"
      LIMIT 1
    `

    if (!rows[0]) return null
    const project = normalizeProject(rows[0])

    if (project.teamMemberIds.length > 0) {
      try {
        const members = await prisma.$queryRaw<WebsiteTeamMember[]>`
          SELECT "id", "name", "role", "image", "specialty", "quote", "isPublished", "sortOrder"
          FROM "WebsiteTeamMember"
          WHERE "id" = ANY(${project.teamMemberIds}::TEXT[])
          ORDER BY "sortOrder" ASC, "createdAt" ASC
        `
        project.teamMembers = members
      } catch {
        project.teamMembers = []
      }
    } else {
      project.teamMembers = []
    }

    return project
  } catch (error) {
    console.error("Failed to query WebsiteProject by slug:", error)
    return null
  }
}
