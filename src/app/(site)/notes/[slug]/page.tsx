import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { adjacentNotes, getNote } from "@/lib/queries";
import { readingMinutes, renderMarkdown } from "@/lib/markdown";
import { parseTags } from "@/lib/db";
import { categoryLabel, formatDate } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) return { title: "Note not found" };
  return {
    title: note.title,
    description: note.excerpt,
    openGraph: { title: note.title, description: note.excerpt, type: "article" },
  };
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) notFound();

  const { older, newer } = adjacentNotes(note.id);

  return (
    <>
      <header className="page-head">
        <div className="container container-narrow">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/notes">Writing</Link>
            <span>/</span>
            <span>{categoryLabel(note.category)}</span>
          </nav>

          <div className="card-meta mt-3">
            <span className="badge badge-accent">{categoryLabel(note.category)}</span>
            <span>{formatDate(note.published_at)}</span>
            <span>·</span>
            <span>{readingMinutes(note.body)} min read</span>
          </div>

          <h1 className="display" style={{ fontSize: "clamp(2rem, 4.6vw, 3.1rem)", marginTop: 18 }}>
            {note.title}
          </h1>
          {note.excerpt && <p className="lead">{note.excerpt}</p>}
        </div>
      </header>

      <article className="section">
        <div className="container container-narrow">
          <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(note.body) }} />

          <div className="chips mt-4">
            {parseTags(note.tags).map((t) => (
              <span key={t} className="chip">{t}</span>
            ))}
          </div>

          <hr className="divider" style={{ margin: "40px 0 28px" }} />

          <div className="grid grid-2">
            {older ? (
              <Link href={`/notes/${older.slug}`} className="card card-hover" style={{ padding: 18 }}>
                <div className="card-meta">← Older</div>
                <div className="card-title mt-1">{older.title}</div>
              </Link>
            ) : (
              <div />
            )}
            {newer && (
              <Link href={`/notes/${newer.slug}`} className="card card-hover" style={{ padding: 18, textAlign: "right" }}>
                <div className="card-meta" style={{ justifyContent: "flex-end" }}>Newer →</div>
                <div className="card-title mt-1">{newer.title}</div>
              </Link>
            )}
          </div>

          <div className="card mt-4" style={{ padding: 22, display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div className="card-title">Found this useful?</div>
              <p className="muted" style={{ fontSize: 13.5 }}>I reply to every message, usually within two days.</p>
            </div>
            <Link href="/contact" className="btn btn-primary btn-sm">Write to me</Link>
          </div>
        </div>
      </article>
    </>
  );
}
