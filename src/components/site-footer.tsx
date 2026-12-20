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
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <div className="brand" style={{ marginBottom: 14 }}>
              <span className="brand-mark">{brandMark(profile.brand)}</span>
              <span>
                {profile.brand}
                <span className="brand-sub">{profile.headline || "Academics · Work · Studio"}</span>
              </span>
            </div>
            <p className="muted" style={{ fontSize: 14, maxWidth: "34ch" }}>
              {profile.tagline}
            </p>
            <p className="footer-bangla faint mt-2" style={{ fontSize: 13.5, letterSpacing: "0.04em" }}>
              শিক্ষা · নির্মাণ · উদ্ভাবন
            </p>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <Link href="/about">About</Link>
            <Link href="/academics">Academics</Link>
            <Link href="/projects">Projects</Link>
            <Link href="/notes">Writing</Link>
          </div>

          <div className="footer-col">
            <h4>Studio</h4>
            <Link href="/company">{profile.company_name || "The studio"}</Link>
            <Link href="/company#services">Services</Link>
            <Link href="/company#roadmap">Roadmap</Link>
            <Link href="/cv">Curriculum vitae</Link>
          </div>

          <div className="footer-col">
            <h4>Reach</h4>
            {profile.email && <a href={`mailto:${profile.email}`}>{profile.email}</a>}
            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            ))}
            {profile.location && <span className="faint" style={{ fontSize: 14, display: "block", paddingBlock: 4 }}>{profile.location}</span>}
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {year} {profile.full_name || profile.brand}. All rights reserved.
          </span>
          <span className="row" style={{ gap: 14 }}>
            <Link href="/admin" className="faint">
              Owner login
            </Link>
            <span aria-hidden>·</span>
            <span>Built with Next.js &amp; SQLite</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
