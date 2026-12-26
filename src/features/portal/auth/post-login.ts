import { PORTAL_PATHS } from "./constants";

// Signed-in sections (first segment after /portal). Extend with each new section.
const APP_SECTIONS = new Set([
  "dashboard",
  "file-service",
  "auto-managed",
  "api-keys",
  "billing",
  "settings",
  "support",
]);

/**
 * Where to go after sign-in: only a known portal section (locale-free path),
 * never an outside or protocol-relative URL from `?next=`.
 */
export function resolvePostLoginDestination(next: string | null): string {
  if (!next || !next.startsWith(`${PORTAL_PATHS.root}/`)) return PORTAL_PATHS.dashboard;
  if (next.includes("//") || next.includes("\\")) return PORTAL_PATHS.dashboard;
  const section = next.slice(PORTAL_PATHS.root.length + 1).split(/[/?#]/, 1)[0] ?? "";
  if (!APP_SECTIONS.has(section)) return PORTAL_PATHS.dashboard;
  return next;
}
