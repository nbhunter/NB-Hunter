import type { Metadata } from "next";
import Link from "next/link";
import { getProfile, listServices } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Services & pricing",
  description:
    "What NB Hunter Studio builds, how a project runs, what it costs and what you get at the end.",
};

const PACKAGES = [
  {
    n: "01",
    name: "One thing, well made",
    scope: "A landing page, a form, a results checker — one job, no CMS archaeology.",
    time: "1–2 weeks",
    includes: ["Design + build", "Mobile-first", "Hosting setup", "Two rounds of changes"],
  },
  {
    n: "02",
    name: "A working product",
    scope: "Accounts, a database, an admin panel, payments if you need them. The minimum that runs a business.",
    time: "3–6 weeks",
    includes: ["Everything above", "Admin panel", "Data import", "Handover session"],
  },
  {
    n: "03",
    name: "Keep it alive",
    scope: "A monthly retainer for the site you already have: fixes, small features, backups, someone answering.",
    time: "Monthly",
    includes: ["Priority fixes", "Monthly report", "Backups + uptime", "One small feature a month"],
  },
];

const INCLUDED = [
  { t: "Fixed price", d: "Quoted after a short call, written down before work starts. No hourly surprises." },
  { t: "Bangla-first", d: "Interfaces your users actually read, with English where it helps." },
  { t: "Works on 3G", d: "Built for the phone in someone's hand, not a fibre connection in a demo room." },
  { t: "You own it", d: "Repo, deployment, domain, content. Nothing is held hostage." },
];

const FAQ = [
  {
    q: "What does it cost?",
    a: "Depends on scope, and the honest answer needs one conversation. Small builds start around a student's budget; products cost more. You get a fixed number in writing before anything starts, and the number does not move unless the scope does.",
  },
  {
    q: "Do you work with students?",
    a: "Yes — that is most of the work. Result trackers, study planners, thesis sites, department tools. The lab exists because those problems keep repeating.",
  },
  {
    q: "What if I already have a site?",
    a: "Then the first job is usually not a rebuild. We look at what is slow, broken or unused, and fix that before adding anything.",
  },
  {
    q: "How do I pay?",
    a: "Half up front, half at handover, bKash or bank transfer. For retainers, monthly. No card required.",
  },
];

export default async function ServicesPage() {
  const profile = await getProfile();
  const services = await listServices();
  const company = profile.company_name || "NB Hunter Studio";
  const email = profile.email || "hello@nbhunter.2bd.org";

  return (
    <>
      <header className="page-head">
        <div className="container">
          <div className="row-between wrap">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Studio</Link>
              <span className="sep">/</span>
              <span>Services</span>
            </nav>
            <span className="kicker">
              <b>01</b> What we do
            </span>
          </div>
          <h1 className="display">
            Three ways to <em>work together</em>.
          </h1>
          <p className="lead">
            {company} takes on one or two builds at a time. Everything is quoted in writing,
            built in the open and handed over complete.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>Packages</b>
              </span>
              <h2 className="h2">Pick the shape, not the price sheet.</h2>
            </div>
            <span className="section-head-meta">Quoted after a 20-minute call</span>
          </div>

          <div className="bento">
            {PACKAGES.map((p) => (
              <div key={p.n} className="tile tile-wide">
                <span className="tile-num">{p.n}</span>
                <span className="tile-title">{p.name}</span>
                <span className="tile-desc">{p.scope}</span>
                <ul className="tile-list">
                  {p.includes.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
                <span className="tile-foot">
                  <span>{p.time}</span>
                  <Link href="/contact?kind=company" className="tile-arrow">
                    Enquire →
                  </Link>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>02</b> On every job
              </span>
              <h2 className="h2">Four promises.</h2>
            </div>
          </div>
          <div className="grid grid-2" style={{ gap: 14 }}>
            {INCLUDED.map((i, idx) => (
              <div key={i.t} className="panel">
                <div className="panel-head">
                  <h3>
                    {String(idx + 1).padStart(2, "0")} · {i.t}
                  </h3>
                </div>
                <div className="panel-body">
                  <p style={{ fontSize: 14, color: "var(--ink-2)" }}>{i.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="capabilities">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>03</b> What we build
              </span>
              <h2 className="h2">The catalogue.</h2>
            </div>
            <span className="section-head-meta">{services.length} service lines</span>
          </div>

          <div className="index-list">
            {services.map((s, i) => (
              <div key={s.id} className="index-row">
                <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="title">
                    {s.icon ? `${s.icon} ` : ""}
                    {s.title}
                  </span>
                  <span className="desc">{s.description}</span>
                </span>
                <span className="side">Scope on call</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container-narrow">
          <div className="section-head">
            <div>
              <span className="kicker">
                <b>04</b> Questions
              </span>
              <h2 className="h2">The ones people actually ask.</h2>
            </div>
          </div>
          <div className="stack-lg">
            {FAQ.map((f) => (
              <div key={f.q} className="aside-block">
                <h4>{f.q}</h4>
                <p style={{ fontSize: 15, lineHeight: 1.65, color: "var(--ink-2)" }}>{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="cta-block">
        <div className="container">
          <div className="cta-grid">
            <div className="cta-inner">
              <span className="kicker">
                <b>Next step</b>
              </span>
              <h2 className="display">
                Describe the problem. <em>We reply</em> with a plan.
              </h2>
              <p>Two paragraphs, no forms to fill twice. If it is not a fit, you hear that too.</p>
            </div>
            <div className="cta-actions">
              <Link href="/contact?kind=company" className="btn btn-primary btn-block">
                Start a project
              </Link>
              <a href={`mailto:${email}`} className="btn btn-ghost btn-block">
                {email}
              </a>
              <Link href="/projects" className="btn btn-ghost btn-block">
                See the work first
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
