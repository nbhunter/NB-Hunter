import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, listProjects } from "@/lib/queries";
import { renderMarkdown } from "@/lib/markdown";
import { parseTags } from "@/lib/db";
import { statusLabel, statusTone } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found" };
  return { title: project.title, description: project.summary };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const others = (await listProjects()).filter((p) => p.id !== project.id).slice(0, 3);

  return (
    <>
      <header className="page-head">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Index</Link>
            <span className="sep">/</span>
            <Link href="/projects">Projects</Link>
            <span className="sep">/</span>
            <span>{project.title}</span>
          </nav>

          <div className="row wrap mt-3" style={{ gap: 10 }}>
            <span className={`badge badge-${statusTone(project.status)}`}>
              <span className="badge-dot" />
              {statusLabel(project.status)}
            </span>
            {project.year && <span className="badge">{project.year}</span>}
            {project.stack && <span className="meta">{project.stack}</span>}
          </div>

          <h1 className="display" style={{ maxWidth: "20ch" }}>{project.title}</h1>
          <p className="lead">{project.summary}</p>

          {project.cover_url && (
            <figure className="figure-cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={project.cover_url} alt={`${project.title} cover`} loading="lazy" decoding="async" />
            </figure>
          )}

          <div className="row wrap mt-3" style={{ gap: 10 }}>
            {project.live_url && (
              <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Visit live ↗
              </a>
            )}
            {project.repo_url && (
              <a href={project.repo_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                Source ↗
              </a>
            )}
            <Link href="/contact" className="btn btn-ghost">Discuss a project</Link>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="split">
            <article className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(project.body) }} />

            <aside>
              <div className="aside-sticky stack" style={{ gap: 26 }}>
                <div className="aside-block">
                  <h4>File</h4>
                  <div className="kv">
                    <span>Status</span>
                    <span>{statusLabel(project.status)}</span>
                  </div>
                  <div className="kv">
                    <span>Year</span>
                    <span>{project.year || "—"}</span>
                  </div>
                  <div className="kv">
                    <span>Stack</span>
                    <span>{project.stack || "—"}</span>
                  </div>
                  <div className="kv">
                    <span>Kind</span>
                    <span>Project entry</span>
                  </div>
                </div>

                <div className="aside-block">
                  <h4>Tags</h4>
                  <div className="tags">
                    {parseTags(project.tags).map((t) => (
                      <span key={t} className="tag">{t}</span>
                    ))}
                  </div>
                </div>

                <div className="plate plate-marks">
                  <span className="meta">Need something like this?</span>
                  <p style={{ fontSize: 13.5, marginTop: 10, color: "var(--ink-2)" }}>
                    I take on one or two small builds at a time.
                  </p>
                  <Link href="/contact?kind=company" className="btn btn-sm btn-block mt-2">
                    Start a conversation
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <div>
                <span className="kicker">
                  <b>Next</b> In the same drawer
                </span>
                <h2 className="h2">Keep browsing</h2>
              </div>
              <div className="section-head-meta">
                <Link href="/projects" className="link-arrow">All projects →</Link>
              </div>
            </div>

            <div className="index-list">
              {others.map((p, i) => (
                <Link key={p.id} href={`/projects/${p.slug}`} className="index-row">
                  <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="title">{p.title}</span>
                    <span className="desc">{p.summary}</span>
                  </span>
                  <span className="side">{statusLabel(p.status)} · {p.year || "—"}</span>
                  <span className="arrow">→</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
