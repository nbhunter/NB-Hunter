import Link from "next/link";
import { all, count } from "@/lib/db";
import { getProfile, listMessages } from "@/lib/queries";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [drafts, published, projects, unread, certificates, allMessages, profile] = await Promise.all([
    count("notes", "published = 0"),
    count("notes", "published = 1"),
    count("projects"),
    count("messages", "is_read = 0 AND is_archived = 0"),
    count("certifications"),
    listMessages(),
    getProfile(),
  ]);
  const messages = allMessages.slice(0, 3);

  const byCategory = await all<{ category: string; n: number }>(
    "SELECT category, COUNT(*) AS n FROM notes WHERE published = 1 GROUP BY category ORDER BY n DESC"
  );
  const maxCategory = Math.max(1, ...byCategory.map((c) => c.n));

  const cards = [
    { label: "Published notes", value: published, hint: `${drafts} draft${drafts === 1 ? "" : "s"} waiting`, href: "/admin/notes" },
    { label: "Projects", value: projects, hint: "case studies & ideas", href: "/admin/projects" },
    { label: "Unread messages", value: unread, hint: "in the inbox", href: "/admin/messages" },
    { label: "Certificates", value: certificates, hint: "on the academics page", href: "/admin/certifications" },
  ];

  const quickLinks = [
    { href: "/admin/notes", label: "Write a note", glyph: "✎" },
    { href: "/admin/projects", label: "Add a project", glyph: "⌘" },
    { href: "/admin/profile", label: "Edit site profile", glyph: "⚙" },
    { href: "/admin/education", label: "Update education", glyph: "🎓" },
    { href: "/admin/messages", label: "Open the inbox", glyph: "✉" },
    { href: "/admin/milestones", label: "Adjust the timeline", glyph: "◷" },
  ];

  return (
    <>
      <div className="admin-head">
        <div>
          <div className="admin-crumbs">Overview</div>
          <h1>Welcome back, {profile.full_name || "NB"}.</h1>
          <p>
            Everything on <strong>{profile.brand}</strong> is edited from here. Changes go live immediately.
          </p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <Link href="/" target="_blank" className="btn btn-ghost btn-sm">
            View site ↗
          </Link>
          <Link href="/admin/notes" className="btn btn-primary btn-sm">
            + New note
          </Link>
        </div>
      </div>

      <div className="stat-grid">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="stat-card">
            <div className="label">{c.label}</div>
            <div className="value">{c.value}</div>
            <div className="hint">{c.hint}</div>
          </Link>
        ))}
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1.4fr 1fr", gap: 18 }}>
        <div className="panel">
          <div className="panel-head">
            <h2>Latest messages</h2>
            <Link href="/admin/messages" className="btn btn-ghost btn-sm">
              Open inbox
            </Link>
          </div>
          <div className="panel-body" style={{ display: "grid", gap: 10 }}>
            {messages.length ? (
              messages.map((m) => (
                <div key={m.id} className="msg" data-unread={m.is_read === 0}>
                  <div className="msg-head">
                    <span className="msg-from">{m.name}</span>
                    <span className="mono faint" style={{ fontSize: 11 }}>
                      {formatDate(m.created_at, { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <div style={{ fontSize: 13.5, color: "var(--text)" }}>{m.subject}</div>
                  <div className="msg-body" style={{ maxHeight: 60, overflow: "hidden" }}>
                    {m.body}
                  </div>
                </div>
              ))
            ) : (
              <div className="empty">No messages yet. The contact form writes here.</div>
            )}
          </div>
        </div>

        <div className="stack">
          <div className="panel">
            <div className="panel-head">
              <h2>Notes by category</h2>
            </div>
            <div className="panel-body" style={{ display: "grid", gap: 12 }}>
              {byCategory.map((c) => (
                <div key={c.category} className="bar-row">
                  <span style={{ textTransform: "capitalize" }}>{c.category}</span>
                  <span className="bar-track">
                    <span className="bar-fill" style={{ width: `${(c.n / maxCategory) * 100}%` }} />
                  </span>
                  <span className="mono faint" style={{ fontSize: 11, textAlign: "right" }}>{c.n}</span>
                </div>
              ))}
              {!byCategory.length && <div className="faint" style={{ fontSize: 13 }}>No published notes yet.</div>}
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <h2>Quick actions</h2>
            </div>
            <div className="panel-body">
              <div className="quick-links">
                {quickLinks.map((q) => (
                  <Link key={q.href} href={q.href} className="quick-link">
                    <span aria-hidden style={{ color: "var(--accent)" }}>{q.glyph}</span>
                    {q.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-body" style={{ fontSize: 12.5, color: "var(--text-faint)" }}>
              Profile last updated <strong style={{ color: "var(--text-dim)" }}>{formatDate(profile.updated_at)}</strong>.
              <br />
              Database: SQLite · WAL · stored on this server.
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
