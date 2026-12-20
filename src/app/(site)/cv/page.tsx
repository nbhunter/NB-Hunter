import type { Metadata } from "next";
import PrintButton from "@/components/print-button";
import { getProfile, listCertifications, listEducation, listProjects, listSkills } from "@/lib/queries";
import { formatDate, yearRange } from "@/lib/format";

export const metadata: Metadata = {
  title: "Curriculum vitae",
  description: "A printable, one-page summary of education, skills and work.",
};

export default function CvPage() {
  const profile = getProfile();
  const education = listEducation();
  const certificates = listCertifications();
  const projects = listProjects().filter((p) => p.status !== "archived").slice(0, 4);
  const skills = listSkills();
  const grouped = skills.reduce<Record<string, string[]>>((acc, s) => {
    const key = s.category || "General";
    (acc[key] ||= []).push(s.name);
    return acc;
  }, {});

  const contacts = [profile.email, profile.phone, profile.location, profile.github, profile.linkedin].filter(Boolean);

  return (
    <>
      <header className="page-head no-print">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <span>/</span>
            <span>CV</span>
          </nav>
          <h1 className="display">Curriculum vitae.</h1>
          <p className="lead">
            One page, no fluff. Print it, or save it as a PDF — the layout is built for A4.
          </p>
          <div className="hero-actions">
            <PrintButton />
            <a href={`mailto:${profile.email}`} className="btn btn-ghost">Email me</a>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="container container-narrow">
          <div className="card" style={{ padding: "clamp(22px, 4vw, 40px)" }}>
            <div className="row-between wrap" style={{ alignItems: "flex-start", gap: 18 }}>
              <div>
                <h2 style={{ fontSize: "1.9rem" }}>{profile.full_name || profile.brand}</h2>
                <p className="muted" style={{ marginTop: 4 }}>{profile.headline}</p>
              </div>
              <div className="stack" style={{ gap: 2, textAlign: "right", fontSize: 12.5 }}>
                {contacts.map((c) => (
                  <span key={c} className="faint">{c}</span>
                ))}
              </div>
            </div>

            <hr className="divider" style={{ margin: "22px 0" }} />

            <div className="stack-lg" style={{ gap: 26 }}>
              <section>
                <h3 className="mono" style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--accent)", marginBottom: 12 }}>
                  Profile
                </h3>
                <p className="muted" style={{ fontSize: 14.5, lineHeight: 1.7 }}>
                  {profile.tagline}
                </p>
              </section>

              <section>
                <h3 className="mono" style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--accent)", marginBottom: 12 }}>
                  Education
                </h3>
                <div className="stack" style={{ gap: 14 }}>
                  {education.map((e) => (
                    <div key={e.id}>
                      <div className="row-between wrap" style={{ gap: 8 }}>
                        <strong style={{ fontSize: 14.5 }}>{e.institution}</strong>
                        <span className="faint mono" style={{ fontSize: 11 }}>{yearRange(e.start_year, e.end_year)}</span>
                      </div>
                      <div className="muted" style={{ fontSize: 13.5 }}>
                        {[e.degree, e.field].filter(Boolean).join(" · ")}
                        {e.grade ? ` — ${e.grade}` : ""}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="mono" style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--accent)", marginBottom: 12 }}>
                  Selected projects
                </h3>
                <div className="stack" style={{ gap: 12 }}>
                  {projects.map((p) => (
                    <div key={p.id}>
                      <div className="row-between wrap" style={{ gap: 8 }}>
                        <strong style={{ fontSize: 14.5 }}>{p.title}</strong>
                        <span className="faint mono" style={{ fontSize: 11 }}>{p.year} · {p.status}</span>
                      </div>
                      <div className="muted" style={{ fontSize: 13.5 }}>{p.summary}</div>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="mono" style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--accent)", marginBottom: 12 }}>
                  Skills
                </h3>
                <div className="stack" style={{ gap: 6 }}>
                  {Object.entries(grouped).map(([category, names]) => (
                    <div key={category} style={{ fontSize: 13.5 }}>
                      <span className="faint">{category}: </span>
                      <span className="muted">{names.join(" · ")}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="mono" style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--accent)", marginBottom: 12 }}>
                  Certificates
                </h3>
                <div className="stack" style={{ gap: 6 }}>
                  {certificates.map((c) => (
                    <div key={c.id} className="row-between wrap" style={{ fontSize: 13.5, gap: 8 }}>
                      <span className="muted">{c.title}{c.issuer ? ` — ${c.issuer}` : ""}</span>
                      <span className="faint mono" style={{ fontSize: 11 }}>{c.year}</span>
                    </div>
                  ))}
                </div>
              </section>

              <div className="faint" style={{ fontSize: 11.5 }}>
                Last updated {formatDate(profile.updated_at)} · generated from nbhunter.2bd.net
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
