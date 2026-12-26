import { PortalApiError } from "@/features/portal/api";
import { BACKEND_URL } from "@/features/portal/auth/request-context";
import { getPortalSession } from "@/features/portal/auth/session";
import { getTicket } from "@/features/portal/support/api";

const OBJECT_ID = /^[a-f0-9]{24}$/i;
const STORED_NAME = /^[0-9a-f-]{36}(\.[a-z0-9]{1,10})?$/i;

/**
 * Streams an attachment of one of the signed-in account's own tickets. The
 * backend serves these files by unguessable name; here the name must also
 * belong to a message of a ticket the account can read.
 */
export async function GET(_request: Request, { params }: RouteContext<"/api/portal/support/[id]/attachments/[name]">) {
  const { id, name } = await params;
  if (!OBJECT_ID.test(id) || !STORED_NAME.test(name)) return new Response("Not found", { status: 404 });
  if (!(await getPortalSession())) return new Response("Unauthorized", { status: 401 });

  let original: string | null = null;
  try {
    const ticket = await getTicket(id);
    for (const m of ticket.messages) {
      if (m.attachment && m.attachment.storedName === name) original = m.attachment.name;
    }
  } catch (err) {
    const status = err instanceof PortalApiError && err.status === 404 ? 404 : 502;
    return new Response(status === 404 ? "Not found" : "Unavailable", { status });
  }
  if (original === null) return new Response("Not found", { status: 404 });

  let upstream: Response;
  try {
    upstream = await fetch(`${BACKEND_URL}/marketplace-attachments/${encodeURIComponent(name)}`, { cache: "no-store" });
  } catch {
    return new Response("Unavailable", { status: 502 });
  }
  if (!upstream.ok || !upstream.body) {
    return new Response(upstream.status === 404 ? "Not found" : "Unavailable", {
      status: upstream.status === 404 ? 404 : 502,
    });
  }
  const headers = new Headers({
    "Content-Type": "application/octet-stream",
    "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(original)}`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  const length = upstream.headers.get("content-length");
  if (length) headers.set("Content-Length", length);
  return new Response(upstream.body, { status: 200, headers });
}
