import Link from "next/link";
import type { Metadata } from "next";
import { search } from "@/lib/queries";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q || "").trim();
  const results = query ? search(query) : [];

  return (
    <>
      <header className="page-head">
        <div className="container container-narrow">
          <span className="eyebrow">Search</span>
          <h1 className="display" style={{ fontSize: "clamp(2rem, 4.5vw, 2.9rem)" }}>
            Find it again.
          </h1>
          <form action="/search" method="get" className="row mt-3" style={{ gap: 10 }}>
            <input
              type="search"
              name="q"
              defaultValue={query}
              className="input"
              placeholder="Try “sqlite”, “study”, “bangla”…"
              autoFocus
              aria-label="Search the site"
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>
        </div>
      </header>

      <section className="section">
        <div className="container container-narrow">
          {query ? (
            <>
              <p className="faint" style={{ fontSize: 13 }}>
                {results.length} result{results.length === 1 ? "" : "s"} for “{query}”
              </p>
              <div className="stack mt-3" style={{ gap: 12 }}>
                {results.map((r) => (
                  <Link key={`${r.kind}-${r.href}`} href={r.href} className="card card-hover" style={{ padding: 20 }}>
                    <div className="card-meta">
                      <span className="badge">{r.kind === "note" ? "Writing" : "Project"}</span>
                      <span>{r.meta}</span>
                    </div>
                    <div className="card-title mt-1">{r.title}</div>
                    <p className="muted" style={{ fontSize: 14, marginTop: 6 }}>
                      {r.snippet.slice(0, 180)}
                    </p>
                  </Link>
                ))}
                {!results.length && (
                  <div className="empty">
                    Nothing matched. Try a shorter word — or browse <Link href="/notes" style={{ color: "var(--accent)" }}>the notes</Link>.
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="empty">Searches titles, summaries, tags and full note bodies.</div>
          )}
        </div>
      </section>
    </>
  );
}
