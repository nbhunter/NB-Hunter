import Link from "next/link";
import type { Metadata } from "next";
import { listNotes } from "@/lib/queries";
import { readingMinutes } from "@/lib/markdown";
import { categoryLabel, formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Writing",
  description: "Academic notes, personal logs and studio thinking — written in public.",
};

const TABS = ["all", "academic", "personal", "company"];

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const active = category && TABS.includes(category) ? category : "all";
  const all = await listNotes();
  const notes = active === "all" ? all : all.filter((n) => n.category === active);

  return (
    <>
      <header className="page-head">
        <div className="container">
          <div className="row-between wrap">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Index</Link>
              <span className="sep">/</span>
              <span>Writing</span>
            </nav>
            <span className="kicker">
              <b>04</b> The notebook
            </span>
          </div>
          <h1 className="display">
            Notes from the <em className="serif">workbench</em>.
          </h1>
          <p className="lead">
            I write to find out what I think. Some of it is academic, some personal, some thinking-in-progress about
            the studio. All of it public.
          </p>

          <div className="row wrap mt-3" style={{ gap: 18 }}>
            {TABS.map((t) => {
              const count = t === "all" ? all.length : all.filter((n) => n.category === t).length;
              return (
                <Link
                  key={t}
                  href={t === "all" ? "/notes" : `/notes?category=${t}`}
                  className="meta"
                  style={{
                    paddingBottom: 3,
                    borderBottom: `1px solid ${active === t ? "var(--accent)" : "transparent"}`,
                    color: active === t ? "var(--accent)" : undefined,
                  }}
                >
                  {t === "all" ? "All" : categoryLabel(t)} ({count})
                </Link>
              );
            })}
            <a href="/feed.xml" className="meta" style={{ marginLeft: "auto" }}>
              RSS feed ↗
            </a>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="index-list">
            {notes.map((n, i) => (
              <Link key={n.id} href={`/notes/${n.slug}`} className="index-row">
                <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="title">{n.title}</span>
                  <span className="desc">{n.excerpt}</span>
                </span>
                <span className="side">
                  {categoryLabel(n.category)} · {formatDate(n.published_at)}
                  <br />
                  <span style={{ textTransform: "none", letterSpacing: "0.04em" }}>{readingMinutes(n.body)} min read</span>
                </span>
                <span className="arrow">→</span>
              </Link>
            ))}
            {!notes.length && <div className="empty">No notes here yet.</div>}
          </div>
        </div>
      </section>
    </>
  );
}
