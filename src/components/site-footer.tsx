import Link from "next/link";
import type { Profile } from "@/lib/queries";
import { brandMark } from "@/lib/format";

export default function SiteFooter({ profile }: { profile: Profile }) {
  const year = new Date().getFullYear();
  const socials = [
    { href: profile.github, label: "GitHub" },
    { href: profile.linkedin, label: "LinkedIn" },
    { href: profile.facebook, label: "Facebook" },
    { href: profile.x_url, label: "X" },
  ].filter((s) => s.href);

  return (
    <footer className="colophon">
      <div className="container">
        <div className="colophon-cta">
          <p className="wordmark-huge">
            {profile.brand}
            <span className="dot">.</span>
          </p>
          <div className="colophon-cta-side">
            <p className="faint" style={{ fontSize: 13.5, maxWidth: "34ch" }}>
              Written, designed and maintained by hand{profile.location ? ` in ${profile.location}` : ""}.
              This site is my notebook, my record and my shopfront in one.
            </p>
            <p style={{ marginTop: 16 }}>
              <Link href="/contact" className="link-arrow">
                Start a conversation →
              </Link>
            </p>
          </div>
        </div>

        <div className="colophon-top">
          <div>
            <div className="brand" style={{ marginBottom: 16 }}>
              <span className="brand-mark">{brandMark(profile.brand)}</span>
              <span className="brand-name">{profile.brand}</span>
            </div>
            <p className="faint" style={{ fontSize: 13, maxWidth: "34ch" }}>
              {profile.tagline}
            </p>
            <p className="bangla faint" style={{ fontSize: 13.5, marginTop: 16 }}>
              শিক্ষা · নির্মাণ · উদ্ভাবন
            </p>
          </div>

          <div>
            <h4>Index</h4>
            <Link href="/about">About</Link>
            <Link href="/academics">Academics</Link>
            <Link href="/projects">Projects</Link>
            <Link href="/notes">Writing</Link>
            <Link href="/tools">Tools</Link>
            <Link href="/cv">Curriculum vitae</Link>
          </div>

          <div>
            <h4>Studio</h4>
            <Link href="/company">{profile.company_name || "The studio"}</Link>
            <Link href="/company#services">Services</Link>
            <Link href="/company#roadmap">Roadmap</Link>
            <Link href="/contact?kind=company">Project enquiry</Link>
          </div>

          <div>
            <h4>Reach</h4>
            {profile.email && <a href={`mailto:${profile.email}`}>{profile.email}</a>}
            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label} ↗
              </a>
            ))}
            {profile.location && (
              <span className="faint" style={{ display: "block", fontSize: 13, paddingBlock: 5 }}>
                {profile.location}
              </span>
            )}
          </div>
        </div>

        <div className="colophon-bottom">
          <span>
            © {year} {profile.full_name || profile.brand}. All rights reserved.
          </span>
          <span>Set in Bricolage Grotesque, Instrument Serif &amp; JetBrains Mono</span>
          <span className="row" style={{ gap: 16 }}>
            <a href="/feed.xml">RSS</a>
            <Link href="/sitemap.xml">Sitemap</Link>
            <Link href="/admin">Owner login</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
