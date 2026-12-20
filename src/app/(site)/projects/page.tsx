import Link from "next/link";
import type { Metadata } from "next";
import { ProjectCard } from "@/components/cards";
import { listProjects } from "@/lib/queries";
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
  const all = listProjects();
  const projects = active === "all" ? all : all.filter((p) => p.status === active);

  return (
    <>
      <header className="page-head">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Projects</span>
          </nav>
          <h1 className="display">Built, building, imagining.</h1>
          <p className="lead">
            {all.length} things so far — some shipped, some half-finished, one still on paper. I keep the unfinished
            ones visible because that is where the learning is.
          </p>

          <div className="chips mt-3">
            {FILTERS.map((f) => {
              const count = f === "all" ? all.length : all.filter((p) => p.status === f).length;
              return (
                <Link
                  key={f}
                  href={f === "all" ? "/projects" : `/projects?status=${f}`}
                  className="chip"
                  style={
                    active === f
                      ? { borderColor: "color-mix(in srgb, var(--accent) 55%, transparent)", color: "var(--accent)", background: "var(--accent-soft)" }
                      : undefined
                  }
                >
                  {f === "all" ? "All" : statusLabel(f)} · {count}
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="grid grid-3">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
          {!projects.length && <div className="empty">Nothing in this category yet.</div>}
        </div>
      </section>
    </>
  );
}
