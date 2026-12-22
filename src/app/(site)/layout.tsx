import CopyGuard from "@/components/copy-guard";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import { getProfile } from "@/lib/queries";
import { brandMark } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://nbhunter.dpdns.org";
  const mark = brandMark(profile.brand);
  const socials = [
    { href: profile.github, label: "GitHub" },
    { href: profile.linkedin, label: "LinkedIn" },
    { href: profile.facebook, label: "Facebook" },
    { href: profile.x_url, label: "X" },
  ].filter((s) => s.href);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        name: profile.full_name || profile.brand,
        url: base,
        jobTitle: profile.headline,
        email: profile.email ? `mailto:${profile.email}` : undefined,
        address: profile.location ? { "@type": "PostalAddress", addressLocality: profile.location } : undefined,
        sameAs: [profile.github, profile.linkedin, profile.facebook, profile.x_url].filter(Boolean),
      },
      {
        "@type": "Organization",
        name: profile.company_name || profile.brand,
        url: `${base}/company`,
        description: profile.company_tagline,
        founder: { "@type": "Person", name: profile.full_name || profile.brand },
      },
    ],
  };

  const ticker = [
    "Academic record",
    "Selected work",
    profile.company_name ? `${profile.company_name} — ${profile.company_status}` : "Studio in planning",
    "Cox's Bazar · Bangladesh",
    "Open for small projects",
    "Writing in public",
    "এক জায়গায় সবকিছু",
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <aside className="rail" aria-hidden="true">
        <span className="rail-mark">{mark}</span>
        <span className="rail-text">Portfolio &amp; archive — MMXXVI</span>
        <div className="rail-socials">
          {socials.slice(0, 3).map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" tabIndex={-1}>
              {s.label}
            </a>
          ))}
        </div>
      </aside>

      <CopyGuard />

      <div className="frame no-select">
        <SiteHeader brand={profile.brand} initials={mark} subtitle={profile.headline} />

        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {[0, 1].map((pass) => (
              <span key={pass} style={{ display: "flex" }}>
                {ticker.map((t) => (
                  <span key={`${pass}-${t}`}>
                    <b>◆</b>&nbsp;&nbsp;{t}
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>

        <main id="main">{children}</main>
        <SiteFooter profile={profile} />
      </div>
    </>
  );
}
