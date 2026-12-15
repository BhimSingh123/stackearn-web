import { NextRequest, NextResponse } from 'next/server';
import { processPublicEnquiry } from '@/lib/server/lead-service';

export async function POST(req: NextRequest) {
  const result = await processPublicEnquiry(req);
  return NextResponse.json(result.body, { status: result.status });
}
