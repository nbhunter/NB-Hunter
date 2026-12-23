import Link from "next/link";
import Reveal from "@/components/reveal";
import {
  getProfile,
  listCertifications,
  listEducation,
  listMilestones,
  listNotes,
  listProjects,
  listServices,
  stats,
} from "@/lib/queries";
import { TOOLS } from "@/lib/tools";
import { formatDate, statusLabel, yearRange } from "@/lib/format";

export default async function HomePage() {
  const profile = await getProfile();
  const education = await listEducation();
  const certificates = await listCertifications();
  const projects = await listProjects();
  const notes = await listNotes({ limit: 3 });
  const services = await listServices();
  const milestones = await listMilestones();
  const s = await stats();

  const live = projects.filter((p) => p.status !== "archived");
  const featured = [...live.filter((p) => p.featured), ...live.filter((p) => !p.featured)].slice(0, 3);
  const email = profile.email || "hello@nbhunter.2bd.org";
  const company = profile.company_name || "NB Hunter Studio";

  const process = [
    { n: "01", t: "A conversation", d: "You describe the problem in plain words — no spec documents needed. Two paragraphs is enough." },
    { n: "02", t: "A written plan", d: "Within two working days you get the scope, the timeline and a fixed price. If it is a no, it is an honest no." },
    { n: "03", t: "Build in the open", d: "A staging link from week one. Weekly notes on what changed, what broke and what is next." },
    { n: "04", t: "Handover", d: "The repo, the deployment, the copy and a short manual so nobody is locked in. You own all of it." },
  ];

  const contents = [
    { href: "/services", n: "01", name: "Services & pricing", count: `${services.length} offers` },
    { href: "/projects", n: "02", name: "Selected work", count: `${live.length} builds` },
    { href: "/tools", n: "03", name: "The lab", count: `${TOOLS.length} free tools` },
    { href: "/notes", n: "04", name: "Guides & notes", count: `${s.notes} entries` },
    { href: "/academics", n: "05", name: "Education record", count: `${s.education} institutions` },
    { href: "/company", n: "06", name: "About the studio", count: profile.company_status },
  ];

  return (
    <>
      <header className="hero">
        <div className="container">
          <div className="hero-inner">
            <div>
              <span className="kicker">
                <b>{company}</b> Cox&rsquo;s Bazar, Bangladesh
              </span>
              <h1 className="hero-title">
                Software for the people
                <br />
                the big products <em>forget</em>.
              </h1>
              <p className="hero-lead">
                {company} builds small, useful software for students and local businesses in
                Bangladesh — results trackers, invoicing, stock, study tools. Bangla-first, offline
                where it matters, priced so the answer can be yes.
              </p>
              <div className="hero-actions">
                <Link href="/contact?kind=company" className="btn btn-primary">
                  Start a project
                </Link>
                <Link href="/services" className="btn btn-ghost">
                  Services &amp; pricing
                </Link>
                <Link href="/projects" className="btn btn-ghost">
                  See the work
                </Link>
              </div>
              <div className="hero-meta">
                <span>
                  <i className="live" /> Taking on two builds
                </span>
                <span>
                  <i /> {TOOLS.length} free tools
                </span>
                <span>
                  <i /> {live.length} builds shipped
                </span>
                <span>
                  <i /> Replies in 2 days
                </span>
              </div>
            </div>

            <aside className="hero-visual">
              <div className="now-card">
                <div className="now-card-head">
                  <span>Studio status</span>
                  <b>{profile.company_status}</b>
                </div>
                <p>
                  {profile.company_tagline ||
                    "A small studio building useful software for students and local businesses."}
                </p>
                <div className="now-list">
                  <Link href="/services">
                    Packages <span>{services.length} offers</span>
                  </Link>
                  <Link href="/projects">
                    Selected work <span>{live.length} builds</span>
                  </Link>
                  <Link href="/tools">
                    Free tools <span>{TOOLS.length} live</span>
                  </Link>
                  <a href={`mailto:${email}`}>
                    {email} <span>write</span>
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </header>

      <section className="section" aria-label="Contents">
        <div className="container">
          <div className="toc">
            {contents.map((c) => (
              <Link key={c.href} href={c.href}>
                <span className="toc-num">{c.n}</span>
                <span className="toc-name">{c.name}</span>
                <span className="toc-dots" aria-hidden="true" />
                <span className="toc-count">{c.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Reveal as="section" className="section" id="services">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>01</b> What we do
              </span>
              <h2 className="h2">Four things, done properly.</h2>
            </div>
            <Link href="/services" className="link-arrow">
              Services &amp; pricing <span className="arrow">→</span>
            </Link>
          </div>

          <div className="bento">
            {services.slice(0, 4).map((service, i) => (
              <Link key={service.id} href="/services" className={`tile ${i === 0 ? "tile-wide" : ""}`}>
                <span className="tile-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="tile-glyph">{service.icon || "◆"}</span>
                <span className="tile-title">{service.title}</span>
                <span className="tile-desc">{service.description}</span>
                <span className="tile-foot">
                  <span>From a week</span>
                  <span className="tile-arrow">→</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="section" id="process">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>02</b> How it runs
              </span>
              <h2 className="h2">Small, written down, in the open.</h2>
            </div>
            <span className="section-head-meta">Scope → build → handover</span>
          </div>

          <div className="timeline">
            {process.map((p) => (
              <div key={p.n} className="tl-row">
                <span className="tl-year">{p.n}</span>
                <span className="tl-kind">{p.t}</span>
                <span className="tl-body">{p.d}</span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="section" id="work">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>03</b> Selected work
              </span>
              <h2 className="h2">Built, shipping, on paper.</h2>
            </div>
            <Link href="/projects" className="link-arrow">
              All {live.length} builds <span className="arrow">→</span>
            </Link>
          </div>

          <div className="cases">
            {featured.map((p, i) => (
              <Link key={p.id} href={`/projects/${p.slug}`} className="case">
                <span className="case-num">{String(i + 1).padStart(2, "0")}</span>
                <div className="case-cover">
                  {p.cover_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.cover_url} alt={`${p.title} cover`} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
                  ) : (
                    <div className="case-cover-int">{p.title.split(" ")[0]}</div>
                  )}
                </div>
                <div className="case-body">
                  <span className="case-title">{p.title}</span>
                  <span className="case-problem">{p.summary}</span>
                  <span className="case-foot">
                    <span className="badge">
                      <span className="badge-dot" />
                      {statusLabel(p.status)}
                    </span>
                    <span className="case-stack">{p.stack || "Web"}</span>
                  </span>
                </div>
                <div className="case-side">
                  <span className="case-year">{p.year || "—"}</span>
                  <span>Case study</span>
                  <span className="arrow">↗</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="section" id="founder">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>04</b> The person behind it
              </span>
              <h2 className="h2">
                One founder, still a <em className="serif">student</em>.
              </h2>
            </div>
            <Link href="/about" className="link-arrow">
              About {profile.full_name?.split(" ")[0] || "NB Hunter"} <span className="arrow">→</span>
            </Link>
          </div>

          <div className="split">
            <div className="stack-lg">
              <p className="lead">
                {profile.bio
                  ? profile.bio.split("\n")[0]
                  : `${profile.full_name} studies computer science in Cox's Bazar and builds the studio around what the coursework keeps proving: the cheapest software to maintain is the software that solves one real problem well.`}
              </p>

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
                    {education.slice(0, 3).map((e) => (
                      <tr key={e.id}>
                        <td data-label="Institution">
                          <span className="cell-title">{e.institution}</span>
                        </td>
                        <td data-label="Programme">
                          {e.degree}
                          {e.field ? `, ${e.field}` : ""}
                        </td>
                        <td data-label="Years">{yearRange(e.start_year, e.end_year)}</td>
                        <td data-label="Result">{e.grade || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <aside className="stack">
              <div className="aside-block">
                <h4>Certificates</h4>
                {certificates.length ? (
                  certificates.slice(0, 4).map((c) => (
                    <div key={c.id} className="kv">
                      <span>{c.issuer || "Course"}</span>
                      <span>{c.year || c.title}</span>
                    </div>
                  ))
                ) : (
                  <p className="faint" style={{ fontSize: 13 }}>
                    Coursework first; certificates when they earn the line.
                  </p>
                )}
              </div>
              <div className="aside-block">
                <h4>Next on the record</h4>
                {milestones.slice(0, 3).map((m) => (
                  <div key={m.id} className="kv">
                    <span>{m.year}</span>
                    <span>{m.title}</span>
                  </div>
                ))}
              </div>
              <Link href="/cv" className="btn btn-ghost btn-block">
                Read the full CV
              </Link>
            </aside>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="section" id="lab">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>05</b> Free, useful things
              </span>
              <h2 className="h2">
                The <em className="serif">lab</em>, open to everyone.
              </h2>
            </div>
            <Link href="/tools" className="link-arrow">
              All {TOOLS.length} tools <span className="arrow">→</span>
            </Link>
          </div>

          <div className="lab">
            {TOOLS.slice(0, 6).map((t) => (
              <Link key={t.slug} href={`/tools/${t.slug}`}>
                <span className="lab-name">
                  {t.short} <span>Open →</span>
                </span>
                <span className="lab-desc">{t.cost || t.title}</span>
              </Link>
            ))}
          </div>

          <div className="grid grid-2 mt-4" style={{ gap: 18 }}>
            {notes.map((n) => (
              <Link key={n.id} href={`/notes/${n.slug}`} className="quick-link">
                <span>
                  <span className="mono faint" style={{ display: "block", marginBottom: 4 }}>
                    {formatDate(n.published_at || n.created_at)} · note
                  </span>
                  {n.title}
                </span>
                <span className="arrow">→</span>
              </Link>
            ))}
          </div>
        </div>
      </Reveal>

      <div className="cta-block">
        <div className="container">
          <div className="cta-grid">
            <div className="cta-inner">
              <span className="kicker">
                <b>06</b> Start here
              </span>
              <h2 className="display">
                Tell us the problem. <em>Two paragraphs</em> is enough.
              </h2>
              <p>
                You get an honest read, a rough timeline and a fixed price — even when the answer
                is no. {profile.location ? `Cox's Bazar, Bangladesh.` : ""}
              </p>
            </div>
            <div className="cta-actions">
              <Link href="/contact?kind=company" className="btn btn-primary btn-block">
                Write to the studio
              </Link>
              <a href={`mailto:${email}`} className="btn btn-ghost btn-block">
                {email}
              </a>
              <span className="meta center">Replies within two working days.</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
