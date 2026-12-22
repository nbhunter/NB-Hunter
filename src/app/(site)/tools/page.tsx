import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES, TOOLS, toolsByCategory } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Tools — the workbench",
  description:
    "Twelve browser-side tools: CGPA and grade calculators, a study timer, password and hash generators, a JWT decoder, a subnet calculator, JSON and text utilities. Nothing is uploaded.",
  alternates: { canonical: "/tools" },
};

export default function ToolsIndex() {
  return (
    <>
      <header className="page-head">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Index</Link>
            <span className="sep">/</span>
            <span>Tools</span>
          </nav>

          <span className="kicker mt-3">
            <b>05</b> Workbench
          </span>
          <h1 className="display" style={{ maxWidth: "22ch" }}>
            Small tools, <em className="serif">honestly</em> built.
          </h1>
          <p className="lead" style={{ maxWidth: "62ch" }}>
            {TOOLS.length} utilities for study, code and everyday work. Every calculation happens in your
            browser — nothing typed here is uploaded, stored or logged. No ads, no accounts, no tracking.
          </p>

          <div className="row wrap mt-3" style={{ gap: 10 }}>
            {CATEGORIES.map((c) => (
              <a key={c.id} href={`#${c.id}`} className="badge">
                <span className="badge-dot" />
                {c.label}
              </a>
            ))}
          </div>
        </div>
      </header>

      {CATEGORIES.map((category) => {
        const items = toolsByCategory(category.id);
        if (!items.length) return null;
        return (
          <section className="section" id={category.id} key={category.id} style={{ paddingTop: 0 }}>
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="kicker">
                    <b>{category.glyph}</b> {category.label}
                  </span>
                  <h2 className="h2 mt-2">{category.note}</h2>
                </div>
                <div className="section-head-meta">
                  <span className="meta">
                    {items.length} tool{items.length === 1 ? "" : "s"}
                  </span>
                </div>
              </div>

              <div className="tool-grid">
                {items.map((tool, i) => (
                  <Link key={tool.slug} href={`/tools/${tool.slug}`} className="tool-card">
                    <span className="tool-card-glyph" aria-hidden="true">
                      {tool.glyph}
                    </span>
                    <span className="tool-card-index mono">{String(i + 1).padStart(2, "0")}</span>
                    <span className="tool-card-title">{tool.title}</span>
                    <span className="tool-card-blurb">{tool.blurb}</span>
                    <span className="tool-card-cta mono">Open →</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );
      })}

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="plate plate-marks">
            <span className="meta">A note on the security tools</span>
            <p style={{ fontSize: 14, marginTop: 10, color: "var(--ink-2)", maxWidth: "70ch" }}>
              হ্যাশ, JWT, সাবনেট আর সাইফার — এগুলো পড়াশোনা, ডিবাগিং আর নিজের নিরাপত্তা বুঝতে
              ব্যবহারের জন্য। অন্যের সিস্টেমে অনুমতি ছাড়া কিছু চালানো অপরাধ, আর এই সাইটে তেমন
              কোনো “অ্যাটাক টুল” নেই — সব হিসাব আপনার ব্রাউজারেই সীমাবদ্ধ।
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
