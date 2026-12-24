import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { adjacentNotes, getNote } from "@/lib/queries";
import { readingMinutes, renderMarkdown } from "@/lib/markdown";
import { parseTags } from "@/lib/db";
import { categoryLabel, formatDate } from "@/lib/format";
import "../../../library.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = await getNote(slug);
  if (!note) return { title: "Note not found" };
  return {
    title: note.title,
    description: note.excerpt,
    openGraph: { title: note.title, description: note.excerpt, type: "article" },
  };
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = await getNote(slug);
  if (!note) notFound();

  const { older, newer } = await adjacentNotes(note.id);

  return (
    <>
      <header className="page-head">
        <div className="container container-narrow">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Index</Link>
            <span className="sep">/</span>
            <Link href="/notes">Writing</Link>
            <span className="sep">/</span>
            <span>{categoryLabel(note.category)}</span>
          </nav>

          <div className="article-meta mt-3">
            <span style={{ color: "var(--accent)" }}>{categoryLabel(note.category)}</span>
            <span>{formatDate(note.published_at)}</span>
            <span>{readingMinutes(note.body)} min read</span>
          </div>

          <h1 className="display" style={{ marginTop: 18, maxWidth: "24ch" }}>{note.title}</h1>
          {note.excerpt && <p className="lead mt-2">{note.excerpt}</p>}

          {note.cover_url && (
            <figure className="figure-cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={note.cover_url} alt={`${note.title} cover`} loading="lazy" decoding="async" />
            </figure>
          )}
        </div>
      </header>

      <article className="section">
        <div className="container container-narrow">
          <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(note.body) }} />

          <div className="tags mt-4">
            {parseTags(note.tags).map((t) => (
              <span key={t} className="tag">{t}</span>
            ))}
          </div>

          <div className="rule mt-4" />

          <div className="split mt-3" style={{ gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            {older ? (
              <Link href={`/notes/${older.slug}`}>
                <span className="meta">← Previous</span>
                <div style={{ fontSize: 16, marginTop: 8, letterSpacing: "-0.02em" }}>{older.title}</div>
              </Link>
            ) : (
              <span />
            )}
            {newer && (
              <Link href={`/notes/${newer.slug}`} style={{ textAlign: "right" }}>
                <span className="meta">Next →</span>
                <div style={{ fontSize: 16, marginTop: 8, letterSpacing: "-0.02em" }}>{newer.title}</div>
              </Link>
            )}
          </div>

          <div className="cta-block mt-5" style={{ borderBottom: 0 }}>
            <div className="row-between wrap" style={{ gap: 18 }}>
              <div>
                <span className="kicker">
                  <b>◆</b> End of note
                </span>
                <p className="h3" style={{ marginTop: 10 }}>Found this useful? Say so.</p>
              </div>
              <Link href="/contact" className="btn btn-primary">Write to me</Link>
            </div>
          </div>
        </div>
      </article>
    </>
  );
}
