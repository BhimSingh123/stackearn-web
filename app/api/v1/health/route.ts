import { NextResponse } from 'next/server';
import { getDbMode, isMongoConfigured, readDb } from '@/lib/server/db';

export async function GET() {
  try {
    const db = await readDb();
    return NextResponse.json({
      success: true,
      data: {
        status: 'healthy',
        service: 'stackearn-cms-api',
        version: '1.0.0',
        database: {
          mode: getDbMode(),
          mongoConfigured: isMongoConfigured(),
          collectionsReady: 29,
          counts: {
            pages: db.pages.length,
            services: db.services.length,
            industries: db.industries.length,
            projects: db.projects.length,
            blogs: db.blogs.length,
            leads: db.leads.length,
            users: db.users.length,
          },
        },
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Health check failed',
      },
      { status: 500 }
    );
  }
}
