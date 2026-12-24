"use client";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import type { ToolDef } from "@/lib/tools";

export function Workbench({ tool, children }: { tool: ToolDef; children: ReactNode }) {
  return (
    <div className="wb" style={{ "--tone": tool.accent } as CSSProperties}>
      <header className="wb-head">
        <div className="wb-crumbs">
          <Link href="/tools">Workbench</Link>
          <span>/</span>
          <span>{tool.code}</span>
        </div>
        <h1>{tool.title}</h1>
        <p>{tool.blurb}</p>
      </header>

      {children}

      <div className="wb-foot">
        <span>Runs in your browser. Nothing you type is uploaded or saved.</span>
        <Link href="/tools">All tools</Link>
      </div>
    </div>
  );
}

export function Seg<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { v: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="wb-row">
      <span className="wb-label">{label}</span>
      <div className="wb-seg" role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.v}
            type="button"
            aria-pressed={value === o.v}
            onClick={() => onChange(o.v)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Read({
  label,
  value,
  unit,
  hint,
  children,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <aside className="wb-pane wb-out" aria-live="polite">
      <span className="wb-out-label">{label}</span>
      <strong className="wb-out-value">{value}</strong>
      {unit ? <span className="wb-out-unit">{unit}</span> : null}
      {hint ? <p className="wb-out-hint">{hint}</p> : null}
      {children}
    </aside>
  );
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="wb-stat">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

export function Copy({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      window.setTimeout(() => setDone(false), 1400);
    } catch {
      setDone(false);
    }
  }

  return (
    <button type="button" className="wb-btn wb-btn-quiet" onClick={copy}>
      {done ? "Copied" : label}
    </button>
  );
}

export function Pane({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="wb-pane">
      <h2 className="wb-pane-title">{title}</h2>
      {children}
    </section>
  );
}
