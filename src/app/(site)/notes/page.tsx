import Link from "next/link";
import type { Metadata } from "next";
import { NoteCard } from "@/components/cards";
import { listNotes } from "@/lib/queries";
import { categoryLabel } from "@/lib/format";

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
  const all = listNotes();
  const notes = active === "all" ? all : all.filter((n) => n.category === active);

  return (
    <>
      <header className="page-head">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Writing</span>
          </nav>
          <h1 className="display">Notes from the workbench.</h1>
          <p className="lead">
            I write to find out what I think. Some of it is academic, some is personal, some is thinking-in-progress
            about the studio. All of it is public.
          </p>

          <div className="chips mt-3">
            {TABS.map((t) => {
              const count = t === "all" ? all.length : all.filter((n) => n.category === t).length;
              return (
                <Link
                  key={t}
                  href={t === "all" ? "/notes" : `/notes?category=${t}`}
                  className="chip"
                  style={
                    active === t
                      ? { borderColor: "color-mix(in srgb, var(--accent) 55%, transparent)", color: "var(--accent)", background: "var(--accent-soft)" }
                      : undefined
                  }
                >
                  {t === "all" ? "All" : categoryLabel(t)} · {count}
                </Link>
              );
            })}
            <a href="/feed.xml" className="chip" style={{ marginLeft: "auto" }}>
              RSS feed
            </a>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="grid grid-3">
            {notes.map((n) => (
              <NoteCard key={n.id} note={n} />
            ))}
          </div>
          {!notes.length && <div className="empty">No notes here yet.</div>}
        </div>
      </section>
    </>
  );
}
