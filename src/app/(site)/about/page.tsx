import Link from "next/link";
import type { Metadata } from "next";
import { getProfile, listMilestones, listSkills } from "@/lib/queries";
import { renderMarkdown } from "@/lib/markdown";
import { brandMark } from "@/lib/format";

export const metadata: Metadata = {
  title: "About",
  description: "Who I am, how I got here, and what I am building next.",
};

export default async function AboutPage() {
  const profile = await getProfile();
  const milestones = await listMilestones();
  const skills = await listSkills();
  const grouped = skills.reduce<Record<string, typeof skills>>((acc, s) => {
    (acc[s.category || "General"] ||= []).push(s);
    return acc;
  }, {});

  const facts = [
    ["Based in", profile.location || "Bangladesh"],
    ["Focus", "Full-stack web · product design"],
    ["Studying", "Computer Science & Engineering"],
    ["Stage", profile.company_status],
    ["Languages", "Bangla (native) · English (working)"],
  ];

  return (
    <>
      <header className="page-head">
        <div className="container">
          <div className="row-between wrap">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Index</Link>
              <span className="sep">/</span>
              <span>About</span>
            </nav>
            <span className="kicker">
              <b>01</b> The person
            </span>
          </div>
          <h1 className="display">
            Not a résumé. <em className="serif">A working file.</em>
          </h1>
          <p className="lead">{profile.headline}</p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="split">
            <div>
              <span className="kicker">
                <b>01.1</b> Statement
              </span>
              <div className="prose mt-3" dangerouslySetInnerHTML={{ __html: renderMarkdown(profile.bio) }} />
            </div>

            <aside className="aside-sticky">
              <div className="plate plate-marks">
                <div className="portrait" style={{ aspectRatio: "1 / 1" }}>
                  {profile.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={profile.avatar_url} alt={profile.full_name} loading="lazy" decoding="async" />
                  ) : (
                    <span className="portrait-initials" style={{ fontSize: 40 }}>
                      {brandMark(profile.full_name || profile.brand)}
                    </span>
                  )}
                </div>
                <div className="figure-caption">
                  <span>{profile.full_name || profile.brand}</span>
                  <span>Fig. 01</span>
                </div>
              </div>

              <div className="aside-block mt-3">
                <h4>Vitals</h4>
                {facts.map(([k, v]) => (
                  <div key={k} className="kv">
                    <span>{k}</span>
                    <span>{v}</span>
                  </div>
                ))}
                <Link href={profile.resume_url || "/cv"} className="btn btn-ghost btn-block mt-1">
                  Curriculum vitae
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
              <span className="kicker">
                <b>02</b> Timeline
              </span>
              <h2 className="h2">
                How I got <em className="serif">here</em>.
              </h2>
            </div>
            <div className="section-head-meta">
              <span className="meta">{milestones.length} entries</span>
            </div>
          </div>

          <div className="timeline">
            {milestones.map((m) => (
              <div key={m.id} className="tl-row">
                <span className="tl-year">{m.year}</span>
                <div className="tl-body">
                  <h3>{m.title}</h3>
                  <p>{m.description}</p>
                </div>
                <span className="tl-kind">{m.kind}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>03</b> Toolkit
              </span>
              <h2 className="h2">
                What I can actually <em className="serif">do</em>.
              </h2>
            </div>
            <div className="section-head-meta">
              <span className="meta">Self-assessed</span>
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

          <div className="row wrap mt-4" style={{ gap: 10 }}>
            <Link href="/academics" className="btn btn-primary">Academic record</Link>
            <Link href="/projects" className="btn btn-ghost">Projects</Link>
            <Link href="/contact" className="btn btn-ghost">Say hello</Link>
          </div>
        </div>
      </section>
    </>
  );
}
