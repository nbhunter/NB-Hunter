"use client";

import { useEffect, useMemo, useState } from "react";
import type { ToolDef } from "@/lib/tools";
import { Pane, Read, Stat, Workbench } from "./ui";

const KEY = "nb-countdown-v1";

function localInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function CountdownTool({ tool }: { tool: ToolDef }) {
  const [title, setTitle] = useState("Final exam");
  const [when, setWhen] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + 21);
    fallback.setHours(9, 0, 0, 0);
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { title?: string; when?: string };
        if (saved.title) setTitle(saved.title);
        setWhen(saved.when || localInput(fallback));
        return;
      }
    } catch {
      /* ignore corrupt storage */
    }
    setWhen(localInput(fallback));
  }, []);

  useEffect(() => {
    if (!when || !title) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ title, when }));
    } catch {
      /* storage can be full or blocked */
    }
  }, [title, when]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const diff = useMemo(() => {
    const t = when ? new Date(when).getTime() : 0;
    if (!t || Number.isNaN(t)) return null;
    return t - now;
  }, [when, now]);

  const passed = diff !== null && diff <= 0;
  const abs = Math.abs(diff ?? 0);
  const days = Math.floor(abs / 86_400_000);
  const hours = Math.floor((abs % 86_400_000) / 3_600_000);
  const mins = Math.floor((abs % 3_600_000) / 60_000);
  const secs = Math.floor((abs % 60_000) / 1000);

  return (
    <Workbench tool={tool}>
      <div className="wb-split">
        <Pane title="The deadline">
          <div className="wb-row">
            <label className="wb-label" htmlFor="cd-title">
              What is it?
            </label>
            <input
              id="cd-title"
              className="wb-input"
              value={title}
              maxLength={48}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Final exam"
            />
          </div>

          <div className="wb-row">
            <label className="wb-label" htmlFor="cd-when">
              Date and time
            </label>
            <input
              id="cd-when"
              className="wb-input"
              type="datetime-local"
              value={when}
              onChange={(e) => setWhen(e.target.value)}
            />
          </div>

          <p className="wb-out-hint" style={{ marginTop: "0.2rem" }}>
            Saved in this browser only — nothing is sent to a server.
          </p>
        </Pane>

        <Read
          label={title || "Deadline"}
          value={diff === null ? "—" : passed ? "Done" : `${days}d ${String(hours).padStart(2, "0")}h`}
          unit={passed ? "this one has passed" : "left on the clock"}
          hint={
            diff === null
              ? "Pick a date to start the countdown."
              : passed
                ? "Mark it, then set the next one. No guilt stored here."
                : `${days} days, ${hours} hours and ${mins} minutes. ${days >= 14 ? "That is enough time if you start this week." : "That is close. Start today."}`
          }
        >
          <div className="wb-mini">
            <Stat label="Days" value={days} />
            <Stat label="Hours" value={hours} />
            <Stat label="Minutes" value={mins} />
            <Stat label="Seconds" value={secs} />
          </div>
        </Read>
      </div>
    </Workbench>
  );
}
