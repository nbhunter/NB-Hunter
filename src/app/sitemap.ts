import type { MetadataRoute } from "next";
import { listNotes } from "@/lib/queries";
import { TOOLS } from "@/lib/tools";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://nbhunter.dpdns.org").replace(/\/$/, "");
  const now = new Date();

  const pages = ["", "/about", "/academics", "/notes", "/tools", "/videos", "/resources", "/community", "/contact", "/cv"].map((p) => ({
    url: `${base}${p || "/"}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.8,
  }));

  const notes = (await listNotes()).map((n) => ({
    url: `${base}/notes/${n.slug}`,
    lastModified: new Date(n.updated_at || n.published_at || now),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const tools = TOOLS.map((t) => ({
    url: `${base}/tools/${t.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...pages, ...notes, ...tools];
}
