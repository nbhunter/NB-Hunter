import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import "./admin.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://nbhunter.2bd.net";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NB Hunter — Academics, Work & Studio",
    template: "%s · NB Hunter",
  },
  description:
    "One home for everything: academic record, projects, writing, and the company being built on top of it. Cox's Bazar, Bangladesh.",
  keywords: ["NB Hunter", "portfolio", "student developer", "Bangladesh", "academics", "NB Hunter Studio"],
  authors: [{ name: "NB Hunter", url: siteUrl }],
  openGraph: {
    type: "website",
    url: siteUrl,
    title: "NB Hunter — Academics, Work & Studio",
    description: "Academic record, projects, writing and a company in the making.",
    siteName: "NB Hunter",
  },
  twitter: { card: "summary_large_image", title: "NB Hunter", description: "Academics, work and a studio in the making." },
  alternates: { canonical: "/", types: { "application/rss+xml": "/feed.xml" } },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07080b" },
    { media: "(prefers-color-scheme: light)", color: "#f6f6f9" },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeScript = `(function(){try{var t=localStorage.getItem('nb-theme');if(!t){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='dark';}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
