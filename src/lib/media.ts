/**
 * One place for "what may be uploaded, how big, and what it is".
 *
 * The library started as photos-only because the only consumer was an avatar.
 * It is now a general media shelf: PDFs, documents, slides, video, audio,
 * archives. Everything is still stored in the `media` table (Vercel has no
 * writable disk) and served by /media/[id], which streams byte ranges so a
 * video can be scrubbed instead of downloaded twice.
 */

export type MediaKind = "image" | "video" | "audio" | "pdf" | "doc" | "sheet" | "slide" | "text" | "archive";

type Spec = { kind: MediaKind; mime: string; label: string };

/** extension → what it is and the mime we will serve it back as */
const BY_EXT: Record<string, Spec> = {
  /* images */
  jpg: { kind: "image", mime: "image/jpeg", label: "JPEG" },
  jpeg: { kind: "image", mime: "image/jpeg", label: "JPEG" },
  png: { kind: "image", mime: "image/png", label: "PNG" },
  webp: { kind: "image", mime: "image/webp", label: "WebP" },
  gif: { kind: "image", mime: "image/gif", label: "GIF" },
  avif: { kind: "image", mime: "image/avif", label: "AVIF" },
  svg: { kind: "image", mime: "image/svg+xml", label: "SVG" },
  ico: { kind: "image", mime: "image/x-icon", label: "Icon" },

  /* documents */
  pdf: { kind: "pdf", mime: "application/pdf", label: "PDF" },
  doc: { kind: "doc", mime: "application/msword", label: "Word" },
  docx: {
    kind: "doc",
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    label: "Word",
  },
  odt: { kind: "doc", mime: "application/vnd.oasis.opendocument.text", label: "Writer" },
  rtf: { kind: "doc", mime: "application/rtf", label: "RTF" },
  txt: { kind: "text", mime: "text/plain; charset=utf-8", label: "Text" },
  md: { kind: "text", mime: "text/markdown; charset=utf-8", label: "Markdown" },
  csv: { kind: "text", mime: "text/csv; charset=utf-8", label: "CSV" },
  json: { kind: "text", mime: "application/json", label: "JSON" },
  xml: { kind: "text", mime: "application/xml", label: "XML" },

  /* spreadsheets & slides */
  xls: { kind: "sheet", mime: "application/vnd.ms-excel", label: "Excel" },
  xlsx: {
    kind: "sheet",
    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    label: "Excel",
  },
  ods: { kind: "sheet", mime: "application/vnd.oasis.opendocument.spreadsheet", label: "Calc" },
  ppt: { kind: "slide", mime: "application/vnd.ms-powerpoint", label: "PowerPoint" },
  pptx: {
    kind: "slide",
    mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    label: "PowerPoint",
  },
  odp: { kind: "slide", mime: "application/vnd.oasis.opendocument.presentation", label: "Impress" },

  /* time-based */
  mp4: { kind: "video", mime: "video/mp4", label: "MP4" },
  webm: { kind: "video", mime: "video/webm", label: "WebM" },
  ogv: { kind: "video", mime: "video/ogg", label: "Ogg video" },
  mov: { kind: "video", mime: "video/quicktime", label: "QuickTime" },
  m4v: { kind: "video", mime: "video/x-m4v", label: "M4V" },
  mp3: { kind: "audio", mime: "audio/mpeg", label: "MP3" },
  wav: { kind: "audio", mime: "audio/wav", label: "WAV" },
  ogg: { kind: "audio", mime: "audio/ogg", label: "Ogg" },
  m4a: { kind: "audio", mime: "audio/mp4", label: "M4A" },
  aac: { kind: "audio", mime: "audio/aac", label: "AAC" },
  flac: { kind: "audio", mime: "audio/flac", label: "FLAC" },

  /* archives */
  zip: { kind: "archive", mime: "application/zip", label: "ZIP" },
  rar: { kind: "archive", mime: "application/vnd.rar", label: "RAR" },
  "7z": { kind: "archive", mime: "application/x-7z-compressed", label: "7-Zip" },
  gz: { kind: "archive", mime: "application/gzip", label: "GZip" },
  tar: { kind: "archive", mime: "application/x-tar", label: "TAR" },
};

/** The `accept=""` string for the file picker. */
export const ACCEPT = Object.keys(BY_EXT)
  .map((ext) => `.${ext}`)
  .join(",");

/** MB cap per kind. Override the whole ceiling with MEDIA_MAX_MB. */
const CEILING_MB = Number(process.env.MEDIA_MAX_MB || 0) || 25;
const KIND_MB: Record<MediaKind, number> = {
  image: Math.min(10, CEILING_MB),
  video: CEILING_MB,
  audio: CEILING_MB,
  pdf: CEILING_MB,
  doc: CEILING_MB,
  sheet: CEILING_MB,
  slide: CEILING_MB,
  text: Math.min(5, CEILING_MB),
  archive: CEILING_MB,
};

/**
 * Vercel refuses request bodies over 4.5 MB before our code even runs. We keep
 * the real limit in one place so the UI can say it honestly instead of failing
 * with an opaque 413.
 */
export const PLATFORM_BODY_MB = Number(process.env.MEDIA_PLATFORM_LIMIT_MB || 0) || 4.5;

export function extensionOf(filename: string): string {
  const match = /\.([a-z0-9]+)$/i.exec(filename.trim());
  return match ? match[1].toLowerCase() : "";
}

export function specFor(filename: string, mime = ""): Spec | undefined {
  const byExt = BY_EXT[extensionOf(filename)];
  if (byExt) return byExt;
  // No usable extension: fall back to whatever the browser claimed.
  const found = Object.values(BY_EXT).find((s) => s.mime.split(";")[0] === mime.split(";")[0]);
  return found;
}

export function kindOf(mime: string, filename = ""): MediaKind {
  return specFor(filename, mime)?.kind ?? (mime.startsWith("video/") ? "video" : mime.startsWith("audio/") ? "audio" : "doc");
}

export function maxBytesFor(kind: MediaKind): number {
  return KIND_MB[kind] * 1024 * 1024;
}

export function mimeFor(filename: string, fallback: string): string {
  return specFor(filename, fallback)?.mime ?? fallback ?? "application/octet-stream";
}

export function labelFor(filename: string, mime: string): string {
  const spec = specFor(filename, mime);
  if (spec) return spec.label;
  return extensionOf(filename).toUpperCase() || "File";
}

/** A short, human sentence for the "too big" case. */
export function tooBigMessage(kind: MediaKind, size: number): string {
  const cap = maxBytesFor(kind);
  return `${labelForKind(kind)} files are capped at ${Math.round(cap / (1024 * 1024))} MB — this one is ${(
    size / (1024 * 1024)
  ).toFixed(1)} MB.`;
}

export function labelForKind(kind: MediaKind): string {
  switch (kind) {
    case "image":
      return "Image";
    case "video":
      return "Video";
    case "audio":
      return "Audio";
    case "pdf":
      return "PDF";
    case "sheet":
      return "Spreadsheet";
    case "slide":
      return "Slides";
    case "text":
      return "Text";
    case "archive":
      return "Archive";
    default:
      return "Document";
  }
}

export function prettyBytes(bytes: number): string {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
