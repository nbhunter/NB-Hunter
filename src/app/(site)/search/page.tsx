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
  const results = query ? await search(query) : [];

  return (
    <>
      <header className="page-head">
        <div className="container">
          <div className="row-between wrap">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Index</Link>
              <span className="sep">/</span>
              <span>Search</span>
            </nav>
            <span className="kicker">
              <b>⌕</b> Find it again
            </span>
          </div>
          <h1 className="display">
            Search the <em className="serif">archive</em>.
          </h1>

          <form action="/search" method="get" className="row mt-3" style={{ gap: 16, maxWidth: 760 }}>
            <input
              type="search"
              name="q"
              defaultValue={query}
              className="input"
              placeholder="Try “sqlite”, “study”, “bangla”…"
              autoFocus
              aria-label="Search the site"
              style={{ fontSize: 18 }}
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>
        </div>
      </header>

      <section className="section">
        <div className="container">
          {query ? (
            <>
              <div className="row-between wrap" style={{ marginBottom: 18 }}>
                <span className="meta">
                  {results.length} result{results.length === 1 ? "" : "s"} for “{query}”
                </span>
                <Link href="/notes" className="link-arrow">Browse writing →</Link>
              </div>

              <div className="index-list">
                {results.map((r, i) => (
                  <Link key={`${r.kind}-${r.href}`} href={r.href} className="index-row">
                    <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="title">{r.title}</span>
                      <span className="desc">{r.snippet.slice(0, 180)}</span>
                    </span>
                    <span className="side">{r.kind === "note" ? "Writing" : "Project"}</span>
                    <span className="arrow">→</span>
                  </Link>
                ))}
              </div>

              {!results.length && (
                <div className="empty">
                  Nothing matched. Try a shorter word, or browse /notes.
                </div>
              )}
            </>
          ) : (
            <div className="empty">Searches titles, summaries, tags and full note bodies.</div>
          )}
        </div>
      </section>
    </>
  );
}
