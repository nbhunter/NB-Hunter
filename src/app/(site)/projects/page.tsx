import Link from "next/link";
import type { Metadata } from "next";
import { listProjects } from "@/lib/queries";
import { parseTags } from "@/lib/db";
import { statusLabel } from "@/lib/format";

export const metadata: Metadata = {
  title: "Projects",
  description: "Products, tools and experiments — live, in progress, and planned.",
};

const FILTERS = ["all", "live", "building", "planned", "archived"];

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const active = status && FILTERS.includes(status) ? status : "all";
  const all = await listProjects();
  const projects = active === "all" ? all : all.filter((p) => p.status === active);

  return (
    <>
      <header className="page-head">
        <div className="container">
          <div className="row-between wrap">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Index</Link>
              <span className="sep">/</span>
              <span>Projects</span>
            </nav>
            <span className="kicker">
              <b>03</b> The work
            </span>
          </div>
          <h1 className="display">
            Built, building, <em className="serif">imagining</em>.
          </h1>
          <p className="lead">
            {all.length} entries — some shipped, some half-finished, one still on paper. The unfinished ones stay
            visible because that is where the learning is.
          </p>

          <div className="row wrap mt-3" style={{ gap: 18 }}>
            {FILTERS.map((f) => {
              const count = f === "all" ? all.length : all.filter((p) => p.status === f).length;
              return (
                <Link
                  key={f}
                  href={f === "all" ? "/projects" : `/projects?status=${f}`}
                  className="meta"
                  style={{
                    paddingBottom: 3,
                    borderBottom: `1px solid ${active === f ? "var(--accent)" : "transparent"}`,
                    color: active === f ? "var(--accent)" : undefined,
                  }}
                >
                  {f === "all" ? "All" : statusLabel(f)} ({count})
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="index-list">
            {projects.map((p, i) => (
              <Link key={p.id} href={`/projects/${p.slug}`} className="index-row">
                <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="title">{p.title}</span>
                  <span className="desc">{p.summary}</span>
                  <span className="tags" style={{ marginTop: 8 }}>
                    {parseTags(p.tags).slice(0, 3).map((t) => (
                      <span key={t} className="tag">{t}</span>
                    ))}
                  </span>
                </span>
                <span className="side">
                  {statusLabel(p.status)} · {p.year || "—"}
                  {p.stack && (
                    <>
                      <br />
                      <span style={{ textTransform: "none", letterSpacing: "0.04em" }}>{p.stack}</span>
                    </>
                  )}
                </span>
                <span className="arrow">→</span>
              </Link>
            ))}
            {!projects.length && <div className="empty">Nothing in this category yet.</div>}
          </div>
        </div>
      </section>
    </>
  );
}
