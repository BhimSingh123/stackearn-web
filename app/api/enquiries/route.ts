import { NextRequest, NextResponse } from 'next/server';
import { processPublicEnquiry } from '@/lib/server/lead-service';

export async function POST(request: NextRequest) {
  const result = await processPublicEnquiry(request);
  return NextResponse.json(result.body, { status: result.status });
}
