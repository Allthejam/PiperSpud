import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const ALLOWED_HOSTS = new Set([
  'firebasestorage.googleapis.com',
  'storage.googleapis.com',
  'i.ytimg.com',
  'img.youtube.com',
  'api.qrserver.com',
  'spudthepiper.com',
  'www.spudthepiper.com',
  'lh3.googleusercontent.com',
  'images.unsplash.com',
]);

/**
 * Same-origin image proxy for HTML5 Canvas PNG poster exports.
 * Allows Firebase Storage, YouTube thumbnails, and QR codes to render onto <canvas>
 * without browser CORS tainting.
 */
export async function GET(req: NextRequest) {
  try {
    const targetUrl = req.nextUrl.searchParams.get('url');
    if (!targetUrl) {
      return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
    }

    let parsed: URL;
    try {
      parsed = new URL(targetUrl);
    } catch {
      return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
    }

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return NextResponse.json({ error: 'Unsupported protocol' }, { status: 400 });
    }

    if (!ALLOWED_HOSTS.has(parsed.hostname.toLowerCase())) {
      return NextResponse.json({ error: `Host not allowed: ${parsed.hostname}` }, { status: 403 });
    }

    const upstream = await fetch(parsed.toString(), {
      cache: 'no-store',
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `Upstream image returned ${upstream.status}` },
        { status: upstream.status }
      );
    }

    const contentType = upstream.headers.get('content-type') || 'image/jpeg';
    if (!contentType.startsWith('image/')) {
      return NextResponse.json({ error: 'URL did not return an image' }, { status: 400 });
    }

    const buffer = await upstream.arrayBuffer();
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (err: any) {
    console.error('[Marketing Image Proxy Error]:', err);
    return NextResponse.json({ error: err?.message || 'Proxy error' }, { status: 500 });
  }
}
