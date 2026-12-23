import type { Metadata, Viewport } from "next";
import "./fonts.css";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://nbhunter.dpdns.org";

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
    images: [
      {
        url: "/brand/og.png",
        width: 1200,
        height: 630,
        alt: "NB Hunter — I study, I build, I write it down.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NB Hunter",
    description: "Academics, work and a studio in the making.",
    images: ["/brand/og.png"],
  },
  alternates: { canonical: "/", types: { "application/rss+xml": "/feed.xml" } },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "NB Hunter", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf8f3" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0812" },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeScript = `(function(){try{var t=localStorage.getItem('nb-theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='light';}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* The two faces the first screen always uses — everything else is lazy. */}
        <link
          rel="preload"
          href="/fonts/bricolage-grotesque.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/archivo.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
