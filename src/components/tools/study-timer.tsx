"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Note } from "./ui";

const PRESETS = [
  { label: "Focus 25", focus: 25 * 60, rest: 5 * 60 },
  { label: "Deep 50", focus: 50 * 60, rest: 10 * 60 },
  { label: "Sprint 15", focus: 15 * 60, rest: 3 * 60 },
];

export default function StudyTimer() {
  const [preset, setPreset] = useState(PRESETS[0]);
  const [phase, setPhase] = useState<"focus" | "rest">("focus");
  const [left, setLeft] = useState(PRESETS[0].focus);
  const [running, setRunning] = useState(false);
  const [rounds, setRounds] = useState(0);
  const deadline = useRef<number | null>(null);

  const total = phase === "focus" ? preset.focus : preset.rest;

  const reset = useCallback(
    (nextPhase: "focus" | "rest" = "focus", p = preset) => {
      setRunning(false);
      deadline.current = null;
      setPhase(nextPhase);
      setLeft(nextPhase === "focus" ? p.focus : p.rest);
    },
    [preset]
  );

  useEffect(() => {
    if (!running) return;
    deadline.current = Date.now() + left * 1000;

    const id = window.setInterval(() => {
      const remaining = Math.max(0, Math.round(((deadline.current ?? 0) - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) {
        window.clearInterval(id);
        setRunning(false);
        try {
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.value = 660;
          gain.gain.value = 0.15;
          osc.connect(gain).connect(ctx.destination);
          osc.start();
          window.setTimeout(() => {
            osc.stop();
            void ctx.close();
          }, 600);
        } catch {
          /* audio is a nicety, never a requirement */
        }
        if (phase === "focus") setRounds((r) => r + 1);
      }
    }, 250);

    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, phase]);

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const progress = total ? 1 - left / total : 0;

  return (
    <div className="tool-bench">
      <div className="tool-pane">
        <div className="timer-face">
          <div className="timer-phase">{phase === "focus" ? "Focus" : "Break"}</div>
          <div className="timer-clock mono" aria-live="polite">
            {mm}:{ss}
          </div>
          <div className="timer-bar" aria-hidden="true">
            <span style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }} />
          </div>
        </div>

        <div className="tool-actions">
          <button type="button" className="btn btn-primary allow-copy" onClick={() => setRunning((r) => !r)}>
            {running ? "Pause" : left === total ? "Start" : "Resume"}
          </button>
          <button type="button" className="btn btn-ghost allow-copy" onClick={() => reset("focus")}>
            Reset
          </button>
          <button
            type="button"
            className="btn btn-ghost allow-copy"
            onClick={() => reset(phase === "focus" ? "rest" : "focus")}
          >
            {phase === "focus" ? "Skip to break" : "Back to focus"}
          </button>
        </div>

        <div className="tool-actions">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className={`btn btn-sm ${p.label === preset.label ? "btn-primary" : "btn-ghost"} allow-copy`}
              onClick={() => {
                setPreset(p);
                reset("focus", p);
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="tool-pane tool-pane-out">
        <div className="tool-out">
          <div className="tool-out-head">
            <span>Completed focus blocks</span>
          </div>
          <div className="tool-out-value mono">{rounds}</div>
        </div>
        <Note>
          টাইমার সত্যিকারের ঘড়ি ধরে চলে (Date.now), তাই ট্যাব বদলালেও সময় নষ্ট হয় না —
          ফোন লক করলেও ফিরে এসে ঠিক জায়গায় পাবেন। ফোকাস শেষে ছোট একটা বিপ বাজবে।
        </Note>
      </div>
    </div>
  );
}
