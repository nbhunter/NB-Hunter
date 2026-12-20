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
  const project = getProject(slug);
  if (!project) return { title: "Project not found" };
  return { title: project.title, description: project.summary };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const others = listProjects().filter((p) => p.id !== project.id).slice(0, 3);

  return (
    <>
      <header className="page-head">
        <div className="container container-narrow">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/projects">Projects</Link>
            <span>/</span>
            <span>{project.title}</span>
          </nav>
          <div className="row wrap mt-3" style={{ gap: 10 }}>
            <span className={`badge badge-${statusTone(project.status)}`}>
              <span className="badge-dot" />
              {statusLabel(project.status)}
            </span>
            {project.year && <span className="badge">{project.year}</span>}
          </div>
          <h1 className="display" style={{ fontSize: "clamp(2.2rem, 5vw, 3.4rem)", marginTop: 18 }}>
            {project.title}
          </h1>
          <p className="lead">{project.summary}</p>

          <div className="hero-actions" style={{ marginTop: 26 }}>
            {project.live_url && (
              <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Visit live ↗
              </a>
            )}
            {project.repo_url && (
              <a href={project.repo_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                Source code ↗
              </a>
            )}
            <Link href="/contact" className="btn btn-ghost">
              Discuss a project
            </Link>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="split" style={{ gridTemplateColumns: "1.6fr 0.8fr" }}>
            <article className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(project.body) }} />

            <aside className="stack">
              <div className="card" style={{ padding: 22 }}>
                <span className="eyebrow">Details</span>
                <div className="stack mt-2" style={{ gap: 12 }}>
                  <div>
                    <div className="mono faint" style={{ fontSize: 10.5, letterSpacing: "0.12em" }}>STACK</div>
                    <div style={{ fontSize: 14 }}>{project.stack || "—"}</div>
                  </div>
                  <div>
                    <div className="mono faint" style={{ fontSize: 10.5, letterSpacing: "0.12em" }}>YEAR</div>
                    <div style={{ fontSize: 14 }}>{project.year || "—"}</div>
                  </div>
                </div>
                <div className="chips mt-3">
                  {parseTags(project.tags).map((t) => (
                    <span key={t} className="chip">{t}</span>
                  ))}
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
              <h2 className="h2">Keep exploring</h2>
              <Link href="/projects" className="btn btn-ghost btn-sm">All projects →</Link>
            </div>
            <div className="grid grid-3">
              {others.map((p) => (
                <Link key={p.id} href={`/projects/${p.slug}`} className="card card-hover card-link">
                  <div className="card-meta">
                    <span className={`badge badge-${statusTone(p.status)}`}>{statusLabel(p.status)}</span>
                  </div>
                  <h3 className="card-title">{p.title}</h3>
                  <p className="muted" style={{ fontSize: 14 }}>{p.summary}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
