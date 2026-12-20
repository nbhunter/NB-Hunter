import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import { getProfile } from "@/lib/queries";
import { brandMark } from "@/lib/format";

export const dynamic = "force-dynamic";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const profile = getProfile();
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://nbhunter.2bd.net";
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

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader brand={profile.brand} initials={brandMark(profile.brand)} subtitle={profile.headline} />
      <main id="main">{children}</main>
      <SiteFooter profile={profile} />
    </>
  );
}
