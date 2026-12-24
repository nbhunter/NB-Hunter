"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Message = {
  id: number;
  body: string;
  created_at: string;
  member_id: number;
  name: string;
  username: string;
};

function clock(value: string) {
  // SQLite gives "YYYY-MM-DD HH:MM:SS" in UTC.
  const date = new Date(value.replace(" ", "T") + "Z");
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export default function ChatRoom({
  roomId,
  me,
  initial,
}: {
  roomId: number;
  me: { id: number; name: string };
  initial: Message[];
}) {
  const [messages, setMessages] = useState<Message[]>(initial);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastId = useRef(initial.length ? initial[initial.length - 1].id : 0);

  const scrollDown = useCallback((force = false) => {
    const node = scrollRef.current;
    if (!node) return;
    const nearBottom = node.scrollHeight - node.scrollTop - node.clientHeight < 120;
    if (force || nearBottom) node.scrollTop = node.scrollHeight;
  }, []);

  const merge = useCallback((incoming: Message[]) => {
    if (!incoming.length) return;
    setMessages((prev) => {
      const seen = new Set(prev.map((m) => m.id));
      const next = [...prev, ...incoming.filter((m) => !seen.has(m.id))];
      next.sort((a, b) => a.id - b.id);
      lastId.current = next.length ? next[next.length - 1].id : lastId.current;
      return next;
    });
  }, []);

  const poll = useCallback(async () => {
    if (document.visibilityState === "hidden") return;
    try {
      const response = await fetch(`/api/chat/${roomId}?since=${lastId.current}`, {
        headers: { accept: "application/json" },
        cache: "no-store",
      });
      if (response.status === 401) {
        setError("Your session ended. Sign in again to keep chatting.");
        return;
      }
      if (!response.ok) return;
      const data = (await response.json()) as { messages: Message[] };
      merge(data.messages || []);
    } catch {
      /* offline — the next tick tries again */
    }
  }, [merge, roomId]);

  useEffect(() => {
    const timer = window.setInterval(poll, 3000);
    const onVisible = () => {
      if (document.visibilityState === "visible") void poll();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [poll]);

  useEffect(() => {
    scrollDown(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/chat/${roomId}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not send");
      setText("");
      await poll();
      scrollDown(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="chat-window">
      <div className="chat-scroll" ref={scrollRef} aria-live="polite">
        {messages.length === 0 && (
          <p className="chat-empty">
            Nothing here yet.
            <br />
            Say the first thing.
          </p>
        )}
        {messages.map((message) => {
          const mine = message.member_id === me.id;
          return (
            <div key={message.id} className="msg" data-mine={mine}>
              <span className="avatar" aria-hidden="true">
                {initials(message.name)}
              </span>
              <div className="msg-body">
                <div className="msg-who">
                  <span>{mine ? "You" : message.name}</span>
                  <span>{clock(message.created_at)}</span>
                </div>
                <p className="msg-text">{message.body}</p>
              </div>
            </div>
          );
        })}
      </div>

      {error && <p className="chat-error">{error}</p>}

      <form className="chat-form" onSubmit={send}>
        <input
          value={text}
          onChange={(event) => setText(event.target.value.slice(0, 500))}
          placeholder="Write a message…"
          aria-label="Message"
          maxLength={500}
          autoComplete="off"
        />
        <button type="submit" disabled={busy || !text.trim()}>
          {busy ? "…" : "Send"}
        </button>
      </form>
    </div>
  );
}
