import { all } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const TABLES = [
  "profile",
  "education",
  "certifications",
  "skills",
  "notes",
  "messages",
  "members",
  "chat_rooms",
    "chat_messages",
];

export async function GET() {
  const user = await currentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const dump: Record<string, unknown> = {
    exported_at: new Date().toISOString(),
    site: process.env.NEXT_PUBLIC_SITE_URL || "https://nbhunter.dpdns.org",
  };
  for (const table of TABLES) {
    dump[table] = await all(`SELECT * FROM ${table}`);
  }

  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(dump, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="nbhunter-backup-${stamp}.json"`,
    },
  });
}
