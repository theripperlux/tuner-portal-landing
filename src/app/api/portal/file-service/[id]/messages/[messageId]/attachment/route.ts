import { PortalApiError, portalFetchResponse } from "@/features/portal/api";
import { getPortalSession } from "@/features/portal/auth/session";

const OBJECT_ID = /^[a-f0-9]{24}$/i;

/**
 * Streams a chat attachment of one of the signed-in account's files. The
 * backend serves only message attachments here, never the job's own files.
 */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/portal/file-service/[id]/messages/[messageId]/attachment">,
) {
  const { id, messageId } = await params;
  if (!OBJECT_ID.test(id) || !OBJECT_ID.test(messageId)) {
    return new Response("Not found", { status: 404 });
  }
  if (!(await getPortalSession())) return new Response("Unauthorized", { status: 401 });

  let upstream: Response;
  try {
    upstream = await portalFetchResponse(`/admin/file-service/${id}/messages/${messageId}/attachment`);
  } catch (err) {
    const status = err instanceof PortalApiError ? err.status : 502;
    return new Response("Unavailable", { status });
  }
  if (!upstream.ok || !upstream.body) {
    return new Response(upstream.status === 404 ? "Not found" : "Unavailable", {
      status: upstream.status === 404 ? 404 : 502,
    });
  }

  // Always a download, never rendered on this origin (an uploaded HTML or
  // SVG file would otherwise run as the site).
  const disposition = upstream.headers.get("content-disposition");
  const headers = new Headers({
    "Content-Type": "application/octet-stream",
    "Content-Disposition":
      disposition && disposition.toLowerCase().startsWith("attachment") ? disposition : "attachment",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  const length = upstream.headers.get("content-length");
  if (length) headers.set("Content-Length", length);
  return new Response(upstream.body, { status: 200, headers });
}
