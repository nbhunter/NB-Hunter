import { all, get, run } from "./db";
import { allow, cleanText } from "./member";

/**
 * Rooms and messages.
 *
 * The authorization rule is one line and it is enforced in SQL, not in the UI:
 * a member can read a room only if a chat_members row exists for them. Every
 * read and every write goes through these helpers, so a tampered room id
 * simply returns nothing instead of someone else's conversation.
 */

export type Room = {
  id: number;
  slug: string;
  title: string;
  topic: string;
  kind: string;
  member_count: number;
  last_at: string | null;
  last_body: string | null;
  unread: number;
};

export type ChatMessage = {
  id: number;
  body: string;
  created_at: string;
  member_id: number;
  name: string;
  username: string;
};

export const DEFAULT_ROOMS = [
  { slug: "lobby", title: "Lobby", topic: "Say hello, ask anything.", kind: "public" },
  { slug: "study", title: "Study room", topic: "Exams, notes, results, deadlines.", kind: "public" },
  { slug: "build", title: "Build room", topic: "Code, tools, side projects.", kind: "public" },
  { slug: "help", title: "Help desk", topic: "Stuck? Describe the problem.", kind: "public" },
];

/** Creates the four house rooms if the table is empty. */
export async function ensureRooms() {
  const row = await get<{ n: number }>("SELECT COUNT(*) AS n FROM chat_rooms");
  if ((row?.n ?? 0) > 0) return;
  for (const room of DEFAULT_ROOMS) {
    await run(
      "INSERT OR IGNORE INTO chat_rooms (slug, title, topic, kind) VALUES (?, ?, ?, ?)",
      room.slug,
      room.title,
      room.topic,
      room.kind
    );
  }
}

export async function roomsFor(memberId: number): Promise<Room[]> {
  return all<Room>(
    `SELECT r.id, r.slug, r.title, r.topic, r.kind,
            (SELECT COUNT(*) FROM chat_members c WHERE c.room_id = r.id) AS member_count,
            (SELECT MAX(created_at) FROM chat_messages m WHERE m.room_id = r.id AND m.deleted = 0) AS last_at,
            (SELECT body FROM chat_messages m WHERE m.room_id = r.id AND m.deleted = 0 ORDER BY m.id DESC LIMIT 1) AS last_body,
            (SELECT COUNT(*) FROM chat_messages m
              WHERE m.room_id = r.id AND m.deleted = 0 AND m.id > cm.last_read) AS unread
       FROM chat_members cm
       JOIN chat_rooms r ON r.id = cm.room_id
      WHERE cm.member_id = ?
      ORDER BY r.kind = 'dm' DESC, COALESCE(last_at, r.created_at) DESC`,
    memberId
  );
}

export async function publicRooms() {
  return all<{ id: number; slug: string; title: string; topic: string; member_count: number }>(
    `SELECT r.id, r.slug, r.title, r.topic,
            (SELECT COUNT(*) FROM chat_members c WHERE c.room_id = r.id) AS member_count
       FROM chat_rooms r WHERE r.kind = 'public' ORDER BY r.id ASC`
  );
}

export async function joinRoom(roomId: number, memberId: number) {
  const room = await get<{ id: number; kind: string }>("SELECT id, kind FROM chat_rooms WHERE id = ?", roomId);
  if (!room || room.kind !== "public") return false;
  await run("INSERT OR IGNORE INTO chat_members (room_id, member_id) VALUES (?, ?)", roomId, memberId);
  return true;
}

/** Room + membership in one query — the only door into a conversation. */
export async function roomForMember(roomId: number, memberId: number) {
  return get<{ id: number; slug: string; title: string; topic: string; kind: string }>(
    `SELECT r.id, r.slug, r.title, r.topic, r.kind
       FROM chat_rooms r JOIN chat_members cm ON cm.room_id = r.id
      WHERE r.id = ? AND cm.member_id = ?`,
    roomId,
    memberId
  );
}

