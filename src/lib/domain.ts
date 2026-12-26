const HOST_REGEX =
  /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;

/** "https://www.Portal.com/foo" → "www.portal.com". */
export function cleanHost(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/[/?#].*$/, "")
    .replace(/:\d+$/, "")
    .replace(/\.+$/, "")
    .toLowerCase();
}

export function isValidHost(host: string): boolean {
  return HOST_REGEX.test(host);
}

/** "yourcompany.com" or "www.yourcompany.com" → admin./portal. suggestions. */
export function suggestDomains(raw: string): { admin: string; portal: string } | null {
  const host = cleanHost(raw).replace(/^www\./, "");
  if (!isValidHost(host)) return null;
  return { admin: `admin.${host}`, portal: `portal.${host}` };
}

/** Backend-valid internal identifier from a company name; "" if nothing usable. */
export function slugify(source: string): string {
  const slug = source
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 34)
    .replace(/-+$/g, "");
  return SLUG_REGEX.test(slug) ? slug : "";
}
