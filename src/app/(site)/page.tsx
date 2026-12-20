import Link from "next/link";
import { NoteCard, ProjectCard } from "@/components/cards";
import { getProfile, listEducation, listNotes, listProjects, listServices, stats } from "@/lib/queries";
import { brandMark, formatDate, yearRange } from "@/lib/format";

export default function HomePage() {
  const profile = getProfile();
  const education = listEducation().slice(0, 2);
  const featured = listProjects({ featured: true, limit: 3 });
  const latestNotes = listNotes({ limit: 3 });
  const services = listServices().slice(0, 3);
  const s = stats();
  const totals = {
    projects: s.projects,
    notes: s.notes,
    certificates: s.certificates,
  };

  return (
    <>
      {/* ------------------------------------------------------------- hero */}
      <section className="hero">
        <div className="hero-grid" aria-hidden />
        <div className="container hero-inner">
          <div className="split">
            <div>
              <span className="hero-badge">
                <span className="badge badge-mint" style={{ padding: "2px 8px", fontSize: 11 }}>
                  <span className="badge-dot" /> Open
                </span>
                CSE undergraduate · freelance developer · founder in progress
              </span>

              <h1>
                {profile.full_name || profile.brand} — I study, I build, I&nbsp;document it.
              </h1>

              <p className="lead">{profile.tagline}</p>

              <div className="hero-actions">
                <Link href="/projects" className="btn btn-primary">
                  Explore my work
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                    <path d="M5 12h13M12 5l7 7-7 7" />
                  </svg>
                </Link>
                <Link href="/notes" className="btn btn-ghost">
                  Read the notes
                </Link>
                <Link href="/cv" className="btn btn-ghost">
                  Curriculum vitae
                </Link>
              </div>

              <div className="hero-stats">
                <div className="hero-stat">
                  <strong>{totals.projects}</strong>
                  <span>Projects</span>
                </div>
                <div className="hero-stat">
                  <strong>{totals.notes}</strong>
                  <span>Notes</span>
                </div>
                <div className="hero-stat">
                  <strong>{totals.certificates}</strong>
                  <span>Certificates</span>
                </div>
                <div className="hero-stat">
                  <strong>{new Date().getFullYear() - 2022}+</strong>
                  <span>Years building</span>
                </div>
              </div>
            </div>

            <aside className="hero-side">
              <div className="portrait">
                {profile.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profile.avatar_url} alt={profile.full_name} />
                ) : (
                  <span className="portrait-initials">{brandMark(profile.full_name || profile.brand)}</span>
                )}
              </div>
              <div className="stack" style={{ gap: 12, marginTop: 20 }}>
                <div className="row-between" style={{ fontSize: 13.5 }}>
                  <span className="faint">Based in</span>
                  <span>{profile.location || "Bangladesh"}</span>
                </div>
                <div className="row-between" style={{ fontSize: 13.5 }}>
                  <span className="faint">Studying</span>
                  <span style={{ textAlign: "right" }}>{education[0]?.field || "Computer Science"}</span>
                </div>
                <div className="row-between" style={{ fontSize: 13.5 }}>
                  <span className="faint">Building</span>
                  <span>{profile.company_name || "A studio"}</span>
                </div>
                <div className="row-between" style={{ fontSize: 13.5 }}>
                  <span className="faint">Status</span>
                  <span className="badge badge-accent">{profile.company_status}</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- now */}
      {profile.now && (
        <section className="section-tight">
          <div className="container">
            <div className="card" style={{ padding: "22px 26px" }}>
              <div className="row-between wrap" style={{ alignItems: "flex-start" }}>
                <div>
                  <span className="eyebrow">Right now</span>
                  <p style={{ marginTop: 10, maxWidth: "70ch", color: "var(--text-dim)" }}>{profile.now}</p>
                </div>
                <span className="mono faint" style={{ fontSize: 11, whiteSpace: "nowrap" }}>
                  updated {formatDate(profile.updated_at)}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* --------------------------------------------------------- projects */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Selected work</span>
              <h2 className="h2">Things I have shipped, am shipping, or am sketching.</h2>
            </div>
            <Link href="/projects" className="btn btn-ghost btn-sm">
              All projects →
            </Link>
          </div>

          <div className="grid grid-3">
            {featured.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
          {!featured.length && <div className="empty">No featured projects yet — add one from the admin panel.</div>}
        </div>
      </section>

      {/* -------------------------------------------------------- academics */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="split" style={{ alignItems: "start" }}>
            <div>
              <div className="section-head" style={{ marginBottom: 22 }}>
                <div>
                  <span className="eyebrow">Academics</span>
                  <h2 className="h2">The record, not just the story.</h2>
                </div>
              </div>
              <div className="timeline">
                {education.map((e) => (
                  <div className="timeline-item" key={e.id}>
                    <div className="timeline-period">{yearRange(e.start_year, e.end_year)}</div>
                    <h3>{e.institution}</h3>
                    <p className="muted">
                      {[e.degree, e.field].filter(Boolean).join(" · ")}
                      {e.grade ? ` — ${e.grade}` : ""}
                    </p>
                  </div>
                ))}
              </div>
              <Link href="/academics" className="btn btn-ghost btn-sm mt-3">
                Full academic record →
              </Link>
            </div>

            <div>
              <div className="section-head" style={{ marginBottom: 22 }}>
                <div>
                  <span className="eyebrow">Studio</span>
                  <h2 className="h2">What I can help with.</h2>
                </div>
              </div>
              <div className="stack">
                {services.map((sv) => (
                  <div key={sv.id} className="card" style={{ padding: 18 }}>
                    <div className="row" style={{ alignItems: "flex-start" }}>
                      <span style={{ color: "var(--accent)", fontSize: 18, lineHeight: 1.4 }}>{sv.icon}</span>
                      <div>
                        <div className="card-title" style={{ fontSize: "1rem" }}>
                          {sv.title}
                        </div>
                        <p className="muted" style={{ fontSize: 13.5, marginTop: 4 }}>
                          {sv.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/company" className="btn btn-ghost btn-sm mt-3">
                About the studio →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ notes */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Writing</span>
              <h2 className="h2">Study notes, build logs, and half-formed ideas.</h2>
            </div>
            <Link href="/notes" className="btn btn-ghost btn-sm">
              All writing →
            </Link>
          </div>
          <div className="grid grid-3">
            {latestNotes.map((n) => (
              <NoteCard key={n.id} note={n} />
            ))}
          </div>
          {!latestNotes.length && <div className="empty">Nothing published yet.</div>}
        </div>
      </section>

      {/* ------------------------------------------------------------ cta */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div
            className="card"
            style={{
              padding: "clamp(28px, 5vw, 54px)",
              background:
                "radial-gradient(120% 140% at 0% 0%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 60%), var(--surface)",
            }}
          >
            <div className="split" style={{ alignItems: "center", gap: 30 }}>
              <div>
                <span className="eyebrow">{profile.company_status}</span>
                <h2 className="h2" style={{ marginTop: 14 }}>
                  {profile.company_name || "The studio"} is being built in public.
                </h2>
                <p className="lead" style={{ marginTop: 14 }}>
                  {profile.company_tagline}
                </p>
              </div>
              <div className="stack" style={{ gap: 10 }}>
                <Link href="/company" className="btn btn-primary btn-block">
                  Read the plan
                </Link>
                <Link href="/contact?subject=Working%20with%20the%20studio" className="btn btn-ghost btn-block">
                  Start a conversation
                </Link>
                <span className="faint center" style={{ fontSize: 12 }}>
                  Replies within two working days.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