export async function messagesSince(roomId: number, memberId: number, since: number, limit = 60) {
  const room = await roomForMember(roomId, memberId);
  if (!room) return null;
  const rows = await all<ChatMessage>(
    `SELECT m.id, m.body, m.created_at, m.member_id, mb.name, mb.username
       FROM chat_messages m JOIN members mb ON mb.id = m.member_id
      WHERE m.room_id = ? AND m.deleted = 0 AND m.id > ?
      ORDER BY m.id ASC LIMIT ?`,
    roomId,
    Math.max(0, Math.floor(since)),
    limit
  );
  // libSQL hands back Row instances; React only accepts plain objects across
  // the server/client boundary, so copy each row into one.
  return rows.map((row) => ({
    id: Number(row.id),
    body: String(row.body),
    created_at: String(row.created_at),
    member_id: Number(row.member_id),
    name: String(row.name),
    username: String(row.username),
  }));
}

export async function postMessage(roomId: number, member: { id: number; name: string }, body: string) {
  const room = await roomForMember(roomId, member.id);
  if (!room) return { ok: false as const, error: "You are not in this room." };

  const text = cleanText(body, 500);
  if (!text) return { ok: false as const, error: "Write something first." };

  // Flood control per member, not per IP: shared campus wifi is one IP.
  if (!allow(`chat:${member.id}`, 20, 60_000)) {
    return { ok: false as const, error: "Slow down a little — 20 messages a minute." };
  }

  const row = await get<{ id: number }>(
    "INSERT INTO chat_messages (room_id, member_id, body) VALUES (?, ?, ?) RETURNING id",
    roomId,
    member.id,
    text
  );
  await run("UPDATE chat_members SET last_read = ? WHERE room_id = ? AND member_id = ?", row?.id ?? 0, roomId, member.id);
  return { ok: true as const, id: Number(row?.id ?? 0) };
}

export async function markRead(roomId: number, memberId: number, lastId: number) {
  await run(
    "UPDATE chat_members SET last_read = MAX(last_read, ?) WHERE room_id = ? AND member_id = ?",
    Math.max(0, Math.floor(lastId)),
    roomId,
    memberId
  );
}

/**
 * A direct room between two members. Reused if it already exists, so clicking
 * the same person twice does not spawn a second conversation.
 */
export async function directRoom(a: number, b: number) {
  if (a === b) return null;
  const existing = await get<{ id: number }>(
    `SELECT r.id FROM chat_rooms r
       JOIN chat_members x ON x.room_id = r.id AND x.member_id = ?
       JOIN chat_members y ON y.room_id = r.id AND y.member_id = ?
      WHERE r.kind = 'dm' LIMIT 1`,
    a,
    b
  );
  if (existing) return existing.id;

  const other = await get<{ name: string; username: string }>(
    "SELECT name, username FROM members WHERE id = ? AND status = 'active'",
    b
  );
  if (!other) return null;

  const me = await get<{ name: string }>("SELECT name FROM members WHERE id = ?", a);
  const slug = `dm-${Math.min(a, b)}-${Math.max(a, b)}`;
  const row = await get<{ id: number }>(
    "INSERT INTO chat_rooms (slug, title, topic, kind, created_by) VALUES (?, ?, ?, 'dm', ?) RETURNING id",
    slug,
    `${me?.name || "Member"} ↔ ${other.name}`,
    "Direct message",
    a
  );
  const id = Number(row?.id ?? 0);
  if (!id) return null;
  await run("INSERT OR IGNORE INTO chat_members (room_id, member_id) VALUES (?, ?), (?, ?)", id, a, id, b);
  return id;
}

export async function roomMembers(roomId: number) {
  return all<{ id: number; name: string; username: string }>(
    `SELECT m.id, m.name, m.username FROM chat_members cm JOIN members m ON m.id = cm.member_id
      WHERE cm.room_id = ? ORDER BY m.name ASC`,
    roomId
  );
}
