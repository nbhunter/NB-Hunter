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
              {profile.full_name || profile.brand}
              {profile.location ? `, ${profile.location}` : ""}. Free tools, academic notes,
              videos and documents — plus a community where people can actually talk.
            </p>
            <p className="bangla" style={{ fontSize: 13.5 }}>
              শিক্ষা · নির্মাণ · উদ্ভাবন
            </p>
          </div>

          <div>
            <h5>Contents</h5>
            <ul>
              <li><Link href="/tools">Tools</Link></li>
              <li><Link href="/notes">Notes</Link></li>
              <li><Link href="/videos">Videos</Link></li>
              <li><Link href="/resources">Documents</Link></li>
              <li><Link href="/community">Community</Link></li>
            </ul>
          </div>

          <div>
            <h5>Community</h5>
            <ul>
              <li><Link href="/community">Rooms</Link></li>
              <li><Link href="/join">Join</Link></li>
              <li><Link href="/signin">Sign in</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/cv">CV</Link></li>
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
