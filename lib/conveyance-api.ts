import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';

/** Require a server-configured bearer token for the mobile conveyance API. */
export function authorizeConveyanceRequest(request: Request) {
  const expectedToken = process.env.CONVEYANCE_API_KEY;

  if (!expectedToken || expectedToken.length < 32) {
    return NextResponse.json(
      { success: false, error: 'Conveyance API authentication is not configured' },
      { status: 503 }
    );
  }

  const authorization = request.headers.get('authorization') ?? '';
  const suppliedToken = authorization.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length)
    : '';
  const expected = Buffer.from(expectedToken);
  const supplied = Buffer.from(suppliedToken);

  if (
    supplied.length !== expected.length ||
    !timingSafeEqual(supplied, expected)
  ) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  return null;
}

export function invalidJsonResponse() {
  return NextResponse.json(
    { success: false, error: 'Request body must be valid JSON' },
    { status: 400 }
  );
}
