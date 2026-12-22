import Link from "next/link";
import Reveal from "@/components/reveal";
import { getProfile, listCertifications, listEducation, listNotes, listProjects, listServices, stats } from "@/lib/queries";
import { brandMark, categoryLabel, formatDate, statusLabel, statusTone, yearRange } from "@/lib/format";

export default async function HomePage() {
  const profile = await getProfile();
  const education = await listEducation();
  const certificates = await listCertifications();
  const projects = await listProjects();
  const featured = projects.filter((p) => p.featured && p.status !== "archived");
  const rest = projects.filter((p) => !p.featured && p.status !== "archived");
  const rows = [...featured, ...rest].slice(0, 4);
  const notes = await listNotes({ limit: 4 });
  const services = await listServices();
  const s = await stats();
  const year = new Date().getFullYear();

  return (
    <>
      {/* ------------------------------------------------------------ hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-top">
            <span className="kicker">
              <b>◆</b> {profile.brand} · Index {year}
            </span>
            <span className="kicker">
              {profile.location || "Bangladesh"}
              <b>/</b>
              {profile.company_status}
            </span>
          </div>

          <h1 className="hero-title">
            <span className="line">I study,</span>
            <span className="line indent">I build,</span>
            <span className="line">
              then I <em>write</em> it down.
            </span>
          </h1>

          <div className="hero-bottom">
            <div>
              <p className="lead">{profile.tagline}</p>

              <div className="row wrap mt-3" style={{ gap: 10 }}>
                <Link href="/projects" className="btn btn-primary">
                  See the work
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M5 12h13M12 5l7 7-7 7" />
                  </svg>
                </Link>
                <Link href="/notes" className="btn btn-ghost">
                  Read the notes
                </Link>
                <Link href="/tools" className="btn btn-ghost">
                  Tools
                </Link>
              </div>

              <p className="hero-note mt-4">
                I keep this site by hand: the marks I earned, the things I built, the notes I wrote to
                understand a chapter. Nothing here is a template, and nothing is finished.
              </p>
            </div>

            <div className="hero-side">
              <div className="hero-figure">
                <div className="portrait">
                  {profile.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={profile.avatar_url} alt={profile.full_name} />
                  ) : (
                    <span className="portrait-initials">{brandMark(profile.full_name || profile.brand)}</span>
                  )}
                </div>
                <div className="figure-caption">
                  <span>Fig. 01 · {profile.full_name || profile.brand}</span>
                  <span>{year}</span>
                </div>
              </div>
            </div>
          </div>

          <nav className="hero-index" aria-label="Sections">
            {[
              { href: "/academics", n: "02", label: "Academics", note: `${education.length} institutions` },
              { href: "/projects", n: "03", label: "Projects", note: `${projects.length} entries` },
              { href: "/notes", n: "04", label: "Writing", note: `${s.notes} published` },
              { href: "/tools", n: "05", label: "Tools", note: "12 in the browser" },
              { href: "/company", n: "06", label: "Studio", note: profile.company_status },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="hero-index-row">
                <span className="n">{item.n}</span>
                <span className="label">{item.label}</span>
                <span className="note">{item.note}</span>
              </Link>
            ))}
          </nav>

          <div className="stats">
            <div className="stat">
              <b>{s.projects}</b>
              <span>Projects</span>
            </div>
            <div className="stat">
              <b>{s.notes}</b>
              <span>Notes published</span>
            </div>
            {s.certificates > 0 && (
              <div className="stat">
                <b>{s.certificates}</b>
                <span>Certificates</span>
              </div>
            )}
            <div className="stat">
              <b>{`${Math.max(1, year - 2022)}+`}</b>
              <span>Years building</span>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- now */}
      {profile.now && (
        <section>
          <div className="container">
            <div className="row-between wrap" style={{ gap: 24, paddingBlock: 26, borderBottom: "1px solid var(--rule)" }}>
              <div className="row" style={{ gap: 20, alignItems: "flex-start" }}>
                <span className="meta nowrap">Currently</span>
                <p style={{ maxWidth: "72ch", fontSize: 15, color: "var(--ink-2)" }}>{profile.now}</p>
              </div>
              <span className="meta nowrap">{formatDate(profile.updated_at)}</span>
            </div>
          </div>
        </section>
      )}

      {/* --------------------------------------------------- selected work */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>01</b> Selected work
              </span>
              <h2 className="h2">
                Work that exists, <em className="serif">not just ideas</em>.
              </h2>
            </div>
            <div className="section-head-meta">
              <span className="meta">{projects.length} entries</span>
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
          </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------ academics */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>02</b> Academic record
              </span>
              <h2 className="h2">
                The paper trail behind <em className="serif">the story</em>.
              </h2>
            </div>
            <div className="section-head-meta">
              <span className="meta">{education.length} institutions</span>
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
                    <th>Institution</th>
                    <th>Programme</th>
                    <th>Years</th>
                    <th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {education.map((e) => (
                    <tr key={e.id}>
                      <td>
                        <div className="cell-title">{e.institution}</div>
                      </td>
                      <td>{[e.degree, e.field].filter(Boolean).join(" · ")}</td>
                      <td className="num">{yearRange(e.start_year, e.end_year)}</td>
                      <td className="num">{e.grade || "—"}</td>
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
                    <span>{c.title} · {c.year}</span>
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

      {/* ---------------------------------------------------------- writing */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>03</b> Writing
              </span>
              <h2 className="h2">
                Notes from <em className="serif">the workbench</em>.
              </h2>
            </div>
            <div className="section-head-meta">
              <span className="meta">{s.notes} published</span>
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

      {/* ----------------------------------------------------------- studio */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>04</b> {profile.company_name || "The studio"}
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
                  <div key={sv.id} className="row" style={{ gap: 18, paddingBlock: 14, borderBottom: "1px solid var(--rule)", alignItems: "flex-start" }}>
                    <span className="meta" style={{ paddingTop: 4 }}>{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span style={{ display: "block", fontSize: 15.5, fontWeight: 550, letterSpacing: "-0.01em" }}>{sv.title}</span>
                      <span className="faint" style={{ display: "block", fontSize: 13, marginTop: 3, maxWidth: "58ch" }}>
                        {sv.description}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
              <div className="row wrap mt-3" style={{ gap: 10 }}>
                <Link href="/company" className="btn btn-primary">Read the plan</Link>
                <Link href="/contact?kind=company" className="btn btn-ghost">Start a conversation</Link>
              </div>
            </div>

            <aside>
              <div className="plate plate-marks">
                <span className="meta">Working principles</span>
                <ol style={{ margin: "18px 0 0", paddingLeft: 18, fontSize: 13.5, color: "var(--ink-2)", lineHeight: 1.7 }}>
                  <li>One customer at a time.</li>
                  <li>Ship in weeks, not quarters.</li>
                  <li>Price outcomes, not hours.</li>
                  <li>Say no to what I cannot maintain.</li>
                </ol>
                <div className="figure-caption" style={{ marginTop: 20, borderTop: "1px solid var(--rule)", paddingTop: 10 }}>
                  <span>Studio charter</span>
                  <span>Rev. 01</span>
                </div>
              </div>
              <p className="hero-note mt-2">
                The studio is small on purpose. You talk to the person writing the code.
              </p>
            </aside>
          </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------------- cta */}
      <section className="cta-block">
        <div className="container">
          <div className="cta-grid">
            <div>
              <span className="kicker">
                <b>05</b> Contact
              </span>
              <h2 className="display" style={{ marginTop: 16 }}>
                Tell me the <em className="serif">problem</em>, not the brief.
              </h2>
              <p className="lead mt-2">
                Two paragraphs is enough. You get an honest read, a rough timeline and a price range, even when the answer is no.
              </p>
            </div>
            <div className="stack" style={{ gap: 10 }}>
              <Link href="/contact" className="btn btn-primary btn-block">
                Write to me
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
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
      </section>
    </>
  );
}
