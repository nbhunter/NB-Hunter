import { get } from "@/lib/db";
import { mimeFor } from "@/lib/media";

export const dynamic = "force-dynamic";

/**
 * Serves anything in the media table — images, PDFs, documents, video, audio.
 *
 * Vercel has no writable disk, so uploads live in the database and come back
 * out through here. Two things matter for the bigger formats:
 *
 *  · `Accept-Ranges` + 206 responses, so a <video> can seek without pulling the
 *    whole file and mobile players can start before the end arrives;
 *  · a correct Content-Type plus Content-Disposition, so a PDF opens in the
 *    browser tab while a .docx downloads instead of rendering as noise.
 */

const INLINE_OK = new Set(["image", "video", "audio", "text"]);

function disposition(header: string, filename: string) {
  // ASCII-safe fallback + RFC 5987 for anything with Bangla or accents in it.
  const ascii = filename.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "'");
  return `${header}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}

function headerMime(mime: string, filename: string) {
  if (mime.includes("text/")) return "text/plain; charset=utf-8";
  return mimeFor(filename, mime);
}

export async function GET(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const numeric = Number(id);
  if (!Number.isInteger(numeric) || numeric <= 0) return new Response("Not found", { status: 404 });

  const row = await get<{ data: Uint8Array | ArrayBuffer; mime: string; filename: string; size: number }>(
    "SELECT data, mime, filename, size FROM media WHERE id = ?",
    numeric
  );
  if (!row) return new Response("Not found", { status: 404 });

  const bytes = row.data instanceof Uint8Array ? row.data : new Uint8Array(row.data);
  const total = bytes.byteLength;
  const type = headerMime(row.mime || "application/octet-stream", row.filename || `file-${numeric}`);
  const url = new URL(request.url);
  const wantsDownload = url.searchParams.get("download") === "1";
  const major = (row.mime || "").split("/")[0];
  // PDFs open in the tab; Office files download (there is nothing to render).
  const isInline = INLINE_OK.has(major) || row.mime === "application/pdf";

  const headers = new Headers({
    "Content-Type": type,
    "Cache-Control": "public, max-age=31536000, immutable",
    "Accept-Ranges": "bytes",
    "Last-Modified": new Date().toUTCString(),
    "Content-Disposition": disposition(wantsDownload || !isInline ? "attachment" : "inline", row.filename || `file-${numeric}`),
    "X-Content-Type-Options": "nosniff",
  });

  const range = request.headers.get("range");
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (match) {
      const [, rawStart, rawEnd] = match;
      let start = rawStart ? Number(rawStart) : 0;
      let end = rawEnd ? Number(rawEnd) : total - 1;
      if (!rawStart && rawEnd) {
        // "bytes=-500" means the last 500 bytes
        start = Math.max(0, total - Number(rawEnd));
        end = total - 1;
      }
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${total}` },
        });
      }
      end = Math.min(end, total - 1);
      const slice = bytes.subarray(start, end + 1);
      headers.set("Content-Range", `bytes ${start}-${end}/${total}`);
      headers.set("Content-Length", String(slice.byteLength));
      return new Response(slice as unknown as BodyInit, { status: 206, headers });
    }
  }

  headers.set("Content-Length", String(total));
  if (request.method === "HEAD") return new Response(null, { status: 200, headers });
  return new Response(bytes as unknown as BodyInit, { status: 200, headers });
}

export async function HEAD(request: Request, ctx: { params: Promise<{ id: string }> }) {
  return GET(request, ctx);
}
