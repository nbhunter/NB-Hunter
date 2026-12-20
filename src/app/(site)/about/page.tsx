import Link from "next/link";
import type { Metadata } from "next";
import { getProfile, listMilestones, listSkills } from "@/lib/queries";
import { renderMarkdown } from "@/lib/markdown";
import { brandMark } from "@/lib/format";

export const metadata: Metadata = {
  title: "About",
  description: "Who I am, how I got here, and what I am building next.",
};

export default function AboutPage() {
  const profile = getProfile();
  const milestones = listMilestones();
  const skills = listSkills().slice(0, 6);

  const facts = [
    { label: "Based in", value: profile.location || "Bangladesh" },
    { label: "Focus", value: "Full-stack web · product design" },
    { label: "Currently", value: profile.company_status },
    { label: "Languages", value: "Bangla (native) · English (working)" },
  ];

  return (
    <>
      <header className="page-head">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>About</span>
          </nav>
          <h1 className="display">{profile.headline || "About me"}</h1>
          <p className="lead">{profile.tagline}</p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="split">
            <div>
              <span className="eyebrow">The short version</span>
              <div className="prose mt-2" dangerouslySetInnerHTML={{ __html: renderMarkdown(profile.bio) }} />
            </div>

            <aside className="stack-lg">
              <div className="card" style={{ padding: 22 }}>
                <div className="row" style={{ gap: 14 }}>
                  <div className="portrait" style={{ width: 64, height: 64, aspectRatio: "1", borderRadius: 14, flexShrink: 0 }}>
                    {profile.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={profile.avatar_url} alt={profile.full_name} />
                    ) : (
                      <span style={{ fontSize: 20 }}>{brandMark(profile.full_name || profile.brand)}</span>
                    )}
                  </div>
                  <div>
                    <div style={{ fontWeight: 550 }}>{profile.full_name || profile.brand}</div>
                    <div className="faint" style={{ fontSize: 13 }}>
                      {profile.email}
                    </div>
                  </div>
                </div>
                <hr className="divider" style={{ margin: "18px 0" }} />
                <div className="stack" style={{ gap: 12 }}>
                  {facts.map((f) => (
                    <div key={f.label} className="row-between" style={{ fontSize: 13.5, gap: 12 }}>
                      <span className="faint">{f.label}</span>
                      <span style={{ textAlign: "right" }}>{f.value}</span>
                    </div>
                  ))}
                </div>
                <Link href={profile.resume_url || "/cv"} className="btn btn-ghost btn-block mt-3">
                  View curriculum vitae
                </Link>
              </div>

              <div className="card" style={{ padding: 22 }}>
                <span className="eyebrow">Toolkit</span>
                <div className="stack mt-2" style={{ gap: 12 }}>
                  {skills.map((s) => (
                    <div key={s.id}>
                      <div className="skill-label">
                        <span>{s.name}</span>
                        <span className="mono faint" style={{ fontSize: 11 }}>
                          {s.level}
                        </span>
                      </div>
                      <div className="skill-bar">
                        <span style={{ width: `${Math.min(100, Math.max(0, s.level))}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <Link href="/academics#skills" className="btn btn-ghost btn-sm btn-block mt-3">
                  All skills
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Timeline</span>
              <h2 className="h2">How I got here.</h2>
            </div>
            <Link href="/academics" className="btn btn-ghost btn-sm">
              Academic detail →
            </Link>
          </div>

          <div className="timeline">
            {milestones.map((m) => (
              <div className="timeline-item" key={m.id}>
                <div className="timeline-period">
                  {m.year} · {m.kind}
                </div>
                <h3>{m.title}</h3>
                <p className="muted">{m.description}</p>
              </div>
            ))}
          </div>

          {!milestones.length && <div className="empty">No milestones yet.</div>}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="card center" style={{ padding: "clamp(26px, 4vw, 46px)" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>Next</span>
            <h2 className="h2 mt-2">Want the full picture — degrees, certificates, code?</h2>
            <div className="hero-actions" style={{ justifyContent: "center" }}>
              <Link href="/academics" className="btn btn-primary">Academic record</Link>
              <Link href="/projects" className="btn btn-ghost">Projects</Link>
              <Link href="/contact" className="btn btn-ghost">Say hello</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
