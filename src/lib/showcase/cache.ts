import 'server-only';

import { revalidatePath } from 'next/cache';
import { ACTIVE_LOCALES } from '@/config/site';

/**
 * PHASE 21 & 23 — Immediately invalidates public showcase pages, public showcase API,
 * homepage sections, and sitemap whenever a reference's privacy mode or publication
 * status changes (including MAKE PRIVATE IMMEDIATELY).
 */
export function revalidateShowcasePages(): void {
  try {
    revalidatePath('/sitemap.xml');
    revalidatePath('/api/showcase');
    for (const locale of ACTIVE_LOCALES) {
      revalidatePath(`/${locale}`);
      revalidatePath(`/${locale}/powered-by-tunerportal`);
    }
  } catch {
    // Safe no-op outside Next.js request context (e.g. unit tests / CLI scripts)
  }
}
