import type { Metadata } from "next";
import Link from "next/link";
import { listMedia } from "@/lib/queries";
import { formatDate } from "@/lib/format";
import { prettyBytes } from "@/lib/media";
import "../../library.css";

export const metadata: Metadata = {
  title: "Videos",
  description: "Short explainers on study, code and building — recorded in Bangla and English.",
};

export default async function VideosPage() {
  const clips = await listMedia("video");

  return (
    <main className="container lib">
      <header className="lib-head">
        <span className="kicker">Watch</span>
        <h1>Videos</h1>
        <p>Short explanations. No intro music, no ten-minute wind-up.</p>
      </header>

      {clips.length ? (
        <div className="lib-clips">
          {clips.map((clip) => (
            <figure className="lib-clip" key={clip.id}>
              <video controls preload="metadata" playsInline src={`/media/${clip.id}`} />
              <figcaption>
                <strong>{clip.alt || clip.filename || `Clip ${clip.id}`}</strong>
                <span>
                  {formatDate(clip.created_at)} · {prettyBytes(clip.size)}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="lib-empty">
          <p>No clips uploaded yet.</p>
          <p className="lib-hint">
            Videos land here as they are recorded. Until then, the notes and the document shelf
            are already open.
          </p>
          <div className="lib-actions">
            <Link href="/notes" className="btn btn-primary">
              Read the notes
            </Link>
            <Link href="/resources" className="btn btn-ghost">
              Document shelf
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
