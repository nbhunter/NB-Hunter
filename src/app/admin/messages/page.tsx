import Link from "next/link";
import { messageAction } from "@/lib/actions";
import { listMessages } from "@/lib/queries";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

function ActionButton({ id, op, label, view, danger }: { id: number; op: string; label: string; view: string; danger?: boolean }) {
  return (
    <form action={messageAction} style={{ display: "inline" }}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="op" value={op} />
      <input type="hidden" name="view" value={view} />
      <button type="submit" className={`btn btn-sm ${danger ? "btn-danger" : "btn-ghost"}`}>
        {label}
      </button>
    </form>
  );
}

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view } = await searchParams;
  const archived = view === "archived";
  const messages = await listMessages({ archived });
  const inbox = await listMessages();
  const unread = inbox.filter((m) => !m.is_read).length;

  return (
    <>
      <div className="admin-head">
        <div>
          <div className="admin-crumbs">Inbox</div>
          <h1>Messages</h1>
          <p>Every submission from the contact form and the studio page lands here.</p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <Link href="/admin/messages" className="btn btn-sm" style={!archived ? { borderColor: "var(--accent)", color: "var(--accent)" } : undefined}>
            Inbox {unread > 0 && `· ${unread}`}
          </Link>
          <Link href="/admin/messages?view=archived" className="btn btn-sm" style={archived ? { borderColor: "var(--accent)", color: "var(--accent)" } : undefined}>
            Archived
          </Link>
          <form action={messageAction}>
            <input type="hidden" name="id" value={0} />
            <input type="hidden" name="op" value="readall" />
            <input type="hidden" name="view" value={view ?? ""} />
            <button type="submit" className="btn btn-ghost btn-sm">Mark all read</button>
          </form>
        </div>
      </div>

      <div className="stack">
        {messages.map((m) => (
          <article key={m.id} className="msg" data-unread={m.is_read === 0}>
            <div className="msg-head">
              <div>
                <span className="msg-from">{m.name}</span>{" "}
                <a href={`mailto:${m.email}`} className="faint" style={{ fontSize: 12.5 }}>
                  &lt;{m.email}&gt;
                </a>
                {m.kind === "company" && <span className="badge badge-amber" style={{ marginLeft: 8 }}>Studio enquiry</span>}
                {!m.is_read && <span className="badge badge-accent" style={{ marginLeft: 8 }}>New</span>}
              </div>
              <span className="mono faint" style={{ fontSize: 11 }}>
                {formatDate(m.created_at, { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
            <div style={{ fontSize: 14, color: "var(--text)", fontWeight: 500 }}>{m.subject}</div>
            <div className="msg-body">{m.body}</div>
            <div className="row wrap" style={{ gap: 6, marginTop: 4 }}>
              <a href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`} className="btn btn-sm">
                Reply by email
              </a>
              {!m.is_read && <ActionButton id={m.id} op="read" label="Mark read" view={view ?? ""} />}
              {m.is_read && !archived && <ActionButton id={m.id} op="unread" label="Mark unread" view={view ?? ""} />}
              {archived ? (
                <ActionButton id={m.id} op="restore" label="Restore" view={view ?? ""} />
              ) : (
                <ActionButton id={m.id} op="archive" label="Archive" view={view ?? ""} />
              )}
              <ActionButton id={m.id} op="delete" label="Delete" view={view ?? ""} danger />
            </div>
          </article>
        ))}
        {!messages.length && (
          <div className="empty">
            {archived ? "Nothing archived." : "The inbox is empty. Share the contact page and see what arrives."}
          </div>
        )}
      </div>
    </>
  );
}
