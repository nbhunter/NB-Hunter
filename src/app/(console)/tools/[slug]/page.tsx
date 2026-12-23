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

const RULE = "─".repeat(72);

/** Twelve known slugs — prerender all of them at build time. */
export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  const category = CATEGORIES.find((c) => c.id === tool.category);
  const related = TOOLS.filter((t) => t.category === tool.category && t.slug !== tool.slug).slice(0, 3);

  return (
    <div className="console" data-tool={tool.slug} style={{ ["--tool-accent" as string]: tool.accent }}>
      <div className="console-topbar">
        <div className="console-wrap console-topbar-inner">
          <Link href="/" className="console-brand">
            <b>nb</b>@hunter:~$
          </Link>
          <nav className="console-nav" aria-label="Console">
            <Link href="/tools">ls tools</Link>
            <Link href="/projects" className="hide-sm">
              projects
            </Link>
            <Link href="/notes" className="hide-sm">
              notes
            </Link>
            <Link href="/" className="console-exit">
              exit ↗
            </Link>
          </nav>
        </div>
      </div>

      <div className="console-wrap">
        <header className="console-head">
          <div className="console-crumbs">
            <Link href="/">~</Link>
            <span className="slash">/</span>
            <Link href="/tools">tools</Link>
            <span className="slash">/</span>
            <span style={{ color: "var(--tool-accent)" }}>{tool.slug}.tool</span>
          </div>

          <div className="console-prompt">
            <span className="user">hunter@nb</span>
            <span>:</span>
            <span className="path">~/tools</span>
            <span>$</span>
            <span>
              ./{tool.slug} --run
            </span>
            <span className="caret" aria-hidden="true" />
          </div>

          <h1 className="console-title">{tool.title.toLowerCase()}</h1>
          <p className="console-sub">{tool.blurb}</p>

          <div className="console-tag-row">
            <span className="chip chip-hot">{category?.label}</span>
            <span className="chip">{tool.cost}</span>
            <span className="chip">client-side</span>
          </div>
        </header>

        <div className="console-spec">
          {tool.spec.map(([label, value]) => (
            <div key={label} className="console-spec-item">
              <span>{label}</span>
              <b>{value}</b>
            </div>
          ))}
          <div className="console-spec-item">
            <span>sigil</span>
            <b style={{ color: tool.accent }}>{tool.glyph}</b>
          </div>
        </div>

        <div className="term">
          <div className="term-bar">
            <span className="term-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="term-title">
              {tool.slug}.tool — {tool.category} — 80x24
            </span>
            <span style={{ color: "var(--tool-accent)" }}>{tool.glyph}</span>
          </div>
          <div className="term-body">
            <span className="term-glyph" aria-hidden="true">
              {tool.glyph}
            </span>
            <ToolView slug={tool.slug} />
          </div>
        </div>

        <div className="ascii-rule" aria-hidden="true">
          {RULE}
        </div>

        <div className="console-note">
          <p>
            <b>how it runs</b> — the whole tool is a client component. No request leaves this tab when you
            press a button, so the answer is instant and nothing is logged.
          </p>
          <p>
            <b>related</b> — everything below stays inside the {category?.label.toLowerCase()} folder.{" "}
            <Link href="/tools" style={{ color: "var(--tool-accent)" }}>
              ls ~/tools
            </Link>
          </p>
        </div>

        <div className="console-related">
          {related.map((item) => (
            <Link key={item.slug} href={`/tools/${item.slug}`} style={{ ["--tool-accent" as string]: item.accent }}>
              <span>
                <span style={{ color: item.accent }}>{item.glyph}</span> {item.slug}.tool — {item.title}
              </span>
              <span>open →</span>
            </Link>
          ))}
          <Link href="/tools">
            <span>cd .. — all twelve tools</span>
            <span>↩</span>
          </Link>
        </div>

        <footer className="console-foot">
          <span>{`${tool.slug}.tool — exit 0`}</span>
          <span>
            <Link href="/">cd ~</Link> · <Link href="/contact">mail</Link>
          </span>
        </footer>
      </div>
    </div>
  );
}
