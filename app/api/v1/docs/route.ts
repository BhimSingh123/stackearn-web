import { NextRequest, NextResponse } from 'next/server';
import { getOpenApiSpec } from '@/lib/server/openapi-spec';

export async function GET(req: NextRequest) {
  const origin =
    process.env.APP_URL ||
    `${req.nextUrl.protocol}//${req.nextUrl.host}`;
  return NextResponse.json(getOpenApiSpec(origin));
}
