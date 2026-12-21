import { get } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Serves an image straight out of the database. Vercel has no writable disk,
 * so uploaded pictures live in the `media` table (Turso in production).
 */
export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const numeric = Number(id);
  if (!Number.isInteger(numeric) || numeric <= 0) {
    return new Response("Not found", { status: 404 });
  }

  const row = await get<{ data: Uint8Array | ArrayBuffer; mime: string }>(
    "SELECT data, mime FROM media WHERE id = ?",
    numeric
  );
  if (!row) return new Response("Not found", { status: 404 });

  const bytes = row.data instanceof Uint8Array ? row.data : new Uint8Array(row.data);

  return new Response(bytes as unknown as BodyInit, {
    headers: {
      "Content-Type": row.mime || "image/jpeg",
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
