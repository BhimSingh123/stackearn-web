import { NextResponse } from 'next/server';
import { sanitizeDbErrorMessage } from '@/lib/server/mongo-connection';
import { repoGetHealthReport } from '@/lib/server/mongo-repo';

export async function GET() {
  try {
    const report = await repoGetHealthReport();
    return NextResponse.json({
      success: true,
      data: report,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: sanitizeDbErrorMessage(err),
      },
      { status: 503 }
    );
  }
}
