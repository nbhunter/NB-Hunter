"use client";

import type { ReactNode } from "react";
import CopyButton from "@/components/copy-button";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="tool-field">
      <span className="tool-label">{label}</span>
      {children}
      {hint ? <span className="tool-hint">{hint}</span> : null}
    </label>
  );
}

export function Out({
  label,
  value,
  mono = true,
  copy = true,
}: {
  label: string;
  value: string | number;
  mono?: boolean;
  copy?: boolean;
}) {
  const text = String(value ?? "");
  return (
    <div className="tool-out">
      <div className="tool-out-head">
        <span>{label}</span>
        {copy && text.length > 0 ? <CopyButton value={text} /> : null}
      </div>
      <div className={mono ? "tool-out-value mono" : "tool-out-value"}>{text || "—"}</div>
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="tool-note">{children}</p>;
}

export function Row({ children }: { children: ReactNode }) {
  return <div className="tool-row">{children}</div>;
}
