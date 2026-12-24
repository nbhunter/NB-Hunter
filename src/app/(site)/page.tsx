import Link from "next/link";
import { listMedia, listNotes, stats } from "@/lib/queries";
import { TOOLS } from "@/lib/tools";
import { formatDate } from "@/lib/format";
import "../home.css";

export default async function HomePage() {
  const [s, notes, videos, files] = await Promise.all([
    stats(),
    listNotes({ limit: 3 }),
    listMedia("video"),
    listMedia("application/pdf"),
  ]);

  const pillars = [
    { href: "/tools", name: "Tools", count: `${TOOLS.length}`, line: "Seven small tools. No account." },
    { href: "/notes", name: "Notes", count: `${s.notes}`, line: "Academic notes, in plain words." },
    { href: "/videos", name: "Videos", count: `${videos.length}`, line: "Short explanations you can rewind." },
    { href: "/resources", name: "Documents", count: `${files.length}`, line: "Sheets, slides and paperwork." },
  ];

  return (
    <main className="home container">
      <section className="home-hero">
        <span className="kicker">NB Hunter · Cox&rsquo;s Bazar</span>
        <h1 className="home-title">
          Tools, notes and a room <em>full of people</em> like you.
        </h1>
        <p className="home-lead">
          Free study tools, open notes, and a community where you can ask the question you were
          embarrassed to ask.
        </p>
        <div className="home-actions">
          <Link href="/tools" className="btn btn-primary">
            Open the workbench
          </Link>
          <Link href="/community" className="btn btn-ghost">
            Join the chat
          </Link>
        </div>
        <ul className="home-facts">
          <li>
            <b>{TOOLS.length}</b> tools
          </li>
          <li>
            <b>{s.notes}</b> notes
          </li>
          <li>
            <b>0</b> taka
          </li>
          <li>no trackers, no ads</li>
        </ul>
      </section>

      <section className="home-block">
        <div className="home-block-head">
          <h2>What is inside</h2>
          <Link href="/about">About this desk</Link>
        </div>
        <div className="home-pillars">
          {pillars.map((p) => (
            <Link key={p.href} href={p.href} className="home-pillar">
              <span className="hp-top">
                <span className="hp-name">{p.name}</span>
                <span className="hp-count">{p.count}</span>
              </span>
              <p>{p.line}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-block">
        <div className="home-block-head">
          <h2>The workbench</h2>
          <Link href="/tools">All {TOOLS.length}</Link>
        </div>
        <div className="home-tools">
          {TOOLS.map((t) => (
            <Link key={t.slug} href={`/tools/${t.slug}`} className="home-tool">
              <span className="g" aria-hidden="true">
                {t.glyph}
              </span>
              {t.short}
            </Link>
          ))}
        </div>
      </section>

      <section className="home-block">
        <div className="home-room">
          <div>
            <h2>The lobby is open.</h2>
            <p>
              Register in ten seconds, then talk to other students. Public rooms for study and
              code, private messages when a question is just yours.
            </p>
            <ul className="home-rooms">
              <li>#lobby</li>
              <li>#study</li>
              <li>#build</li>
              <li>#help</li>
            </ul>
          </div>
          <div className="home-actions" style={{ justifyContent: "flex-end" }}>
            <Link href="/join" className="btn btn-primary">
              Create an account
            </Link>
            <Link href="/signin" className="btn btn-ghost">
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {notes.length ? (
        <section className="home-block">
          <div className="home-block-head">
            <h2>Latest notes</h2>
            <Link href="/notes">All notes</Link>
          </div>
          <div className="home-notes">
            {notes.map((n) => (
              <Link key={n.id} href={`/notes/${n.slug}`} className="home-note">
                <strong>{n.title}</strong>
                <span>
                  <span className="tag">{n.category}</span> ·{" "}
                  <time>{formatDate(n.published_at || n.created_at)}</time>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
