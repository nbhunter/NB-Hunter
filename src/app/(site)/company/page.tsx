import Link from "next/link";
import type { Metadata } from "next";
import { getProfile, listMilestones, listServices } from "@/lib/queries";
import { renderMarkdown } from "@/lib/markdown";

export const metadata: Metadata = {
  title: "Studio",
  description: "The company being built — vision, services and roadmap.",
};

export default function CompanyPage() {
  const profile = getProfile();
  const services = listServices();
  const milestones = listMilestones().filter((m) => m.kind === "company" || m.kind === "work");

  return (
    <>
      <header className="page-head">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Studio</span>
          </nav>

          <div className="row wrap mt-3" style={{ gap: 10 }}>
            <span className="badge badge-amber">
              <span className="badge-dot" />
              {profile.company_status}
            </span>
            <span className="badge badge-mint">Taking small projects</span>
            <span className="badge">Bangladesh</span>
          </div>

          <h1 className="display" style={{ maxWidth: "20ch" }}>{profile.company_name || "The studio"}</h1>
          <p className="lead">{profile.company_tagline}</p>

          <div className="hero-actions" style={{ marginTop: 26 }}>
            <Link href="/contact?kind=company&subject=Project%20enquiry" className="btn btn-primary">
              Start a project
            </Link>
            <a href="#services" className="btn btn-ghost">What we do</a>
            <a href="#roadmap" className="btn btn-ghost">Roadmap</a>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="split">
            <div>
              <span className="eyebrow">Why this exists</span>
              <div className="prose mt-2" dangerouslySetInnerHTML={{ __html: renderMarkdown(profile.company_vision) }} />
            </div>

            <aside className="stack">
              <div className="card" style={{ padding: 22 }}>
                <span className="eyebrow">The facts</span>
                <div className="stack mt-2" style={{ gap: 12 }}>
                  {[
                    { k: "Stage", v: profile.company_status },
                    { k: "Team", v: "1 person + collaborators" },
                    { k: "Base", v: profile.location || "Bangladesh" },
                    { k: "Engagements", v: "Fixed scope, 2–6 weeks" },
                    { k: "Payment", v: "50% up front, 50% on delivery" },
                  ].map((f) => (
                    <div key={f.k} className="row-between" style={{ fontSize: 13.5, gap: 12 }}>
                      <span className="faint">{f.k}</span>
                      <span style={{ textAlign: "right" }}>{f.v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card" style={{ padding: 22 }}>
                <span className="eyebrow">Working with me</span>
                <p className="muted mt-2" style={{ fontSize: 13.5 }}>
                  You talk directly to the person writing the code. No account managers, no handoffs, no
                  disappearing after the invoice.
                </p>
                <Link href="/contact?kind=company" className="btn btn-ghost btn-block mt-3">
                  Book an intro call
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section" id="services" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Services</span>
              <h2 className="h2">Small, well-made things.</h2>
            </div>
            <span className="faint" style={{ fontSize: 12.5, maxWidth: "32ch" }}>
              If your problem is not on this list, ask anyway — the worst answer is a polite no.
            </span>
          </div>

          <div className="grid grid-2">
            {services.map((s) => (
              <div key={s.id} className="card" style={{ padding: 24 }}>
                <div className="row" style={{ gap: 14, alignItems: "flex-start" }}>
                  <span
                    style={{
                      width: 40,
                      height: 40,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: 11,
                      background: "var(--accent-soft)",
                      color: "var(--accent)",
                      fontSize: 17,
                      flexShrink: 0,
                    }}
                    aria-hidden
                  >
                    {s.icon}
                  </span>
                  <div>
                    <h3 className="card-title">{s.title}</h3>
                    <p className="muted mt-1" style={{ fontSize: 14 }}>{s.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="roadmap" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Roadmap</span>
              <h2 className="h2">Where this is going.</h2>
            </div>
          </div>

          <div className="timeline">
            {milestones.map((m) => (
              <div className="timeline-item" key={m.id}>
                <div className="timeline-period">{m.year}</div>
                <h3>{m.title}</h3>
                <p className="muted">{m.description}</p>
              </div>
            ))}
          </div>
          {!milestones.length && <div className="empty">Roadmap not written yet.</div>}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div
            className="card"
            style={{
              padding: "clamp(28px, 5vw, 52px)",
              background:
                "radial-gradient(110% 130% at 100% 0%, color-mix(in srgb, var(--mint) 16%, transparent), transparent 62%), var(--surface)",
            }}
          >
            <div className="split" style={{ alignItems: "center", gap: 28 }}>
              <div>
                <span className="eyebrow">Next step</span>
                <h2 className="h2 mt-2">Tell me the problem in two paragraphs.</h2>
                <p className="lead mt-2">
                  I will reply with an honest read on whether I can help, a rough timeline, and a price range — even
                  if the answer is no.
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
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
