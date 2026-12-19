import { NextRequest, NextResponse } from 'next/server';
import {
  createCaptchaChallenge,
  getCaptchaCodeForToken,
  renderCaptchaSvg,
} from '@/lib/captcha';
import { buildPrivateHeaders } from '@/lib/server/api-helpers';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const render = searchParams.get('render');
  const token = searchParams.get('token');

  if (render === 'svg' && token) {
    const code = getCaptchaCodeForToken(token);
    if (!code) {
      return new NextResponse('Expired challenge', {
        status: 404,
        headers: buildPrivateHeaders(),
      });
    }
    const svg = renderCaptchaSvg(code);
    return new NextResponse(svg, {
      status: 200,
      headers: buildPrivateHeaders({
        'Content-Type': 'image/svg+xml; charset=utf-8',
      }),
    });
  }

  const challenge = createCaptchaChallenge();
  return NextResponse.json(
    {
      token: challenge.token,
      expiresAt: challenge.expiresAt,
      imageUrl: `/api/captcha?render=svg&token=${encodeURIComponent(challenge.token)}`,
    },
    {
      status: 200,
      headers: buildPrivateHeaders(),
    }
  );
}
