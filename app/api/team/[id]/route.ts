import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import prisma from '@/lib/prisma'
import { isAdminAuthenticated } from '@/lib/admin-auth'

const updateTeamMemberSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  role: z.string().trim().min(1).max(120).optional(),
  image: z.string().trim().min(1).max(1_500_000).optional(),
  specialty: z.string().trim().max(120).nullable().optional(),
  quote: z.string().trim().max(600).nullable().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
})

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = updateTeamMemberSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message || 'Invalid update data' },
      { status: 400 }
    )
  }

  const data = parsed.data

  try {
    const existing = await prisma.$queryRaw<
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
      SELECT "id", "name", "role", "image", "specialty", "quote", "isPublished", "sortOrder"
      FROM "WebsiteTeamMember"
      WHERE "id" = ${id}
      LIMIT 1
    `

    if (!existing[0]) {
      return NextResponse.json({ success: false, error: 'Team member not found' }, { status: 404 })
    }

    const current = existing[0]
    const nextName = data.name ?? current.name
    const nextRole = data.role ?? current.role
    const nextImage = data.image ?? current.image
    const nextSpecialty =
      data.specialty === undefined ? current.specialty : data.specialty?.trim() || null
    const nextQuote = data.quote === undefined ? current.quote : data.quote?.trim() || null
    const nextPublished = data.isPublished ?? current.isPublished
    const nextSortOrder = data.sortOrder ?? current.sortOrder

    const updated = await prisma.$queryRaw<typeof existing>`
      UPDATE "WebsiteTeamMember"
      SET
        "name" = ${nextName},
        "role" = ${nextRole},
        "image" = ${nextImage},
        "specialty" = ${nextSpecialty},
        "quote" = ${nextQuote},
        "isPublished" = ${nextPublished},
        "sortOrder" = ${nextSortOrder},
        "updatedAt" = CURRENT_TIMESTAMP
      WHERE "id" = ${id}
      RETURNING "id", "name", "role", "image", "specialty", "quote", "isPublished", "sortOrder"
    `

    revalidatePath('/about')

    return NextResponse.json({ success: true, data: updated[0] })
  } catch (error) {
    console.error('Failed to update team member:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update team member' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params

  try {
    const deleted = await prisma.$queryRaw<Array<{ id: string }>>`
      DELETE FROM "WebsiteTeamMember"
      WHERE "id" = ${id}
      RETURNING "id"
    `

    if (!deleted[0]) {
      return NextResponse.json({ success: false, error: 'Team member not found' }, { status: 404 })
    }

    revalidatePath('/about')

    return NextResponse.json({ success: true, data: { id } })
  } catch (error) {
    console.error('Failed to delete team member:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete team member' },
      { status: 500 }
    )
  }
}
