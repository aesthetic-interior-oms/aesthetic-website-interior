import { Prisma } from '@/lib/generated/prisma/client';
import { prisma } from '@/lib/prisma';
import { authorizeConveyanceRequest, invalidJsonResponse } from '@/lib/conveyance-api';
import { NextResponse } from 'next/server';
import { z } from 'zod';

type RouteContext = { params: Promise<{ id: string }> };

const billSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format'),
  from: z.string().trim().min(1).max(200),
  to: z.string().trim().min(1).max(200),
  mode: z.string().trim().min(1).max(80),
  purpose: z.string().trim().min(1).max(500),
  amount: z.number().finite().nonnegative(),
}).strict();

const patchSchema = z.object({
  clientName: z.string().trim().min(1).max(200).optional(),
  clientLocation: z.string().trim().min(1).max(300).optional(),
  bills: z.array(billSchema).optional(),
}).strict().refine((body) => Object.keys(body).length > 0, {
  message: 'Provide at least one field to update',
});

export async function GET(request: Request, { params }: RouteContext) {
  const denied = authorizeConveyanceRequest(request);
  if (denied) return denied;
  const { id } = await params;

  try {
    const record = await prisma.conveyance.findUnique({ where: { id } });
    if (!record) {
      return NextResponse.json(
        { success: false, error: 'Conveyance record not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: record });
  } catch (error) {
    console.error('Error fetching conveyance record:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch conveyance record' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const denied = authorizeConveyanceRequest(request);
  if (denied) return denied;
  const { id } = await params;

  let result;
  try {
    result = await request.json().then((body) => patchSchema.safeParse(body));
  } catch {
    return invalidJsonResponse();
  }
  if (!result.success) {
    return NextResponse.json(
      { success: false, error: 'Invalid conveyance data', details: result.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const data = {
      ...result.data,
      ...(result.data.bills !== undefined
        ? { bills: result.data.bills as Prisma.InputJsonValue }
        : {}),
    };
    const record = await prisma.conveyance.update({ where: { id }, data });
    return NextResponse.json({ success: true, data: record });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return NextResponse.json(
        { success: false, error: 'Conveyance record not found' },
        { status: 404 }
      );
    }
    console.error('Error updating conveyance record:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update conveyance record' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const denied = authorizeConveyanceRequest(request);
  if (denied) return denied;
  const { id } = await params;

  try {
    await prisma.conveyance.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Conveyance record deleted' });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return NextResponse.json(
        { success: false, error: 'Conveyance record not found' },
        { status: 404 }
      );
    }
    console.error('Error deleting conveyance record:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete conveyance record' },
      { status: 500 }
    );
  }
}
