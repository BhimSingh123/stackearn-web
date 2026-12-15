import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-helpers';
import { subscribeNotifications } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const ctx = await authenticateRequest(req);
  if (!ctx) return apiError('Authentication required.', 401);

  const encoder = new TextEncoder();
  let cleanup = () => {};

  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(
        encoder.encode(
          `event: connected\ndata: ${JSON.stringify({ ok: true, userId: ctx.user.id })}\n\n`
        )
      );

      const unsubscribe = subscribeNotifications((notification) => {
        controller.enqueue(
          encoder.encode(
            `event: notification\ndata: ${JSON.stringify(notification)}\n\n`
          )
        );
      });

      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(': keepalive\n\n'));
        } catch {
          clearInterval(heartbeat);
        }
      }, 25000);

      cleanup = () => {
        clearInterval(heartbeat);
        unsubscribe();
      };
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
