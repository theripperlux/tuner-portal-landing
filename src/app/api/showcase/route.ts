import { NextResponse } from 'next/server';
import { getPublicShowcaseData } from '@/lib/showcase/store';

export const dynamic = 'force-dynamic';

/**
 * Public read-only showcase endpoint.
 * Strictly returns ONLY server-side allowlisted public fields for approved,
 * classified, domain-verified, non-test, published references.
 */
export async function GET() {
  const payload = await getPublicShowcaseData();
  return NextResponse.json(payload, {
    status: 200,
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
