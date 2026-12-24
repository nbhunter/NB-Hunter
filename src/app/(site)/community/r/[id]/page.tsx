import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ChatRoom from "@/components/community/chat-room";
import { currentMember } from "@/lib/member";
import { messagesSince, roomForMember, roomMembers, roomsFor } from "@/lib/community";

export const dynamic = "force-dynamic";

export default async function RoomPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await currentMember();
  if (!member) redirect(`/signin?next=/community`);

  const { id } = await params;
  const roomId = Number(id);
  if (!Number.isInteger(roomId) || roomId <= 0) notFound();

  const room = await roomForMember(roomId, member.id);
  if (!room) notFound();

  const initial = (await messagesSince(roomId, member.id, 0, 60)) || [];
  const rooms = await roomsFor(member.id);
  const people = await roomMembers(roomId);

  return (
    <div className="container" style={{ paddingTop: "clamp(16px, 2.4vw, 28px)", paddingBottom: 32 }}>
      <div className="comm-shell">
        <aside className="comm-side">
          <div className="panel">
            <div className="panel-head">
              <h3>Rooms</h3>
              <Link href="/community" className="mono faint" style={{ fontSize: 9 }}>
                all
              </Link>
            </div>
            <div className="room-list">
              {rooms.map((r) => (
                <Link
                  key={r.id}
                  href={`/community/r/${r.id}`}
                  className="room-link"
                  data-active={r.id === roomId}
                >
                  <span className="room-hash">{r.kind === "dm" ? "@" : "#"}</span>
                  <span className="room-name">{r.title}</span>
                  {r.unread > 0 ? <span className="room-unread">{r.unread}</span> : <span className="room-meta" />}
                </Link>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <h3>In this room</h3>
              <span className="mono faint" style={{ fontSize: 9 }}>
                {people.length}
              </span>
            </div>
            <div className="panel-body" style={{ paddingTop: 6 }}>
              {people.map((person) => (
                <div key={person.id} className="member-row">
                  <span className="avatar">
                    {person.name
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((p) => p[0]?.toUpperCase())
                      .join("")}
                  </span>
                  <span className="member-name">
                    {person.name}
                    <span>@{person.username}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <section>
          <div className="chat-head">
            <div>
              <span className="mono faint" style={{ fontSize: 9 }}>
                {room.kind === "dm" ? "Direct message" : `#${room.slug}`}
              </span>
              <h2>{room.title}</h2>
            </div>
            <span className="mono faint" style={{ fontSize: 9 }}>
              {room.topic}
            </span>
          </div>
          <ChatRoom roomId={roomId} me={{ id: member.id, name: member.name }} initial={initial} />
        </section>
      </div>
    </div>
  );
}
