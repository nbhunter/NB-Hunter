import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES, TOOLS, toolsByCategory } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Tools — the workbench",
  description:
    "Twelve browser-side tools: CGPA and grade calculators, a study timer, password and hash generators, a JWT decoder, a subnet calculator, JSON and text utilities. Nothing is uploaded.",
  alternates: { canonical: "/tools" },
};

const RULE = "─".repeat(72);

export default function ToolsIndex() {
  return (
    <div className="console">
      <div className="console-topbar">
        <div className="console-wrap console-topbar-inner">
          <Link href="/" className="console-brand">
            <b>nb</b>@hunter:~$
          </Link>
          <nav className="console-nav" aria-label="Console">
            <Link href="/" className="hide-sm">
              cd ~
            </Link>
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
            <span>tools</span>
          </div>

          <div className="console-prompt">
            <span className="user">hunter@nb</span>
            <span>:</span>
            <span className="path">~/tools</span>
            <span>$</span>
            <span>ls -la --all</span>
            <span className="caret" aria-hidden="true" />
          </div>

          <h1 className="console-title">the workbench</h1>
          <p className="console-sub">
            Twelve small machines for study, code and the everyday. Every calculation happens inside your
            tab — nothing you type is uploaded, stored or logged, and there are no accounts to make.
          </p>

          <div className="console-tag-row">
            <span className="chip chip-hot">12 tools</span>
            <span className="chip">0 uploads</span>
            <span className="chip">no tracking</span>
            <span className="chip">works offline</span>
          </div>
        </header>

        <div className="ascii-rule" aria-hidden="true">
          {RULE}
        </div>

        {CATEGORIES.map((category) => {
          const items = toolsByCategory(category.id);
          if (!items.length) return null;
          return (
            <section key={category.id} id={category.id} style={{ marginBottom: 34 }}>
              <div className="console-crumbs" style={{ marginBottom: 10 }}>
                <span style={{ color: "var(--term-dim)" }}>##</span>
                <span className="slash"> </span>
                <span>{category.label.toLowerCase().replace(/\s+/g, "-")}</span>
                <span className="slash"> · </span>
                <span style={{ color: "var(--term-faint)" }}>{category.note}</span>
              </div>

              <div className="console-list">
                {items.map((tool, i) => (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}`}
                    className="console-item"
                    style={{ ["--tool-accent" as string]: tool.accent }}
                  >
                    <span className="console-perm">-rwxr-xr-x</span>
                    <span className="console-index">{String(i + 1).padStart(2, "0")}</span>
                    <span style={{ minWidth: 0 }}>
                      <span className="console-name">
                        <em>{tool.glyph}</em> {tool.slug}.tool
                        <span style={{ color: "var(--term-faint)" }}> — {tool.title}</span>
                      </span>
                      <span className="console-desc">{tool.blurb}</span>
                    </span>
                    <span className="console-size">{tool.category}</span>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}

        <div className="ascii-rule" aria-hidden="true">
          {RULE}
        </div>

        <div className="console-note">
          <p>
            <b>why a console?</b> These are tools, not pages. They should feel like a terminal you own
            rather than a website you are visiting.
          </p>
          <p>
            <b>on the security tools</b> — hashes, JWT, ciphers and subnets are here for learning and for
            your own systems. Nothing in this folder touches anyone else&apos;s machine.
          </p>
        </div>

        <footer className="console-foot">
          <span>{`nbhunter.dpdns.org/tools — ${TOOLS.length} binaries`}</span>
          <span>
            <Link href="/">cd ~</Link> · <Link href="/contact">mail</Link>
          </span>
        </footer>
      </div>
    </div>
  );
}
