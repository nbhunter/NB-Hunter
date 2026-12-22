import Link from "next/link";
import type { Metadata } from "next";
import { listCertifications, listEducation, listNotes, listSkills } from "@/lib/queries";
import { formatDate, yearRange } from "@/lib/format";

export const metadata: Metadata = {
  title: "Academics",
  description: "Degrees, results, certificates and the skills behind them.",
};

export default async function AcademicsPage() {
  const education = await listEducation();
  const certificates = await listCertifications();
  const skills = await listSkills();
  const academicNotes = await listNotes({ category: "academic", limit: 4 });

  const grouped = skills.reduce<Record<string, typeof skills>>((acc, sk) => {
    (acc[sk.category || "General"] ||= []).push(sk);
    return acc;
  }, {});

  return (
    <>
      <header className="page-head">
        <div className="container">
          <div className="row-between wrap">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Index</Link>
              <span className="sep">/</span>
              <span>Academics</span>
            </nav>
            <span className="kicker">
              <b>02</b> The record
            </span>
          </div>
          <h1 className="display">
            The academic <em className="serif">record</em>.
          </h1>
          <p className="lead">
            Every institution, result and certificate in one place. A CV summarises; this page is the evidence.
          </p>
        </div>
      </header>

      {/* 01 — education */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>01</b> Education
              </span>
              <h2 className="h2">
                Institutions &amp; <em className="serif">results</em>.
              </h2>
            </div>
            <div className="section-head-meta">
              <span className="meta">{education.length} entries</span>
            </div>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: "24%" }}>Institution</th>
                  <th style={{ width: "40%" }}>Programme</th>
                  <th style={{ width: "18%" }}>Years</th>
                  <th style={{ width: "18%" }}>Result</th>
                </tr>
              </thead>
              <tbody>
                {education.map((e) => (
                  <tr key={e.id}>
                    <td data-label="Institution">
                      <div className="cell-title">{e.institution}</div>
                    </td>
                    <td data-label="Programme">
                      {e.degree}
                      {e.field && <span className="faint"> · {e.field}</span>}
                      {e.description && <span className="cell-note">{e.description}</span>}
                    </td>
                    <td data-label="Years" className="num">
                      {yearRange(e.start_year, e.end_year)}
                    </td>
                    <td data-label="Result" className="num">
                      {e.grade || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 02 — certificates */}
      <section className="section" id="certificates" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>02</b> Certificates
              </span>
              <h2 className="h2">
                Courses, credentials &amp; <em className="serif">contests</em>.
              </h2>
            </div>
            <div className="section-head-meta">
              <span className="meta">{certificates.length} on file</span>
            </div>
          </div>

          <div className="index-list">
            {certificates.map((c, i) => (
              <div key={c.id} className="index-row" style={{ cursor: "default" }}>
                <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="title">{c.title}</span>
                  <span className="desc">
                    {[c.issuer, c.credential_id ? `ID ${c.credential_id}` : ""].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <span className="side">{c.year || "—"}</span>
                <span className="arrow" style={{ opacity: c.url ? 1 : 0 }}>
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noopener noreferrer" className="meta" style={{ letterSpacing: "0.1em" }}>
                      verify ↗
                    </a>
                  ) : (
                    "—"
                  )}
                </span>
              </div>
            ))}
            {!certificates.length && <div className="empty">No certificates yet.</div>}
          </div>
        </div>
      </section>

      {/* 03 — skills */}
      <section className="section" id="skills" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>03</b> Skills
              </span>
              <h2 className="h2">
                Hands, not <em className="serif">keywords</em>.
              </h2>
            </div>
            <div className="section-head-meta">
              <span className="meta">{skills.length} tracked · revised after every project</span>
            </div>
          </div>

          <div className="grid grid-2" style={{ gap: "clamp(24px,4vw,52px)" }}>
            {Object.entries(grouped).map(([category, items]) => (
              <div key={category}>
                <div className="skill-group-title">{category}</div>
                {items.map((sk) => (
                  <div key={sk.id} className="skill">
                    <span>{sk.name}</span>
                    <span className="skill-track">
                      <i style={{ width: `${Math.min(100, Math.max(0, sk.level))}%` }} />
                    </span>
                    <span className="skill-val">{sk.level}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 04 — academic writing */}
      {academicNotes.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <div>
                <span className="kicker">
                  <b>04</b> Academic writing
                </span>
                <h2 className="h2">
                  Notes I wrote to <em className="serif">understand</em>.
                </h2>
              </div>
              <div className="section-head-meta">
                <Link href="/notes?category=academic" className="link-arrow">
                  All academic notes →
                </Link>
              </div>
            </div>

            <div className="index-list">
              {academicNotes.map((n, i) => (
                <Link key={n.id} href={`/notes/${n.slug}`} className="index-row">
                  <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="title">{n.title}</span>
                    <span className="desc">{n.excerpt}</span>
                  </span>
                  <span className="side">{formatDate(n.published_at)}</span>
                  <span className="arrow">→</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
