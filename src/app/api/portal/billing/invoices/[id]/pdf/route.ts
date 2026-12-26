import { PortalApiError, portalFetchResponse } from "@/features/portal/api";
import { getPortalSession } from "@/features/portal/auth/session";

const OBJECT_ID = /^[a-f0-9]{24}$/i;

/** Streams one of the signed-in account's own platform invoices as a PDF download. */
export async function GET(_request: Request, { params }: RouteContext<"/api/portal/billing/invoices/[id]/pdf">) {
  const { id } = await params;
  if (!OBJECT_ID.test(id)) return new Response("Not found", { status: 404 });
  if (!(await getPortalSession())) return new Response("Unauthorized", { status: 401 });

  let upstream: Response;
  try {
    upstream = await portalFetchResponse(`/admin/billing/invoices/${id}/pdf`);
  } catch (err) {
    const status = err instanceof PortalApiError ? err.status : 502;
    return new Response("Unavailable", { status });
  }
  if (!upstream.ok || !upstream.body) {
    return new Response(upstream.status === 404 ? "Not found" : "Unavailable", {
      status: upstream.status === 404 ? 404 : 502,
    });
  }

  const disposition = upstream.headers.get("content-disposition");
  const headers = new Headers({
    "Content-Type": "application/pdf",
    "Content-Disposition":
      disposition && disposition.toLowerCase().startsWith("attachment")
        ? disposition
        : "attachment; filename=invoice.pdf",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  const length = upstream.headers.get("content-length");
  if (length) headers.set("Content-Length", length);
  return new Response(upstream.body, { status: 200, headers });
}
