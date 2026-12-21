import { currentUser } from "@/lib/auth";
import { get } from "@/lib/db";

export const dynamic = "force-dynamic";

const MAX_BYTES = 4 * 1024 * 1024; // Vercel caps a request body at 4.5 MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Not signed in" }, { status: 401 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Could not read the upload" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "No image received" }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return Response.json({ error: "Only JPG, PNG, WebP, GIF or AVIF images" }, { status: 415 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ error: "That image is over 4 MB even after resizing" }, { status: 413 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const alt = String(form.get("alt") || "").slice(0, 160);
  const filename = (file.name || "upload").slice(0, 120);

  const row = await get<{ id: number }>(
    "INSERT INTO media (filename, mime, size, alt, data) VALUES (?, ?, ?, ?, ?) RETURNING id",
    filename,
    file.type,
    bytes.byteLength,
    alt,
    bytes
  );

  const id = Number(row?.id ?? 0);
  if (!id) return Response.json({ error: "The image could not be saved" }, { status: 500 });

  return Response.json({ id, url: `/media/${id}`, size: bytes.byteLength });
}
