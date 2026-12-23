import type { Metadata } from "next";
import Link from "next/link";
import AdminNav, { type NavItem } from "@/components/admin/nav";
import { requireUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";
import { collections } from "@/lib/collections";
import { count, get } from "@/lib/db";
import { brandMark, initials } from "@/lib/format";
import "../admin.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread =
    (await get<{ n: number }>("SELECT COUNT(*) AS n FROM messages WHERE is_read = 0 AND is_archived = 0"))?.n ?? 0;
  const drafts = await count("notes", "published = 0");

  const items: NavItem[] = [
    { href: "/admin", label: "Dashboard", glyph: "◈" },
    ...collections.map((c) => ({
      href: `/admin/${c.slug}`,
      label: c.label,
      glyph: c.icon,
      count: c.slug === "notes" ? drafts : 0,
    })),
    { href: "/admin/media", label: "Media", glyph: "▣" },
    { href: "/admin/messages", label: "Inbox", glyph: "✉", count: unread },
    { href: "/admin/profile", label: "Site & profile", glyph: "⚙" },
    { href: "/admin/backup", label: "Backup", glyph: "⇩" },
  ];

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link href="/admin" className="brand">
          <span className="brand-mark">{brandMark(user.name)}</span>
          <span>
            Admin
            <span className="brand-sub">nbhunter.dpdns.org</span>
          </span>
        </Link>

        <AdminNav items={items} />

        <div className="admin-side-foot">
          <Link href="/" target="_blank" className="quick-link" style={{ fontSize: 12.5 }}>
            ↗ &nbsp;View live site
          </Link>
          <div className="admin-user">
            <span className="admin-avatar">{initials(user.name)}</span>
            <span>
              {user.name}
              <br />
              <span className="mono faint" style={{ fontSize: 10.5 }}>@{user.username}</span>
            </span>
          </div>
          <form action={logoutAction}>
            <button type="submit" className="btn btn-ghost btn-sm btn-block">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="admin-main">{children}</div>
    </div>
  );
}
