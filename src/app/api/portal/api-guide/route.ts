import { PortalApiError, portalFetchResponse } from "@/features/portal/api";
import { getPortalSession } from "@/features/portal/auth/session";

/** The integration guide as a PDF (rendered by the backend from PUBLIC_API_GUIDE.md). Signed-in accounts only. */
export async function GET() {
  if (!(await getPortalSession())) return new Response("Unauthorized", { status: 401 });
  let upstream: Response;
  try {
    upstream = await portalFetchResponse("/admin/api-guide/pdf");
  } catch (err) {
    return new Response("Unavailable", { status: err instanceof PortalApiError ? err.status : 502 });
  }
  if (!upstream.ok || !upstream.body) return new Response("Unavailable", { status: 502 });
  const headers = new Headers({
    "Content-Type": "application/pdf",
    "Content-Disposition": 'attachment; filename="api-integration-guide.pdf"',
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  const length = upstream.headers.get("content-length");
  if (length) headers.set("Content-Length", length);
  return new Response(upstream.body, { status: 200, headers });
}
