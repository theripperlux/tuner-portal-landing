export const MAX_KEY_LABEL_LENGTH = 60;
export const MAX_WEBHOOK_URL_LENGTH = 500;

/** https only — the backend refuses anything else. */
export function isValidWebhookUrl(value: string): boolean {
  if (value.length > MAX_WEBHOOK_URL_LENGTH) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.length > 0;
  } catch {
    return false;
  }
}
