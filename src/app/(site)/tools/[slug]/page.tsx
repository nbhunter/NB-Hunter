import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ToolView from "@/components/tools/tool-view";
import { CATEGORIES, TOOLS, getTool } from "@/lib/tools";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return { title: "Tool not found" };
  return {
    title: `${tool.title} — Tools`,
    description: tool.blurb,
    alternates: { canonical: `/tools/${tool.slug}` },
    openGraph: { title: tool.title, description: tool.blurb, type: "website" },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  const category = CATEGORIES.find((c) => c.id === tool.category);
  const related = TOOLS.filter((t) => t.category === tool.category && t.slug !== tool.slug).slice(0, 3);

  return (
    <>
      <header className="page-head">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Index</Link>
            <span className="sep">/</span>
            <Link href="/tools">Tools</Link>
            <span className="sep">/</span>
            <span>{tool.short}</span>
          </nav>

          <div className="tool-head">
            <span className="tool-head-glyph" aria-hidden="true">
              {tool.glyph}
            </span>
            <div>
              <span className="kicker">
                <b>{category?.label}</b>
              </span>
              <h1 className="display" style={{ marginTop: 10, maxWidth: "24ch" }}>
                {tool.title}
              </h1>
              <p className="lead" style={{ maxWidth: "58ch" }}>
                {tool.blurb}
              </p>
            </div>
          </div>
        </div>
      </header>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <ToolView slug={tool.slug} />
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>↗</b> More in {category?.label}
              </span>
            </div>
            <div className="section-head-meta">
              <Link href="/tools" className="link-arrow">
                All tools →
              </Link>
            </div>
          </div>
          <div className="tool-grid">
            {related.map((item) => (
              <Link key={item.slug} href={`/tools/${item.slug}`} className="tool-card">
                <span className="tool-card-glyph" aria-hidden="true">
                  {item.glyph}
                </span>
                <span className="tool-card-title">{item.title}</span>
                <span className="tool-card-blurb">{item.blurb}</span>
                <span className="tool-card-cta mono">Open →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
