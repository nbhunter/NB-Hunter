import type { Metadata } from "next";
import Link from "next/link";
import { currentMember, listMembers } from "@/lib/member";
import { ensureRooms, publicRooms, roomsFor } from "@/lib/community";
import { directAction, joinRoomAction, signoutAction } from "@/lib/community-actions";

export const metadata: Metadata = {
  title: "Community",
  description: "Rooms for students building things: study, code, help, and direct messages.",
};

export const dynamic = "force-dynamic";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string; error?: string }>;
}) {
  const { welcome, error } = await searchParams;
  const member = await currentMember();
  await ensureRooms();

  const rooms = member ? await roomsFor(member.id) : [];
  const open = await publicRooms();
  const members = await listMembers(24);
  const mine = new Set(rooms.map((r) => r.id));

  return (
    <div className="container" style={{ paddingTop: "clamp(20px, 3vw, 34px)", paddingBottom: 40 }}>
      <div className="row-between wrap" style={{ marginBottom: 18 }}>
        <div>
          <span className="kicker">
            <b>Community</b> {members.length} people
          </span>
          <h1 className="h2" style={{ marginTop: 8 }}>
            {member ? `Hello, ${member.name.split(" ")[0]}.` : "Rooms, messages, people."}
          </h1>
        </div>
        {member ? (
          <form action={signoutAction}>
            <button type="submit" className="btn btn-ghost btn-sm">
              Sign out
            </button>
          </form>
        ) : (
          <div className="row" style={{ gap: 8 }}>
            <Link href="/signin" className="btn btn-ghost btn-sm">
              Sign in
            </Link>
            <Link href="/join" className="btn btn-primary btn-sm">
              Join
            </Link>
          </div>
        )}
      </div>

      {welcome && <p className="alert" style={{ marginBottom: 14 }}>You are in. Say hello in the lobby.</p>}
      {error && <p className="alert alert-error" style={{ marginBottom: 14 }}>That conversation could not be opened.</p>}

      <div className="comm-shell">
        <aside className="comm-side">
          <div className="panel">
            <div className="panel-head">
              <h3>Your rooms</h3>
              <span className="mono faint" style={{ fontSize: 9 }}>
                {rooms.length}
              </span>
            </div>
            <div className="room-list">
              {member ? (
                rooms.length ? (
                  rooms.map((room) => (
                    <Link key={room.id} href={`/community/r/${room.id}`} className="room-link">
                      <span className="room-hash">{room.kind === "dm" ? "@" : "#"}</span>
                      <span className="room-name">{room.title}</span>
                      {room.unread > 0 ? <span className="room-unread">{room.unread}</span> : <span className="room-meta" />}
                    </Link>
                  ))
                ) : (
                  <p className="help" style={{ padding: 8 }}>No rooms yet — join one below.</p>
                )
              ) : (
                <p className="help" style={{ padding: 8 }}>
                  <Link href="/join">Join</Link> to see your rooms.
                </p>
              )}
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <h3>People</h3>
              <span className="mono faint" style={{ fontSize: 9 }}>
                newest
              </span>
            </div>
            <div className="panel-body" style={{ paddingTop: 6, paddingBottom: 6 }}>
              {members.map((m) => (
                <div key={m.id} className="member-row">
                  <span className="avatar">{initials(m.name)}</span>
                  <span className="member-name">
                    {m.name}
                    <span>@{m.username}</span>
                  </span>
                  {member && member.id !== m.id && (
                    <form action={directAction}>
                      <input type="hidden" name="memberId" value={m.id} />
                      <button type="submit" className="btn btn-ghost btn-sm">
                        Chat
                      </button>
                    </form>
                  )}
                </div>
              ))}
              {!members.length && <p className="help">Nobody yet. Be the first.</p>}
            </div>
          </div>
        </aside>

        <section style={{ display: "grid", gap: 12 }}>
          <div className="section-head" style={{ marginBottom: 4 }}>
            <div>
              <span className="kicker">
                <b>Open rooms</b>
              </span>
              <h2 className="comm-title">Pick a room.</h2>
            </div>
          </div>

          <div className="room-grid">
            {open.map((room) => (
              <div key={room.id} className="room-card">
                <div className="row-between">
                  <span className="mono faint" style={{ fontSize: 9 }}>
                    #{room.slug}
                  </span>
                  <span className="mono faint" style={{ fontSize: 9 }}>
                    {room.member_count} in
                  </span>
                </div>
                <h3>{room.title}</h3>
                <p style={{ fontSize: 13, color: "var(--ink-3)" }}>{room.topic}</p>
                {member ? (
                  mine.has(room.id) ? (
                    <Link href={`/community/r/${room.id}`} className="link-arrow">
                      Open <span className="arrow">→</span>
                    </Link>
                  ) : (
                    <form action={joinRoomAction}>
                      <input type="hidden" name="roomId" value={room.id} />
                      <button type="submit" className="link-arrow" style={{ background: "none", border: 0, padding: 0, cursor: "pointer" }}>
                        Join room <span className="arrow">→</span>
                      </button>
                    </form>
                  )
                ) : (
                  <Link href="/join" className="link-arrow">
                    Join to enter <span className="arrow">→</span>
                  </Link>
                )}
              </div>
            ))}
          </div>

          <div className="panel">
            <div className="panel-head">
              <h3>House rules</h3>
              <span className="mono faint" style={{ fontSize: 9 }}>
                three lines
              </span>
            </div>
            <div className="panel-body">
              <ul className="brief-list" style={{ fontSize: 13.5 }}>
                <li>Be useful or be kind. Both is better.</li>
                <li>No spam, no politics, no selling.</li>
                <li>Anything private stays in a direct message.</li>
              </ul>
              <p className="help mt-3">
                Accounts are for people, not bots. Messages stay in this database — nothing is sent
                to a third party.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
