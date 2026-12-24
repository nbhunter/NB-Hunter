import { currentMember } from "@/lib/member";
import { markRead, messagesSince, postMessage, roomForMember } from "@/lib/community";

export const dynamic = "force-dynamic";

/**
 * Chat transport.
 *
 * GET  ?since=<id>  → everything newer than that id (polling every few seconds)
 * POST { body }     → appends a message
 *
 * Both routes re-check membership server-side; a room id from another member's
 * URL returns 404, never their messages. Writes require a same-origin request,
 * which stops a third-party page from posting as a signed-in member.
 */

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // same-origin fetches from the app may omit it
  const host = request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function context(ctx: { params: Promise<{ id: string }> }) {
  const member = await currentMember();
  if (!member) return { error: Response.json({ error: "Sign in first" }, { status: 401 }) };
  const { id } = await ctx.params;
  const roomId = Number(id);
  if (!Number.isInteger(roomId) || roomId <= 0) return { error: Response.json({ error: "No such room" }, { status: 404 }) };
  const room = await roomForMember(roomId, member.id);
  if (!room) return { error: Response.json({ error: "No such room" }, { status: 404 }) };
  return { member, roomId };
}

export async function GET(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const found = await context(ctx);
  if ("error" in found) return found.error;
  const { member, roomId } = found;

  const url = new URL(request.url);
  const since = Number(url.searchParams.get("since") || 0);
  const messages = await messagesSince(roomId, member.id, Number.isFinite(since) ? since : 0);
  if (!messages) return Response.json({ error: "No such room" }, { status: 404 });

  const last = messages.length ? messages[messages.length - 1].id : 0;
  if (last) await markRead(roomId, member.id, last);

  return Response.json(
    { messages, me: member.id },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return Response.json({ error: "Cross-origin writes are not allowed" }, { status: 403 });

  const found = await context(ctx);
  if ("error" in found) return found.error;
  const { member, roomId } = found;

  let payload: { body?: unknown };
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }

  const result = await postMessage(roomId, member, String(payload.body ?? ""));
  if (!result.ok) {
    const status = /Slow down/.test(result.error) ? 429 : 400;
    return Response.json({ error: result.error }, { status });
  }

  return Response.json({ ok: true, id: result.id }, { headers: { "Cache-Control": "no-store" } });
}
