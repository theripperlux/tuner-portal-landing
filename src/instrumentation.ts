/**
 * Runs once when a server instance starts. In production the site refuses
 * to start without the settings it can't run safely without — better a
 * failed deploy than a live site that lets every visitor share one backend
 * rate limit.
 */
const REQUIRED_IN_PRODUCTION = [
  // Where applications, leads and live chat are sent.
  'BACKEND_API_URL',
  // Lets the backend rate-limit per real visitor (same value as the backend).
  'INTERNAL_PROXY_SECRET',
  // Signs the dyno configurator's short-lived tokens.
  'DYNO_SIGNING_SECRET',
] as const;

export function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NODE_ENV !== 'production') return;

  const problems: string[] = [];
  const missing = REQUIRED_IN_PRODUCTION.filter((name) => !process.env[name]?.trim());
  if (missing.length > 0) {
    problems.push(`Missing required environment variables: ${missing.join(', ')} (see .env.example)`);
  }
  if (problems.length > 0) {
    // Exit instead of starting a server that answers every request with 500 —
    // the process manager then shows the failed start with this reason.
    console.error(`[startup] Refusing to start:\n- ${problems.join('\n- ')}`);
    process.exit(1);
  }
  if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) {
    console.warn(
      '[startup] NEXT_PUBLIC_TURNSTILE_SITE_KEY is not set — public forms run without bot protection.',
    );
  }
}
