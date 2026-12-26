import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { isAuthorizedShowcaseAdmin } from '@/lib/showcase/adminAuth';

export const dynamic = 'force-dynamic';

const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
};

const MAX_BYTES = 3 * 1024 * 1024; // 3 MB

function detectImageExtension(buf: Buffer, mime: string): string | null {
  if (buf.length < 12) return null;
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  // WebP (RIFF....WEBP)
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  // AVIF (....ftypavif / ftypavis)
  if (buf.toString('ascii', 4, 8) === 'ftyp' && buf.toString('ascii', 8, 12).startsWith('avi')) return 'avif';
  // SVG (only safe sanitized SVG without script tags or event handlers)
  if (mime === 'image/svg+xml') {
    const text = buf.toString('utf-8').trim();
    if (
      text.includes('<svg') &&
      !/<script\b/i.test(text) &&
      !/\son[a-z]+\s*=/i.test(text) &&
      !/javascript:/i.test(text)
    ) {
      return 'svg';
    }
  }
  return null;
}

/**
 * PHASE 10 — Safe admin-only upload for approved customer logos & 1440x900 screenshots.
 */
export async function POST(req: NextRequest) {
  if (!(await isAuthorizedShowcaseAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
  }

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: 'Invalid form data.' }, { status: 400, headers: PRIVATE_HEADERS });
  }

  const kind = formData.get('kind') === 'logo' ? 'logo' : 'screenshot';
  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Image file is required.' }, { status: 400, headers: PRIVATE_HEADERS });
  }

  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: 'File must be between 1 byte and 3 MB.' },
      { status: 400, headers: PRIVATE_HEADERS }
    );
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const ext = detectImageExtension(buf, file.type);
  if (!ext) {
    return NextResponse.json(
      { error: 'Unsupported or unsafe image format. Use WebP, AVIF, PNG, JPEG, or safe SVG.' },
      { status: 400, headers: PRIVATE_HEADERS }
    );
  }

  const filename = `${kind}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  const outDir = path.join(process.cwd(), 'public', 'uploads', 'showcase');
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(path.join(outDir, filename), buf);

  return NextResponse.json(
    { path: `/uploads/showcase/${filename}` },
    { status: 201, headers: PRIVATE_HEADERS }
  );
}
