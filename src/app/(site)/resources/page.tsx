import type { Metadata } from "next";
import Link from "next/link";
import { listMedia, listNotes } from "@/lib/queries";
import { TOOLS } from "@/lib/tools";
import { formatDate } from "@/lib/format";
import { kindOf, labelForKind, prettyBytes } from "@/lib/media";
import "../../library.css";

export const metadata: Metadata = {
  title: "Documents",
  description:
    "The document shelf: sheets, slides, PDFs and the paperwork worth keeping — plus every note and tool on the site.",
};

export default async function DocumentsPage() {
  const [sheets, docs, notes] = await Promise.all([
    listMedia("application/pdf"),
    listMedia("application/vnd"),
    listNotes({ limit: 4 }),
  ]);

  const files = [...sheets, ...docs].slice(0, 12);

  return (
    <main className="container lib">
      <header className="lib-head">
        <span className="kicker">The shelf</span>
        <h1>Documents</h1>
        <p>Sheets, slides and PDFs you can download. Nothing behind a login.</p>
      </header>

      <section className="lib-block">
        <div className="lib-block-head">
          <h2>Files</h2>
          <span>{files.length} on the shelf</span>
        </div>
        {files.length ? (
          <div className="lib-files">
            {files.map((file) => (
              <a key={file.id} className="lib-file" href={`/media/${file.id}`} download>
                <span className="lf-kind">{labelForKind(kindOf(file.mime, file.filename))}</span>
                <strong>{file.alt || file.filename || `File ${file.id}`}</strong>
                <span className="lf-meta">
                  {formatDate(file.created_at)} · {prettyBytes(file.size)}
                </span>
              </a>
            ))}
          </div>
        ) : (
          <p className="lib-hint">No files uploaded yet. The notes below are the reading list for now.</p>
        )}
      </section>

      <section className="lib-block">
        <div className="lib-block-head">
          <h2>Notes</h2>
          <Link href="/notes">All notes</Link>
        </div>
        <div className="lib-list">
          {notes.map((note) => (
            <Link key={note.id} href={`/notes/${note.slug}`} className="lib-row">
              <strong>{note.title}</strong>
              <span>{note.category}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="lib-block">
        <div className="lib-block-head">
          <h2>Tools</h2>
          <Link href="/tools">All {TOOLS.length}</Link>
        </div>
        <div className="lib-list">
          {TOOLS.map((tool) => (
            <Link key={tool.slug} href={`/tools/${tool.slug}`} className="lib-row">
              <strong>{tool.title}</strong>
              <span>{tool.short}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="lib-block">
        <div className="lib-block-head">
          <h2>On this site</h2>
        </div>
        <div className="lib-list">
          <Link href="/cv" className="lib-row">
            <strong>Curriculum vitae</strong>
            <span>web · print</span>
          </Link>
          <Link href="/academics" className="lib-row">
            <strong>Academic record</strong>
            <span>institutions</span>
          </Link>
          <Link href="/feed.xml" className="lib-row">
            <strong>RSS feed</strong>
            <span>reader</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
