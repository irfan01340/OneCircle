import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, extractTokenFromHeader } from '@/lib/auth';
import { getVideoFeed } from '@/lib/videoFeedQueries';
import { clampLimit } from '@/lib/pagination';

export async function GET(request: NextRequest) {
  try {
    const token = extractTokenFromHeader(request.headers.get('authorization') || '');
    const decoded = token ? verifyToken(token) : null;
    const viewerId = decoded?.id ?? 0;

    const limit = clampLimit(request.nextUrl.searchParams.get('limit'), 10);
    const before = request.nextUrl.searchParams.get('before');
    const beforeId = before ? Number(before) : null;

    const { items, nextCursor } = await getVideoFeed({
      kind: 'video',
      viewerId,
      beforeId: Number.isFinite(beforeId as number) ? beforeId : null,
      limit,
    });

    return NextResponse.json({ items, nextCursor });
  } catch (error) {
    console.error('Get videos error:', error);
    return NextResponse.json({ error: 'Failed to fetch videos' }, { status: 500 });
  }
}
