import CopyGuard from "@/components/copy-guard";
import ScrollProgress from "@/components/scroll-progress";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import { getProfile } from "@/lib/queries";
import { brandMark } from "@/lib/format";

// The public site is content, not a dashboard: let Next prerender it and
// refresh on demand (lib/actions.ts busts the cache on every edit). The old
// `force-dynamic` meant a cold render plus seven database round trips per hit.
export const revalidate = 3600;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://nbhunter.dpdns.org";
  const mark = brandMark(profile.brand);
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
    "Writing in public",
    "Twelve browser tools",
    profile.company_name ? `${profile.company_name} · ${profile.company_status}` : "Studio in planning",
    "Cox's Bazar, Bangladesh",
    "Taking on small projects",
    "এক জায়গায় সবকিছু",
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <noscript>
        <style>{".reveal{opacity:1 !important;transform:none !important}"}</style>
      </noscript>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <CopyGuard />
      <ScrollProgress />

      <div className="aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <div className="frame no-select">
        <SiteHeader brand={profile.brand} initials={mark} subtitle={profile.headline} />

        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {[0, 1].map((pass) => (
              <span key={pass} style={{ display: "flex" }}>
                {ticker.map((t) => (
                  <span key={`${pass}-${t}`}>
                    <b>◆</b>{t}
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
