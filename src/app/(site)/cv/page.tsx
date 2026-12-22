import type { Metadata } from "next";
import PrintButton from "@/components/print-button";
import { getProfile, listCertifications, listEducation, listProjects, listSkills } from "@/lib/queries";
import { formatDate, yearRange } from "@/lib/format";

export const metadata: Metadata = {
  title: "Curriculum vitae",
  description: "A printable, one-page summary of education, skills and work.",
};

export default async function CvPage() {
  const profile = await getProfile();
  const education = await listEducation();
  const certificates = await listCertifications();
  const projects = (await listProjects()).filter((p) => p.status !== "archived").slice(0, 4);
  const skills = await listSkills();
  const grouped = skills.reduce<Record<string, string[]>>((acc, s) => {
    (acc[s.category || "General"] ||= []).push(s.name);
    return acc;
  }, {});

  const contacts = [profile.email, profile.phone, profile.location, profile.github, profile.linkedin].filter(Boolean);

  return (
    <>
      <header className="page-head no-print">
        <div className="container">
          <div className="row-between wrap">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/">Index</a>
              <span className="sep">/</span>
              <span>Curriculum vitae</span>
            </nav>
            <span className="kicker">
              <b>07</b> One page
            </span>
          </div>
          <h1 className="display">
            Curriculum <em className="serif">vitae</em>.
          </h1>
          <p className="lead">
            One page, no fluff. Print it, or save it as a PDF — the layout is built for A4.
          </p>
          <div className="row wrap" style={{ gap: 10, marginTop: 24 }}>
            <PrintButton />
            {profile.email && <a href={`mailto:${profile.email}`} className="btn btn-ghost">Email me</a>}
          </div>
        </div>
      </header>

      <section className="section">
        <div className="container container-narrow">
          <div className="plate" style={{ padding: "clamp(20px, 4vw, 44px)" }}>
            <div className="row-between wrap" style={{ alignItems: "flex-start", gap: 18 }}>
              <div>
                <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}>{profile.full_name || profile.brand}</h2>
                <p className="faint" style={{ fontSize: 13, marginTop: 6 }}>{profile.headline}</p>
              </div>
              <div className="stack" style={{ gap: 2, textAlign: "right" }}>
                {contacts.map((c) => (
                  <span key={c} className="meta" style={{ letterSpacing: "0.06em", textTransform: "none" }}>{c}</span>
                ))}
              </div>
            </div>

            <hr className="rule" style={{ margin: "24px 0" }} />

            <div className="stack-lg" style={{ gap: 26 }}>
              <section>
                <h3 className="skill-group-title" style={{ border: 0, paddingBottom: 8 }}>
                  Profile
                </h3>
                <p style={{ fontSize: 14, color: "var(--ink-2)", lineHeight: 1.7, maxWidth: "66ch" }}>{profile.tagline}</p>
              </section>

              <section>
                <h3 className="skill-group-title">Education</h3>
                <table className="table" style={{ fontSize: 13 }}>
                  <tbody>
                    {education.map((e) => (
                      <tr key={e.id}>
                        <td data-label="Institution" style={{ width: "30%", paddingInline: 0 }}>
                          <div className="cell-title" style={{ fontSize: 14 }}>{e.institution}</div>
                        </td>
                        <td data-label="Programme" style={{ paddingInline: 0 }}>
                          {[e.degree, e.field].filter(Boolean).join(" · ")}
                          <span className="faint"> — {e.grade}</span>
                        </td>
                        <td data-label="Years" className="num" style={{ paddingInline: 0 }}>
                          {yearRange(e.start_year, e.end_year)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>

              <section>
                <h3 className="skill-group-title">Selected projects</h3>
                <div className="stack" style={{ gap: 14 }}>
                  {projects.map((p) => (
                    <div key={p.id}>
                      <div className="row-between wrap" style={{ gap: 10 }}>
                        <strong style={{ fontSize: 14, fontWeight: 600 }}>{p.title}</strong>
                        <span className="meta">{p.year} · {p.status}</span>
                      </div>
                      <p style={{ fontSize: 13, color: "var(--ink-3)", marginTop: 4 }}>{p.summary}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="skill-group-title">Skills</h3>
                <div className="stack" style={{ gap: 6 }}>
                  {Object.entries(grouped).map(([category, names]) => (
                    <div key={category} style={{ fontSize: 13 }}>
                      <span className="meta" style={{ letterSpacing: "0.1em" }}>{category}</span>
                      <span className="faint"> — {names.join(" · ")}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="skill-group-title">Certificates</h3>
                <div className="stack" style={{ gap: 6 }}>
                  {certificates.map((c) => (
                    <div key={c.id} className="row-between wrap" style={{ fontSize: 13, gap: 8 }}>
                      <span className="muted">{c.title}{c.issuer ? ` — ${c.issuer}` : ""}</span>
                      <span className="meta">{c.year}</span>
                    </div>
                  ))}
                </div>
              </section>

              <div className="meta" style={{ paddingTop: 10, borderTop: "1px solid var(--rule)" }}>
                Last updated {formatDate(profile.updated_at)} · generated from nbhunter.dpdns.org
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
