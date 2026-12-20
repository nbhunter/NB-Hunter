import Link from "next/link";
import type { Metadata } from "next";
import { listCertifications, listEducation, listNotes, listSkills } from "@/lib/queries";
import { formatDate, yearRange } from "@/lib/format";

export const metadata: Metadata = {
  title: "Academics",
  description: "Degrees, results, certificates and the skills behind them.",
};

export default function AcademicsPage() {
  const education = listEducation();
  const certificates = listCertifications();
  const skills = listSkills();
  const academicNotes = listNotes({ category: "academic", limit: 4 });

  const grouped = skills.reduce<Record<string, typeof skills>>((acc, skill) => {
    const key = skill.category || "General";
    (acc[key] ||= []).push(skill);
    return acc;
  }, {});

  const bestResult = education.find((e) => e.grade);

  return (
    <>
      <header className="page-head">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Academics</span>
          </nav>
          <h1 className="display">The academic record.</h1>
          <p className="lead">
            Every institution, result and certificate in one place — because a CV is a summary, and this is the
            evidence.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="split" style={{ gridTemplateColumns: "1.5fr 0.9fr" }}>
            <div>
              <span className="eyebrow">Education</span>
              <div className="timeline mt-3">
                {education.map((e) => (
                  <div className="timeline-item" key={e.id}>
                    <div className="timeline-period">{yearRange(e.start_year, e.end_year)}</div>
                    <div className="row-between wrap" style={{ gap: 12 }}>
                      <h3>{e.institution}</h3>
                      {e.grade && <span className="badge badge-mint">{e.grade}</span>}
                    </div>
                    <p className="muted" style={{ marginTop: 6 }}>
                      {[e.degree, e.field].filter(Boolean).join(" · ")}
                    </p>
                    {e.description && (
                      <p className="muted" style={{ marginTop: 8, fontSize: 14 }}>
                        {e.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
              {!education.length && <div className="empty">No education entries yet.</div>}
            </div>

            <aside className="stack">
              <div className="card" style={{ padding: 22 }}>
                <span className="eyebrow">At a glance</span>
                <div className="stack mt-2" style={{ gap: 14 }}>
                  <div>
                    <div className="mono faint" style={{ fontSize: 10.5, letterSpacing: "0.12em" }}>DEGREES</div>
                    <div style={{ fontSize: 22, fontFamily: "var(--font-display)" }}>{education.length}</div>
                  </div>
                  <div>
                    <div className="mono faint" style={{ fontSize: 10.5, letterSpacing: "0.12em" }}>CERTIFICATES</div>
                    <div style={{ fontSize: 22, fontFamily: "var(--font-display)" }}>{certificates.length}</div>
                  </div>
                  {bestResult?.grade && (
                    <div>
                      <div className="mono faint" style={{ fontSize: 10.5, letterSpacing: "0.12em" }}>LATEST RESULT</div>
                      <div style={{ fontSize: 15 }}>{bestResult.grade}</div>
                    </div>
                  )}
                </div>
              </div>
              <div className="card" style={{ padding: 22 }}>
                <span className="eyebrow">Academic writing</span>
                <div className="stack mt-2" style={{ gap: 12 }}>
                  {academicNotes.map((n) => (
                    <Link key={n.id} href={`/notes/${n.slug}`} style={{ fontSize: 14 }}>
                      <div style={{ color: "var(--text)" }}>{n.title}</div>
                      <div className="faint" style={{ fontSize: 12 }}>
                        {formatDate(n.published_at)}
                      </div>
                    </Link>
                  ))}
                  {!academicNotes.length && <p className="faint" style={{ fontSize: 13 }}>No academic notes yet.</p>}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <hr className="divider" />

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Certificates</span>
              <h2 className="h2">Courses, credentials and contests.</h2>
            </div>
          </div>
          <div className="grid grid-2">
            {certificates.map((c) => (
              <div key={c.id} className="card" style={{ padding: 20 }}>
                <div className="row-between" style={{ alignItems: "flex-start", gap: 14 }}>
                  <div>
                    <div className="card-title">{c.title}</div>
                    <div className="faint" style={{ fontSize: 13, marginTop: 4 }}>
                      {[c.issuer, c.year].filter(Boolean).join(" · ")}
                    </div>
                  </div>
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                      Verify ↗
                    </a>
                  ) : (
                    <span className="badge">On file</span>
                  )}
                </div>
                {c.credential_id && (
                  <div className="mono faint mt-2" style={{ fontSize: 11 }}>
                    ID {c.credential_id}
                  </div>
                )}
              </div>
            ))}
          </div>
          {!certificates.length && <div className="empty">No certificates yet.</div>}
        </div>
      </section>

      <section className="section" id="skills" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Skills</span>
              <h2 className="h2">What I can actually do.</h2>
            </div>
            <span className="faint" style={{ fontSize: 12.5 }}>
              Self-assessed, revised after every project.
            </span>
          </div>

          <div className="grid grid-2" style={{ gap: 30 }}>
            {Object.entries(grouped).map(([category, items]) => (
              <div key={category} className="card" style={{ padding: 24 }}>
                <h3 className="h3" style={{ marginBottom: 16 }}>{category}</h3>
                <div className="stack" style={{ gap: 14 }}>
                  {items.map((s) => (
                    <div key={s.id}>
                      <div className="skill-label">
                        <span>{s.name}</span>
                        <span className="mono faint" style={{ fontSize: 11 }}>{s.level}%</span>
                      </div>
                      <div className="skill-bar">
                        <span style={{ width: `${Math.min(100, Math.max(0, s.level))}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
