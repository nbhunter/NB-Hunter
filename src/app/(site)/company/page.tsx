import Link from "next/link";
import type { Metadata } from "next";
import { getProfile, listMilestones, listServices } from "@/lib/queries";
import { renderMarkdown } from "@/lib/markdown";

export const metadata: Metadata = {
  title: "Studio",
  description: "The company being built — vision, services and roadmap.",
};

export default async function CompanyPage() {
  const profile = await getProfile();
  const services = await listServices();
  const roadmap = (await listMilestones()).filter((m) => m.kind === "company" || m.kind === "work");

  const facts = [
    ["Stage", profile.company_status],
    ["Team", "1 person + collaborators"],
    ["Base", profile.location || "Bangladesh"],
    ["Engagements", "Fixed scope, 2–6 weeks"],
    ["Payment", "50% up front, 50% on delivery"],
  ];

  return (
    <>
      <header className="page-head">
        <div className="container">
          <div className="row-between wrap">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Index</Link>
              <span className="sep">/</span>
              <span>Studio</span>
            </nav>
            <span className="stamp">{profile.company_status}</span>
          </div>

          <h1 className="display" style={{ marginTop: 22, maxWidth: "16ch" }}>
            {profile.company_name || "The studio"}
          </h1>
          <p className="lead">{profile.company_tagline}</p>

          <div className="row wrap mt-3" style={{ gap: 18 }}>
            <span className="meta">Independent</span>
            <span className="meta">· Bangladesh</span>
            <span className="meta">· Taking small projects</span>
          </div>

          <div className="row wrap mt-3" style={{ gap: 10 }}>
            <Link href="/contact?kind=company&subject=Project%20enquiry" className="btn btn-primary">
              Start a project
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M5 12h13M12 5l7 7-7 7" />
              </svg>
            </Link>
            <a href="#services" className="btn btn-ghost">What we do</a>
            <a href="#roadmap" className="btn btn-ghost">Roadmap</a>
          </div>
        </div>
      </header>

      {/* 01 — vision */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>01</b> Why this exists
              </span>
              <h2 className="h2">
                A studio, not a <em className="serif">startup</em>.
              </h2>
            </div>
            <div className="section-head-meta">
              <span className="meta">Charter · rev. 01</span>
            </div>
          </div>

          <div className="split">
            <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(profile.company_vision) }} />

            <aside className="aside-sticky">
              <div className="aside-block">
                <h4>The facts</h4>
                {facts.map(([k, v]) => (
                  <div key={k} className="kv">
                    <span>{k}</span>
                    <span>{v}</span>
                  </div>
                ))}
              </div>

              <div className="plate plate-marks mt-3">
                <span className="meta">Working with me</span>
                <p style={{ fontSize: 13.5, marginTop: 10, color: "var(--ink-2)", lineHeight: 1.65 }}>
                  You talk directly to the person writing the code. No account managers, no handoffs, no disappearing
                  after the invoice.
                </p>
                <Link href="/contact?kind=company" className="btn btn-sm btn-block mt-2">
                  Book an intro call
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 02 — services */}
      <section className="section" id="services" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>02</b> Services
              </span>
              <h2 className="h2">
                Small, <em className="serif">well-made</em> things.
              </h2>
            </div>
            <div className="section-head-meta">
              <span className="meta" style={{ maxWidth: "30ch", whiteSpace: "normal", textAlign: "right", lineHeight: 1.6 }}>
                If your problem is not on this list, ask anyway — the worst answer is a polite no.
              </span>
            </div>
          </div>

          <div className="grid grid-2" style={{ gap: 0, borderTop: "1px solid var(--rule)" }}>
            {services.map((s, i) => (
              <div
                key={s.id}
                style={{
                  padding: "24px 22px",
                  borderBottom: "1px solid var(--rule)",
                  borderRight: i % 2 === 0 ? "1px solid var(--rule)" : 0,
                }}
              >
                <div className="row-between" style={{ alignItems: "flex-start", gap: 14 }}>
                  <span className="meta">{String(i + 1).padStart(2, "0")}</span>
                  <span style={{ color: "var(--accent)", fontSize: 16, lineHeight: 1 }}>{s.icon}</span>
                </div>
                <h3 className="h3" style={{ marginTop: 14 }}>{s.title}</h3>
                <p className="faint" style={{ fontSize: 13.5, marginTop: 8, maxWidth: "44ch" }}>{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 03 — roadmap */}
      <section className="section" id="roadmap" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>03</b> Roadmap
              </span>
              <h2 className="h2">
                Where this is <em className="serif">going</em>.
              </h2>
            </div>
            <div className="section-head-meta">
              <span className="meta">{roadmap.length} milestones</span>
            </div>
          </div>

          <div className="timeline">
            {roadmap.map((m) => (
              <div key={m.id} className="tl-row">
                <span className="tl-year">{m.year}</span>
                <div className="tl-body">
                  <h3>{m.title}</h3>
                  <p>{m.description}</p>
                </div>
                <span className="tl-kind">{m.kind}</span>
              </div>
            ))}
            {!roadmap.length && <div className="empty">Roadmap not written yet.</div>}
          </div>
        </div>
      </section>

      {/* cta */}
      <section className="cta-block">
        <div className="container">
          <div className="cta-grid">
            <div>
              <span className="kicker">
                <b>04</b> Next step
              </span>
              <h2 className="display" style={{ marginTop: 16 }}>
                Tell me the <em className="serif">problem</em>.
              </h2>
              <p className="lead mt-2">
                Two paragraphs is enough. I will reply with an honest read on whether I can help, a rough timeline and
                a price range — even if the answer is no.
              </p>
            </div>
            <div className="stack" style={{ gap: 10 }}>
              <Link href="/contact?kind=company&subject=Project%20enquiry" className="btn btn-primary btn-block">
                Send a project brief
              </Link>
              {profile.email && (
                <a href={`mailto:${profile.email}`} className="btn btn-ghost btn-block">
                  {profile.email}
                </a>
              )}
              <span className="form-note center">Fixed scope · quoted in BDT or USD</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
