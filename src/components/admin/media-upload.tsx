"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ACCEPT } from "@/lib/media";

/**
 * Phone photos are 3–8 MB and a scan is often 5 MB, which is too big to push
 * through a serverless request as-is. Images are shrunk in the browser first;
 * everything else (PDF, docx, video, audio, zip) is uploaded untouched.
 */

type Row = {
  id: string;
  name: string;
  size: number;
  status: "queued" | "uploading" | "done" | "error";
  url?: string;
  note?: string;
};

const MAX_IMAGE_EDGE = 1600;

async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") return file;

  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;

  const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 800_000) return file;

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));

  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  // Keep transparency where it exists, otherwise a JPEG is much smaller.
  const transparent = /png|webp|gif|avif/.test(file.type);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, transparent ? "image/png" : "image/jpeg", 0.86)
  );
  if (!blob || blob.size >= file.size) return file;

  const ext = transparent ? "png" : "jpg";
  return new File([blob], `${file.name.replace(/\.\w+$/, "") || "photo"}.${ext}`, {
    type: transparent ? "image/png" : "image/jpeg",
  });
}

function pretty(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MediaUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const router = useRouter();

  async function uploadAll(files: File[]) {
    if (!files.length) return;
    setBusy(true);
    setError("");

    const queue: Row[] = files.map((file, i) => ({
      id: `${Date.now()}-${i}-${file.name}`,
      name: file.name,
      size: file.size,
      status: "queued",
    }));
    setRows(queue);

    const done: string[] = [];
    for (let i = 0; i < files.length; i += 1) {
      const row = queue[i];
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: "uploading" } : r)));
      try {
        const prepared = await shrink(files[i]);
        const form = new FormData();
        form.append("files", prepared);
        const response = await fetch("/api/media", { method: "POST", body: form });
        const data = (await response.json()) as { url?: string; error?: string };
        if (!response.ok || !data.url) throw new Error(data.error || "Upload failed");
        done.push(data.url);
        setRows((prev) =>
          prev.map((r) =>
            r.id === row.id ? { ...r, status: "done", url: data.url, size: prepared.size, note: undefined } : r
          )
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : "Upload failed";
        setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: "error", note: message } : r)));
      }
    }

    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
    if (done.length) router.refresh();
  }

  const finished = rows.filter((r) => r.status === "done").length;
  const failed = rows.filter((r) => r.status === "error").length;

  return (
    <div
      className={`media-uploader${dragging ? " is-dragging" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        void uploadAll(Array.from(event.dataTransfer.files));
      }}
    >
      <input
        ref={inputRef}
        id="media-file"
        type="file"
        multiple
        accept={ACCEPT}
        hidden
        onChange={(event) => void uploadAll(Array.from(event.target.files || []))}
      />

      <div className="media-drop">
        <svg className="media-drop-icon" viewBox="0 0 24 24" aria-hidden="true" width="22" height="22">
          <path
            d="M12 16V4m0 0L7 9m5-5 5 5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div>
          <label htmlFor="media-file" className={`btn btn-primary ${busy ? "is-busy" : ""}`}>
            {busy ? "Uploading…" : "Choose files"}
          </label>
          <span className="media-drop-hint"> or drop them here</span>
        </div>
        <p className="help">
          ছবি, PDF, Word/Pages, Excel, PowerPoint, টেক্সট, CSV, ভিডিও, অডিও, ZIP — সব চলবে। একসাথে ১০টা পর্যন্ত।
          ছবি নিজে থেকে ছোট হয়ে যায় (1600px), বাকি ফাইল যেমন আছে তেমনই থাকে।
        </p>
        <div className="media-kinds" aria-hidden="true">
          <span>JPG · PNG · WebP · SVG</span>
          <span>PDF · DOCX · XLSX · PPTX · TXT · CSV</span>
          <span>MP4 · WebM · MP3 · WAV</span>
          <span>ZIP · RAR · 7Z</span>
        </div>
      </div>

      {error && <p className="media-error">{error}</p>}

      {rows.length > 0 && (
        <ul className="media-queue">
          {rows.map((row) => (
            <li key={row.id} data-state={row.status}>
              <span className={`media-queue-dot ${row.status}`} aria-hidden="true" />
              <span className="media-queue-name" title={row.name}>
                {row.name}
              </span>
              <span className="media-queue-size">{pretty(row.size)}</span>
              <span className="media-queue-state">
                {row.status === "done" ? "saved" : row.status === "error" ? row.note : row.status}
              </span>
            </li>
          ))}
        </ul>
      )}

      {finished > 0 && (
        <p className="media-ok">
          ✓ {finished} file{finished === 1 ? "" : "s"} saved{failed ? ` · ${failed} failed` : ""} — URL নিচের তালিকা থেকে
          কপি করুন।
        </p>
      )}
    </div>
  );
}
