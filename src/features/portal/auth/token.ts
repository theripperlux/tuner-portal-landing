/** Reads a JWT's payload without verifying it (the backend verifies). */
export function decodeTokenPayload(token: string): Record<string, unknown> | null {
  try {
    const segment = token.split(".")[1];
    if (!segment) return null;
    const parsed: unknown = JSON.parse(Buffer.from(segment, "base64url").toString("utf8"));
    if (typeof parsed !== "object" || parsed === null) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function ensureOriginUrl(host: string): string {
  if (host.startsWith("http://") || host.startsWith("https://")) return host;
  return `http://${host}`;
}
