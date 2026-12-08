import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import crypto from 'node:crypto'
import prisma from '@/lib/prisma'
import { getWebsiteTeamMembers } from '@/lib/website-team'
import { isAdminAuthenticated } from '@/lib/admin-auth'

const MAX_IMAGE_LENGTH = 1_500_000

const createTeamMemberSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  role: z.string().trim().min(1, 'Designation is required').max(120),
  image: z
    .string()
    .trim()
    .min(1, 'Team image is required')
    .max(MAX_IMAGE_LENGTH, 'Image is too large (max ~1MB)')
    .refine(
      (val) =>
        val.startsWith('data:image/') ||
        val.startsWith('https://') ||
        val.startsWith('http://') ||
        val.startsWith('/'),
      'Image must be a valid uploaded photo or URL'
    ),
  specialty: z.string().trim().max(120).optional().nullable(),
  quote: z.string().trim().max(600).optional().nullable(),
  isPublished: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
})

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const members = await getWebsiteTeamMembers({ includeDrafts: true })
    return NextResponse.json({ success: true, data: members })
  } catch (error) {
    console.error('Failed to list team members:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to load team members' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = createTeamMemberSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: parsed.error.issues[0]?.message || 'Invalid team member data',
        details: parsed.error.flatten(),
      },
      { status: 400 }
    )
  }

  const { name, role, image, specialty, quote, isPublished, sortOrder } = parsed.data
  const id = crypto.randomUUID()

  const hasDatabaseUrl = Boolean(
    process.env.DATABASE_URL ||
      process.env.DIRECT_URL ||
      process.env.POSTGRES_PRISMA_URL ||
      process.env.POSTGRES_URL
  )

  if (!hasDatabaseUrl) {
    return NextResponse.json(
      {
        success: false,
        error: 'DATABASE_URL is not configured in Vercel Environment Variables.',
      },
      { status: 500 }
    )
  }

  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "WebsiteTeamMember" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "name" TEXT NOT NULL,
        "role" TEXT NOT NULL,
        "image" TEXT NOT NULL,
        "specialty" TEXT,
        "quote" TEXT,
        "isPublished" BOOLEAN NOT NULL DEFAULT true,
        "sortOrder" INTEGER NOT NULL DEFAULT 0,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `)

    const rows = await prisma.$queryRaw<
      Array<{
        id: string
        name: string
        role: string
        image: string
        specialty: string | null
        quote: string | null
        isPublished: boolean
        sortOrder: number
      }>
    >`
      INSERT INTO "WebsiteTeamMember" (
        "id",
        "name",
        "role",
        "image",
        "specialty",
        "quote",
        "isPublished",
        "sortOrder",
        "createdAt",
        "updatedAt"
      )
      VALUES (
        ${id},
        ${name},
        ${role},
        ${image},
        ${specialty?.trim() || null},
        ${quote?.trim() || null},
        ${isPublished},
        ${sortOrder},
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
      )
      RETURNING "id", "name", "role", "image", "specialty", "quote", "isPublished", "sortOrder"
    `

    revalidatePath('/about')

    return NextResponse.json({ success: true, data: rows[0] }, { status: 201 })
  } catch (error) {
    console.error('Failed to create team member:', error)
    const message = error instanceof Error ? error.message : 'Failed to save team member to database'
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    )
  }
}
