import type { Metadata, Viewport } from "next";
import "./fonts.css";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://nbhunter.dpdns.org";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NB Hunter — Free tools, notes & a study community",
    template: "%s · NB Hunter",
  },
  description:
    "Free student tools, academic notes, videos, documents and a community chat — built in Cox's Bazar, Bangladesh. No account needed for the tools.",
  keywords: ["NB Hunter", "student tools", "GPA calculator", "academic notes", "study community", "Bangladesh", "free tools"],
  authors: [{ name: "NB Hunter", url: siteUrl }],
  openGraph: {
    type: "website",
    url: siteUrl,
    title: "NB Hunter — Free tools, notes & a study community",
    description: "Seven free tools, open notes, videos, documents and a real chat.",
    siteName: "NB Hunter",
    images: [
      {
        url: "/brand/og.png",
        width: 1200,
        height: 630,
        alt: "NB Hunter — tools, notes and a room full of people like you.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NB Hunter",
    description: "Free tools, notes and a study community.",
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
