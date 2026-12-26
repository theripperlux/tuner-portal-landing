import 'server-only';

import { revalidatePath } from 'next/cache';
import { ACTIVE_LOCALES } from '@/config/site';

/**
 * Immediately invalidates public showcase pages, homepage featured strip,
 * and sitemap whenever a reference is published, edited, or unpublished.
 */
export function revalidateShowcasePages(): void {
  try {
    revalidatePath('/sitemap.xml');
    for (const locale of ACTIVE_LOCALES) {
      revalidatePath(`/${locale}`);
      revalidatePath(`/${locale}/powered-by-tunerportal`);
    }
  } catch {
    // Safe no-op outside Next.js request context (e.g. unit tests / CLI scripts)
  }
}
