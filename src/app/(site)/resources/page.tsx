import type { Metadata } from "next";
import Link from "next/link";
import { listNotes, getProfile } from "@/lib/queries";
import { TOOLS } from "@/lib/tools";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Resources",
  description:
    "Free tools, guides, templates and checklists from NB Hunter Studio — the things worth keeping after the project ends.",
};

const BRIEF = [
  "What is the one job this thing has to do? (Not three. One.)",
  "Who opens it, on what device, and how often?",
  "What do they do today instead — paper, WhatsApp, a spreadsheet?",
  "What must it never do? (Payments, notifications, sharing…)",
  "When does it have to be live, and what happens if it is late?",
];

const CHECKLIST = [
  "A domain you own, in your own name",
  "A backup you have actually restored from",
  "Someone other than you who can log in",
  "A page that says what this is, in plain words",
  "A way to say no to a request without editing code",
];

export default async function ResourcesPage() {
  const profile = await getProfile();
  const notes = await listNotes({ limit: 6 });
  const email = profile.email || "hello@nbhunter.2bd.org";

  const groups = [
    {
      title: "Everything in the browser",
      note: `${TOOLS.length} tools, no account, nothing uploaded`,
      items: TOOLS.slice(0, 6).map((t) => ({ label: t.title, href: `/tools/${t.slug}`, meta: t.cost })),
      more: { label: `All ${TOOLS.length} tools`, href: "/tools" },
    },
    {
      title: "Reading",
      note: "Notes from coursework, building and the studio",
      items: notes.slice(0, 5).map((n) => ({
        label: n.title,
        href: `/notes/${n.slug}`,
        meta: formatDate(n.published_at || n.created_at),
      })),
      more: { label: "All writing", href: "/notes" },
    },
    {
      title: "Documents",
      note: "The paperwork, kept current",
      items: [
        { label: "Curriculum vitae", href: "/cv", meta: "Web · print-friendly" },
        { label: "Academic record", href: "/academics", meta: "Institutions, results" },
        { label: "Studio profile", href: "/company", meta: "What we are building" },
        { label: "RSS feed", href: "/feed.xml", meta: "Follow by reader" },
        { label: "Sitemap", href: "/sitemap.xml", meta: "Everything, listed" },
      ],
      more: { label: "Ask for a PDF", href: `/contact?kind=company` },
    },
  ];

  return (
    <>
      <header className="page-head">
        <div className="container">
          <div className="row-between wrap">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Studio</Link>
              <span className="sep">/</span>
              <span>Resources</span>
            </nav>
            <span className="kicker">
              <b>05</b> Helpful things
            </span>
          </div>
          <h1 className="display">
            Take the <em>useful</em> parts with you.
          </h1>
          <p className="lead">
            Most of what the studio knows is not secret. Tools that run in your browser, notes that
            explain the decisions, and two lists worth pinning above a desk.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>01</b> The shelf
              </span>
              <h2 className="h2">Free, and staying free.</h2>
            </div>
            <span className="section-head-meta">No sign-up, no tracking</span>
          </div>

          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
            {groups.map((g) => (
              <div key={g.title} className="panel">
                <div className="panel-head">
                  <h3>{g.title}</h3>
                  <span className="mono faint" style={{ fontSize: 9.5 }}>
                    {g.note}
                  </span>
                </div>
                <div className="panel-body stack" style={{ gap: 0 }}>
                  {g.items.map((i) => (
                    <Link key={i.href} href={i.href} className="quick-link">
                      <span>{i.label}</span>
                      <span className="mono faint" style={{ fontSize: 9 }}>
                        {i.meta}
                      </span>
                    </Link>
                  ))}
                  <Link href={g.more.href} className="link-arrow" style={{ marginTop: 12 }}>
                    {g.more.label} <span className="arrow">→</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="templates">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>02</b> Two lists
              </span>
              <h2 className="h2">Steal these, honestly.</h2>
            </div>
            <span className="section-head-meta">Pin them up</span>
          </div>

          <div className="grid grid-2" style={{ gap: 16 }}>
            <div className="panel">
              <div className="panel-head">
                <h3>The one-page brief</h3>
                <span className="mono faint" style={{ fontSize: 9.5 }}>Before any build</span>
              </div>
              <div className="panel-body">
                <ol className="brief-list">
                  {BRIEF.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ol>
                <p className="help mt-3">
                  If you can answer all five in a page, any honest developer can quote you a
                  fixed price instead of an hourly guess.
                </p>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h3>Before you call it done</h3>
                <span className="mono faint" style={{ fontSize: 9.5 }}>Five checks</span>
              </div>
              <div className="panel-body">
                <ol className="brief-list">
                  {CHECKLIST.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ol>
                <p className="help mt-3">
                  Missing any of these is not a design problem. It is the reason a good site gets
                  abandoned six months after launch.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split">
            <div className="stack">
              <span className="kicker">
                <b>03</b> Elsewhere
              </span>
              <h2 className="h2">Want the source?</h2>
              <p className="lead">
                The site you are on is a Next.js app with a SQLite/Turso database, self-hosted
                fonts and no third-party scripts. The code is public.
              </p>
              <div className="row wrap" style={{ gap: 10, marginTop: 8 }}>
                {profile.github && (
                  <a className="btn btn-primary" href={profile.github} target="_blank" rel="noopener noreferrer">
                    GitHub ↗
                  </a>
                )}
                <Link className="btn btn-ghost" href="/contact">
                  Ask a question
                </Link>
              </div>
            </div>

            <aside className="plate plate-marks stack">
              <span className="meta">One good habit</span>
              <p style={{ fontSize: 14, lineHeight: 1.6, color: "var(--ink-2)" }}>
                Write the README before the code. If the README is hard to write, the thing is
                hard to explain — and that is the real problem.
              </p>
              <a href={`mailto:${email}`} className="link-arrow">
                Tell us what you built <span className="arrow">→</span>
              </a>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
