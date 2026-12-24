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
        <div className="colophon-grid">
          <div className="colophon-brand">
            <p className="colophon-word">
              {profile.brand}
              <em>.</em>
            </p>
            <p>
              Portfolio of {profile.full_name || profile.brand}
              {profile.location ? `, ${profile.location}` : ""}. Case studies, a lab of small
              tools, notes from coursework, and the studio being built on top of it.
            </p>
            <p className="bangla" style={{ fontSize: 13.5 }}>
              শিক্ষা · নির্মাণ · উদ্ভাবন
            </p>
          </div>

          <div>
            <h5>Contents</h5>
            <ul>
              <li><Link href="/services">Services &amp; pricing</Link></li>
              <li><Link href="/projects">Selected work</Link></li>
              <li><Link href="/tools">The lab</Link></li>
              <li><Link href="/resources">Resources</Link></li>
              <li><Link href="/notes">Writing</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/academics">Record</Link></li>
              <li><Link href="/cv">CV</Link></li>
            </ul>
          </div>

          <div>
            <h5>Studio</h5>
            <ul>
              <li><Link href="/company">{profile.company_name || "The studio"}</Link></li>
              <li><Link href="/company#services">Services</Link></li>
              <li><Link href="/company#roadmap">Roadmap</Link></li>
              <li><Link href="/contact?kind=company">Project enquiry</Link></li>
            </ul>
          </div>

          <div>
            <h5>Reach</h5>
            <ul>
              {profile.email && <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>}
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label} ↗
                  </a>
                </li>
              ))}
              {profile.phone && <li><a href={`tel:${profile.phone}`}>{profile.phone}</a></li>}
            </ul>
          </div>
        </div>

        <div className="colophon-base">
          <span>
            © {year} {profile.full_name || profile.brand}
          </span>
          <span>
            Set in Instrument Serif &amp; Archivo · v. IV
          </span>
          <span className="row" style={{ gap: 16 }}>
            <a href="/feed.xml">RSS</a>
            <Link href="/sitemap.xml">Sitemap</Link>
            <Link href="/admin">{brandMark(profile.brand)} owner</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
