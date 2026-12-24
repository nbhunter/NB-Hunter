"use client";

import { useEffect, useRef, useState } from "react";
import type { ToolDef } from "@/lib/tools";
import { Pane, Read, Seg, Stat, Workbench } from "./ui";

type PlanId = "short" | "long" | "deep";
const PLANS: Record<PlanId, { focus: number; break: number; label: string }> = {
  short: { focus: 25, break: 5, label: "25 / 5" },
  long: { focus: 50, break: 10, label: "50 / 10" },
  deep: { focus: 90, break: 20, label: "90 / 20" },
};

function mmss(total: number) {
  const s = Math.max(0, Math.round(total));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function FocusTool({ tool }: { tool: ToolDef }) {
  const [planId, setPlanId] = useState<PlanId>("short");
  const plan = PLANS[planId];
  const [clock, setClock] = useState({ phase: "focus" as "focus" | "break", left: 25 * 60, sessions: 0 });
  const [running, setRunning] = useState(false);
  const endAt = useRef(0);

  useEffect(() => {
    setRunning(false);
    setClock((c) => ({ ...c, phase: "focus", left: plan.focus * 60 }));
  }, [plan.focus]);

  useEffect(() => {
    if (!running) return;
    endAt.current = Date.now() + clock.left * 1000;
    const id = window.setInterval(() => {
      const rem = (endAt.current - Date.now()) / 1000;
      if (rem > 0.2) {
        setClock((c) => ({ ...c, left: rem }));
        return;
      }
      setClock((c) => {
        const nextPhase = c.phase === "focus" ? "break" : "focus";
        const nextLeft = (nextPhase === "focus" ? plan.focus : plan.break) * 60;
        endAt.current = Date.now() + nextLeft * 1000;
        return { phase: nextPhase, left: nextLeft, sessions: c.sessions + (c.phase === "focus" ? 1 : 0) };
      });
    }, 250);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, plan.focus, plan.break]);

  function toggle() {
    if (running) {
      setRunning(false);
      return;
    }
    if (clock.left <= 0.5) setClock((c) => ({ ...c, left: plan.focus * 60 }));
    setRunning(true);
  }

  function reset() {
    setRunning(false);
    setClock((c) => ({ ...c, phase: "focus", left: plan.focus * 60 }));
  }

  const progress = 1 - clock.left / ((clock.phase === "focus" ? plan.focus : plan.break) * 60);

  return (
    <Workbench tool={tool}>
      <div className="wb-split">
        <Pane title="Session">
          <Seg
            label="Cycle"
            value={planId}
            onChange={setPlanId}
            options={(Object.keys(PLANS) as PlanId[]).map((id) => ({ v: id, label: PLANS[id].label }))}
          />

          <div className="wb-clock">
            <span className="wb-clock-phase">{clock.phase === "focus" ? "Focus" : "Break"}</span>
            <strong className="wb-clock-digits" data-phase={clock.phase}>
              {mmss(clock.left)}
            </strong>
            <div className="wb-dots" aria-label={`${clock.sessions} sessions done`}>
              {Array.from({ length: Math.max(4, clock.sessions) }).slice(0, 8).map((_, i) => (
                <span key={i} className="wb-dot" data-on={i < clock.sessions} />
              ))}
            </div>
          </div>

          <div className="wb-actions" style={{ justifyContent: "center" }}>
            <button type="button" className="wb-btn" onClick={toggle}>
              {running ? "Pause" : clock.left < plan.focus * 60 ? "Resume" : "Start"}
            </button>
            <button type="button" className="wb-btn wb-btn-quiet" onClick={reset}>
              Reset
            </button>
          </div>
        </Pane>

        <Read
          label={running ? "In progress" : clock.phase === "focus" ? "Ready when you are" : "Break"}
          value={mmss(clock.left)}
          unit={`${plan.focus} min focus · ${plan.break} min break`}
          hint={
            running
              ? `${Math.round(progress * 100)}% of this block done. Put the phone face down.`
              : "One block at a time. No sign-up, no sound, no streak to keep."
          }
        >
          <div className="wb-mini">
            <Stat label="Sessions" value={clock.sessions} />
            <Stat label="Focused" value={`${clock.sessions * plan.focus}m`} />
            <Stat label="Cycle" value={plan.label} />
          </div>
        </Read>
      </div>
    </Workbench>
  );
}
