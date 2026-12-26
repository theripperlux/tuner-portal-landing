import { NextRequest, NextResponse } from 'next/server';
import { submitCustomerOptIn } from '@/lib/showcase/store';
import { customerOptInSchema } from '@/lib/showcase/validation';

export const dynamic = 'force-dynamic';

const optInBuckets = new Map<string, { count: number; resetAt: number }>();

function allowOptIn(ip: string): boolean {
  const now = Date.now();
  const entry = optInBuckets.get(ip);
  if (!entry || entry.resetAt <= now) {
    optInBuckets.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 5) return false;
  entry.count += 1;
  return true;
}

/**
 * PHASE 23 — Voluntary customer showcase participation submission.
 * - Requires explicit opt-in checkbox (`optInConfirmed: true`).
 * - Always queues as UNCLASSIFIED & unpublished pending manual admin review.
 * - Never sends automated emails.
 */
export async function POST(req: NextRequest) {
  const ip =
    req.headers.get('x-real-ip') ||
    req.headers.get('x-forwarded-for')?.split(',').pop()?.trim() ||
    'unknown';

  if (!allowOptIn(ip)) {
    return NextResponse.json(
      { ok: false, error: 'Too many submissions. Please try again later.' },
      { status: 429 }
    );
  }

  const raw = await req.json().catch(() => null);
  const parsed = customerOptInSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || 'Please check your submission fields.',
      },
      { status: 400 }
    );
  }

  // Honeypot silent accept
  if (parsed.data.website) {
    return NextResponse.json({ ok: true, queued: true }, { status: 200 });
  }

  const result = await submitCustomerOptIn({
    companyName: parsed.data.companyName,
    publicCustomerUrl: parsed.data.publicCustomerUrl,
    countryCode: parsed.data.countryCode ?? null,
    publicDescription: parsed.data.publicDescription,
    preferredIntegrationNote: parsed.data.preferredIntegrationNote,
  });

  // Never expose internal database IDs in public response
  return NextResponse.json(
    {
      ok: true,
      queued: true,
      alreadyQueued: result.alreadyQueued,
    },
    { status: 200 }
  );
}
