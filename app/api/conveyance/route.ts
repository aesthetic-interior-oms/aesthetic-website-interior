import { Prisma } from '@/lib/generated/prisma/client';
import { prisma } from '@/lib/prisma';
import { authorizeConveyanceRequest, invalidJsonResponse } from '@/lib/conveyance-api';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const billSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format'),
  from: z.string().trim().min(1).max(200),
  to: z.string().trim().min(1).max(200),
  mode: z.string().trim().min(1).max(80),
  purpose: z.string().trim().min(1).max(500),
  amount: z.number().finite().nonnegative(),
}).strict();

const createSchema = z.object({
  clientName: z.string().trim().min(1).max(200),
  clientLocation: z.string().trim().min(1).max(300),
  bills: z.array(billSchema),
}).strict();

function parseBody(request: Request, schema: typeof createSchema) {
  return request.json().then((body) => schema.safeParse(body));
}

export async function GET(request: Request) {
  const denied = authorizeConveyanceRequest(request);
  if (denied) return denied;

  try {
    const records = await prisma.conveyance.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return NextResponse.json({ success: true, data: records });
  } catch (error) {
    console.error('Error listing conveyance records:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch conveyance records' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const denied = authorizeConveyanceRequest(request);
  if (denied) return denied;

  let result;
  try {
    result = await parseBody(request, createSchema);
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
    const record = await prisma.conveyance.create({
      data: {
        ...result.data,
        bills: result.data.bills as Prisma.InputJsonValue,
      },
    });
    return NextResponse.json({ success: true, data: record }, { status: 201 });
  } catch (error) {
    console.error('Error creating conveyance record:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create conveyance record' },
      { status: 500 }
    );
  }
}
