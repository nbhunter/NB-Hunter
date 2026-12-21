"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Phone photos are 3–8 MB, which is too big to push through a serverless
 * request. The browser shrinks the picture to a sensible web size first, then
 * uploads it — so a phone camera roll works without any extra app.
 */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;

  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;

  const MAX = 1600;
  const scale = Math.min(1, MAX / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 800_000) return file;

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));

  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
  if (!blob) return file;

  return new File([blob], `${file.name.replace(/\.\w+$/, "") || "photo"}.jpg`, { type: "image/jpeg" });
}

export default function MediaUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [last, setLast] = useState<string | null>(null);
  const router = useRouter();

  async function upload(file: File) {
    setBusy(true);
    setError("");
    try {
      const prepared = await shrink(file);
      const form = new FormData();
      form.append("file", prepared);

      const response = await fetch("/api/media", { method: "POST", body: form });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) throw new Error(data.error || "Upload failed");

      setLast(data.url);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="media-upload">
      <input
        ref={inputRef}
        id="media-file"
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
        }}
      />

      <label htmlFor="media-file" className={`btn btn-primary ${busy ? "is-busy" : ""}`}>
        {busy ? "Uploading…" : "＋ Upload a photo"}
      </label>

      <p className="help" style={{ margin: 0 }}>
        Camera roll বা ক্যামেরা — দুটোই চলবে। ছবি নিজে থেকে ছোট (max 1600px) হয়ে সেভ হয়,
        তাই ফোনের ডাটাও কম লাগে।
      </p>

      {error && <p className="media-error">{error}</p>}
      {last && <p className="media-ok">✓ আপলোড হয়েছে — URL: <code>{last}</code></p>}
    </div>
  );
}
