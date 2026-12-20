import Link from "next/link";
import type { Metadata } from "next";
import { contactAction } from "@/lib/actions";
import { getProfile } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions, projects, collaborations — or just to say hello.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string; subject?: string; kind?: string }>;
}) {
  const { sent, error, subject, kind } = await searchParams;
  const profile = getProfile();
  const socials = [
    { href: profile.github, label: "GitHub" },
    { href: profile.linkedin, label: "LinkedIn" },
    { href: profile.facebook, label: "Facebook" },
    { href: profile.x_url, label: "X / Twitter" },
  ].filter((s) => s.href);

  return (
    <>
      <header className="page-head">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Contact</span>
          </nav>
          <h1 className="display">Let&apos;s talk.</h1>
          <p className="lead">
            A question about a project, an offer I should not refuse, or a note that something on this site is wrong —
            all welcome.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="split" style={{ gridTemplateColumns: "1.15fr 0.85fr" }}>
            <div className="card" style={{ padding: "clamp(22px, 3vw, 34px)" }}>
              {sent && (
                <div className="alert alert-success mb-3" style={{ marginBottom: 20 }}>
                  <span>✓</span>
                  <span>Message received. It is in my inbox — I usually reply within two working days.</span>
                </div>
              )}
              {error && (
                <div className="alert alert-error" style={{ marginBottom: 20 }}>
                  <span>!</span>
                  <span>Please add your name, a valid email address and a message.</span>
                </div>
              )}

              <form action={contactAction} className="form-grid">
                <div className="field">
                  <label htmlFor="name">Your name</label>
                  <input id="name" name="name" className="input" placeholder="Full name" required maxLength={120} />
                </div>
                <div className="field">
                  <label htmlFor="email">Email</label>
                  <input id="email" name="email" type="email" className="input" placeholder="you@example.com" required maxLength={160} />
                </div>
                <div className="field full">
                  <label htmlFor="subject">Subject</label>
                  <input
                    id="subject"
                    name="subject"
                    className="input"
                    placeholder="What is this about?"
                    defaultValue={subject || ""}
                    maxLength={160}
                  />
                </div>
                <div className="field full">
                  <label htmlFor="body">Message</label>
                  <textarea
                    id="body"
                    name="body"
                    className="textarea"
                    placeholder="Two paragraphs is plenty. Links welcome."
                    required
                    maxLength={5000}
                    style={{ minHeight: 170 }}
                  />
                </div>

                <input type="hidden" name="kind" value={kind === "company" ? "company" : "contact"} />
                {/* honeypot — hidden from humans */}
                <div style={{ position: "absolute", left: "-9999px" }} aria-hidden>
                  <label htmlFor="website_field">Website</label>
                  <input id="website_field" name="website_field" tabIndex={-1} autoComplete="off" />
                </div>

                <div className="full row-between wrap" style={{ gap: 14 }}>
                  <span className="form-note">No newsletter. No spam. Just a reply.</span>
                  <button type="submit" className="btn btn-primary">
                    Send message
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                      <path d="M5 12h13M12 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </form>
            </div>

            <aside className="stack">
              <div className="card" style={{ padding: 22 }}>
                <span className="eyebrow">Direct</span>
                <div className="stack mt-2" style={{ gap: 12 }}>
                  {profile.email && (
                    <a href={`mailto:${profile.email}`} style={{ fontSize: 14 }}>
                      {profile.email}
                    </a>
                  )}
                  {profile.phone && <span className="muted" style={{ fontSize: 14 }}>{profile.phone}</span>}
                  <span className="muted" style={{ fontSize: 14 }}>{profile.location}</span>
                </div>
                {socials.length > 0 && (
                  <>
                    <hr className="divider" style={{ margin: "16px 0" }} />
                    <div className="stack" style={{ gap: 8 }}>
                      {socials.map((s) => (
                        <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" style={{ fontSize: 14 }} className="muted">
                          {s.label} ↗
                        </a>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="card" style={{ padding: 22 }}>
                <span className="eyebrow">Good to know</span>
                <ul className="muted mt-2" style={{ paddingLeft: 18, fontSize: 13.5, lineHeight: 1.8 }}>
                  <li>Replies within 2 working days.</li>
                  <li>Freelance work: fixed scope, quoted in BDT or USD.</li>
                  <li>Collaborations and open source: always interested.</li>
                  <li>Recruiters: the CV page has everything.</li>
                </ul>
                <Link href="/cv" className="btn btn-ghost btn-sm btn-block mt-2">Open CV</Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
