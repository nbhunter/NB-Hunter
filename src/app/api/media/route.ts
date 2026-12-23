import { currentUser } from "@/lib/auth";
import { get } from "@/lib/db";
import { maxBytesFor, mimeFor, prettyBytes, specFor, tooBigMessage } from "@/lib/media";

export const dynamic = "force-dynamic";

const MAX_FILES = 10;

type Stored = {
  id: number;
  url: string;
  name: string;
  mime: string;
  kind: string;
  size: number;
};

type Rejected = { name: string; reason: string };

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Not signed in" }, { status: 401 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Could not read the upload" }, { status: 400 });
  }

  // The form posts `files` (many); older single-file callers post `file`.
  const incoming = [...form.getAll("files"), form.get("file")].filter(
    (entry): entry is File => entry instanceof File && entry.size > 0
  );
  if (!incoming.length) {
    return Response.json({ error: "No file received" }, { status: 400 });
  }
  if (incoming.length > MAX_FILES) {
    return Response.json({ error: `Upload ${MAX_FILES} files at a time, please` }, { status: 413 });
  }

  const alt = String(form.get("alt") || "").slice(0, 160);
  const stored: Stored[] = [];
  const rejected: Rejected[] = [];

  for (const file of incoming) {
    const name = (file.name || "upload").split(/[\\/]/).pop()!.slice(0, 120);
    const spec = specFor(name, file.type);
    if (!spec) {
      rejected.push({
        name,
        reason: "That format is not on the list yet — images, PDFs, Office/OpenDocument files, text, video, audio or archives.",
      });
      continue;
    }
    if (file.size > maxBytesFor(spec.kind)) {
      rejected.push({ name, reason: tooBigMessage(spec.kind, file.size) });
      continue;
    }

    const mime = mimeFor(name, file.type);
    const bytes = new Uint8Array(await file.arrayBuffer());

    const row = await get<{ id: number }>(
      "INSERT INTO media (filename, mime, size, alt, data) VALUES (?, ?, ?, ?, ?) RETURNING id",
      name,
      mime,
      bytes.byteLength,
      alt,
      bytes
    );

    const id = Number(row?.id ?? 0);
    if (!id) {
      rejected.push({ name, reason: "The file could not be saved" });
      continue;
    }
    stored.push({ id, url: `/media/${id}`, name, mime, kind: spec.kind, size: bytes.byteLength });
  }

  if (!stored.length) {
    return Response.json(
      { error: rejected[0]?.reason || "Nothing could be saved", rejected },
      { status: 415 }
    );
  }

  return Response.json({
    uploaded: stored,
    rejected,
    // kept for older callers that only looked at the first file
    id: stored[0].id,
    url: stored[0].url,
    size: stored[0].size,
    message: `${stored.length} file${stored.length === 1 ? "" : "s"} saved (${prettyBytes(
      stored.reduce((sum, f) => sum + f.size, 0)
    )})`,
  });
}
