import Link from "next/link";
import Reveal from "@/components/reveal";
import { getProfile, listCertifications, listEducation, listNotes, listProjects, listServices, stats } from "@/lib/queries";
import { brandMark, categoryLabel, formatDate, statusLabel, yearRange } from "@/lib/format";

export default async function HomePage() {
  const profile = await getProfile();
  const education = await listEducation();
  const certificates = await listCertifications();
  const projects = await listProjects();
  const featured = projects.filter((p) => p.featured && p.status !== "archived");
  const rest = projects.filter((p) => !p.featured && p.status !== "archived");
  const rows = [...featured, ...rest].slice(0, 4);
  const notes = await listNotes({ limit: 3 });
  const services = await listServices();
  const s = await stats();
  const year = new Date().getFullYear();

  const rooms = [
    {
      href: "/academics",
      n: "01",
      title: "Academics",
      desc: "Degrees, marks, certificates and the skills list I actually revise.",
      note: `${education.length} institutions`,
      glyph: "◆",
      tone: "",
    },
    {
      href: "/projects",
      n: "02",
      title: "Projects",
      desc: "Shipped, shipping and sketched. Each one has a page with the why.",
      note: `${projects.length} entries`,
      glyph: "◈",
      tone: "tile-coral",
    },
    {
      href: "/notes",
      n: "03",
      title: "Writing",
      desc: "Notes I wrote to understand a chapter, a bug or a decision.",
      note: `${s.notes} published`,
      glyph: "¶",
      tone: "tile-mint",
    },
    {
      href: "/tools",
      n: "04",
      title: "Tools",
      desc: "Twelve calculators and converters. All of it runs in your browser.",
      note: "12 tools",
      glyph: ">_",
      tone: "",
    },
    {
      href: "/company",
      n: "05",
      title: profile.company_name || "Studio",
      desc: "The small studio I am building out of all of this, in public.",
      note: profile.company_status,
      glyph: "◇",
      tone: "tile-coral",
    },
  ];

  return (
    <>
      {/* ------------------------------------------------------------- hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-inner">
            <div>
              <span className="kicker">
                <b>◆</b> {profile.brand} · {year}
              </span>

              <h1 className="hero-title">
                <span className="line">I study,</span>
                <span className="line">I build,</span>
                <span className="line">
                  I <em>write</em> it down.
                </span>
              </h1>

              <p className="hero-lead">{profile.tagline}</p>

              <div className="hero-actions">
                <Link href="/projects" className="btn btn-primary">
                  See the work
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M5 12h13M12 5l7 7-7 7" />
                  </svg>
                </Link>
                <Link href="/notes" className="btn btn-ghost">
                  Read the notes
                </Link>
                <Link href="/tools" className="btn btn-ghost">
                  Open the tools
                </Link>
              </div>

              <div className="hero-meta">
                <span>{profile.location || "Bangladesh"}</span>
                <span>{profile.company_status}</span>
                <span>Open for small projects</span>
              </div>
            </div>

            <div className="hero-visual">
              <div className="float-card">
                <div className="portrait">
                  {profile.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={profile.avatar_url} alt={profile.full_name} fetchPriority="high" decoding="async" />
                  ) : (
                    <span className="portrait-initials">{brandMark(profile.full_name || profile.brand)}</span>
                  )}
                </div>
                <div className="figure-caption">
                  <span>{profile.full_name || profile.brand}</span>
                  <span>{year}</span>
                </div>
              </div>

              <div className="float-card">
                <span className="meta">Right now</span>
                <p style={{ marginTop: 8, fontSize: 13.5, lineHeight: 1.6, color: "var(--ink-2)" }}>
                  {profile.now || "Studying, building and writing it all down in one place."}
                </p>
                <div className="row wrap" style={{ gap: 22, marginTop: 14 }}>
                  <div className="stat-chip">
                    <b>{s.projects}</b>
                    <span>projects</span>
                  </div>
                  <div className="stat-chip">
                    <b>{s.notes}</b>
                    <span>notes</span>
                  </div>
                  <div className="stat-chip">
                    <b>{`${Math.max(1, year - 2022)}+`}</b>
                    <span>years</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ rooms */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>◆</b> Everything in one place
              </span>
              <h2 className="h2">
                Five rooms, <em className="serif">one door</em>.
              </h2>
            </div>
            <div className="section-head-meta">
              <span className="meta">{s.projects + s.notes} entries and counting</span>
            </div>
          </div>

          <div className="bento">
            {rooms.map((room) => (
              <Link key={room.href} href={room.href} className={`tile ${room.tone}`}>
                <span className="tile-glyph" aria-hidden="true">
                  {room.glyph}
                </span>
                <span className="tile-num">{room.n}</span>
                <span className="tile-title">{room.title}</span>
                <span className="tile-desc">{room.desc}</span>
                <span className="tile-foot">
                  <span>{room.note}</span>
                  <span className="tile-arrow">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M5 12h13M12 5l7 7-7 7" />
                    </svg>
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ selected work */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>◆</b> Selected work
              </span>
              <h2 className="h2">
                Things that exist, <em className="serif">not just ideas</em>.
              </h2>
            </div>
            <div className="section-head-meta">
              <Link href="/projects" className="link-arrow">
                Full index →
              </Link>
            </div>
          </div>

          <Reveal>
            <div className="index-list">
              {rows.map((p, i) => (
                <Link key={p.id} href={`/projects/${p.slug}`} className="index-row">
                  <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="title">{p.title}</span>
                    <span className="desc">{p.summary}</span>
                  </span>
                  <span className="side">
                    {statusLabel(p.status)} · {p.year || "—"}
                  </span>
                  <span className="arrow">→</span>
                </Link>
              ))}
              {!rows.length && <div className="empty">Nothing published yet.</div>}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------- academics */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>◆</b> Academic record
              </span>
              <h2 className="h2">
                The paper trail behind <em className="serif">the story</em>.
              </h2>
            </div>
            <div className="section-head-meta">
              <Link href="/academics" className="link-arrow">
                Full record →
              </Link>
            </div>
          </div>

          <Reveal>
            <div className="split">
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th style={{ width: "26%" }}>Institution</th>
                      <th style={{ width: "38%" }}>Programme</th>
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
                        <td data-label="Programme">{[e.degree, e.field].filter(Boolean).join(" · ")}</td>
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

              {s.certificates > 0 && (
                <aside>
                  <div className="aside-block">
                    <h4>Certificates on file</h4>
                    {certificates.slice(0, 3).map((c) => (
                      <div key={c.id} className="kv">
                        <span>{c.issuer || "Certificate"}</span>
                        <span>
                          {c.title} · {c.year}
                        </span>
                      </div>
                    ))}
                    <div className="row-between">
                      <span className="meta">{certificates.length} total</span>
                      <Link href="/academics#certificates" className="link-arrow">
                        See all →
                      </Link>
                    </div>
                  </div>
                </aside>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ writing */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>◆</b> Writing
              </span>
              <h2 className="h2">
                Notes from <em className="serif">the workbench</em>.
              </h2>
            </div>
            <div className="section-head-meta">
              <Link href="/notes" className="link-arrow">
                All writing →
              </Link>
            </div>
          </div>

          <Reveal>
            <div className="index-list">
              {notes.map((n, i) => (
                <Link key={n.id} href={`/notes/${n.slug}`} className="index-row">
                  <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="title">{n.title}</span>
                    <span className="desc">{n.excerpt}</span>
                  </span>
                  <span className="side">
                    {categoryLabel(n.category)} · {formatDate(n.published_at)}
                  </span>
                  <span className="arrow">→</span>
                </Link>
              ))}
              {!notes.length && <div className="empty">Nothing published yet.</div>}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------- studio */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>◆</b> {profile.company_name || "The studio"}
              </span>
              <h2 className="h2">
                A company built <em className="serif">slowly</em>, in public.
              </h2>
            </div>
            <div className="section-head-meta">
              <span className="badge badge-accent">
                <span className="badge-dot" />
                {profile.company_status}
              </span>
            </div>
          </div>

          <Reveal>
            <div className="split">
              <div>
                <p className="lead">{profile.company_tagline}</p>
                <div className="mt-3">
                  {services.slice(0, 4).map((sv, i) => (
                    <div
                      key={sv.id}
                      className="row"
                      style={{ gap: 16, paddingBlock: 14, borderBottom: "1px solid var(--line)", alignItems: "flex-start" }}
                    >
                      <span className="meta" style={{ paddingTop: 4 }}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>
                        <span style={{ display: "block", fontSize: 15.5, fontWeight: 600, color: "var(--ink)", letterSpacing: "-0.02em" }}>
                          {sv.title}
                        </span>
                        <span className="faint" style={{ display: "block", fontSize: 13, marginTop: 3, maxWidth: "58ch" }}>
                          {sv.description}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
                <div className="row wrap mt-3" style={{ gap: 10 }}>
                  <Link href="/company" className="btn btn-primary">
                    Read the plan
                  </Link>
                  <Link href="/contact?kind=company" className="btn btn-ghost">
                    Start a conversation
                  </Link>
                </div>
              </div>

              <aside>
                <div className="plate plate-marks">
                  <h4>Working principles</h4>
                  <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: "var(--ink-2)", lineHeight: 1.8 }}>
                    <li>One customer at a time.</li>
                    <li>Ship in weeks, not quarters.</li>
                    <li>Price outcomes, not hours.</li>
                    <li>Say no to what I cannot maintain.</li>
                  </ol>
                  <div className="figure-caption" style={{ marginTop: 18, paddingTop: 12, borderTop: "1px solid var(--line)" }}>
                    <span>Studio charter</span>
                    <span>Rev. 01</span>
                  </div>
                </div>
              </aside>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------- cta */}
      <section className="cta-block">
        <div className="container">
          <div className="cta-inner">
            <div className="cta-grid">
              <div>
                <span className="kicker">
                  <b>◆</b> Say hello
                </span>
                <h2 className="display" style={{ marginTop: 16 }}>
                  Tell me the <em className="serif">problem</em>.
                </h2>
                <p className="lead mt-2">
                  Two paragraphs is enough. You get an honest read, a rough timeline and a price range, even
                  when the answer is no.
                </p>
              </div>
              <div className="stack" style={{ gap: 10 }}>
                <Link href="/contact" className="btn btn-primary btn-block">
                  Write to me
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M5 12h13M12 5l7 7-7 7" />
                  </svg>
                </Link>
                {profile.email && (
                  <a href={`mailto:${profile.email}`} className="btn btn-ghost btn-block">
                    {profile.email}
                  </a>
                )}
                <span className="form-note center">Replies within two working days.</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
