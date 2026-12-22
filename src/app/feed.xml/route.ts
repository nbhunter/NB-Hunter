import { getProfile, listNotes } from "@/lib/queries";

export const dynamic = "force-dynamic";

const esc = (s: string) =>
  String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export async function GET() {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://nbhunter.dpdns.org").replace(/\/$/, "");
  const profile = await getProfile();
  const notes = await listNotes({ limit: 30 });

  const items = notes
    .map(
      (n) => `    <item>
      <title>${esc(n.title)}</title>
      <link>${base}/notes/${n.slug}</link>
      <guid isPermaLink="true">${base}/notes/${n.slug}</guid>
      <description>${esc(n.excerpt)}</description>
      <category>${esc(n.category)}</category>
      <pubDate>${new Date(n.published_at || n.created_at).toUTCString()}</pubDate>
    </item>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(profile.brand)} — Writing</title>
    <link>${base}/notes</link>
    <description>${esc(profile.tagline)}</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
