/** Submissions faster than this after the form rendered are treated as bots. */
const MIN_FILL_MS = 2_500;

export interface BotSignals {
  /** Honeypot: a visually hidden field humans never fill. */
  website: string;
  /** `Date.now()` when the form rendered. */
  startedAt: number;
}

/**
 * Cheap first filter before Turnstile + backend throttling. A tripped check
 * is answered with a fake success so bots learn nothing.
 */
export function looksLikeBot({ website, startedAt }: BotSignals): boolean {
  if (website.trim() !== "") return true;
  if (!Number.isFinite(startedAt)) return true;
  return Date.now() - startedAt < MIN_FILL_MS;
}
