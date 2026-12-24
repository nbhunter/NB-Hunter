"use client";

import { useCallback, useEffect, useState } from "react";
import type { ToolDef } from "@/lib/tools";
import { Copy, Pane, Read, Stat, Workbench } from "./ui";

const SETS = {
  lower: "abcdefghijkmnopqrstuvwxyz",
  upper: "ABCDEFGHJKLMNPQRSTUVWXYZ",
  digits: "23456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/",
};

function pick(pool: string, length: number) {
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => pool[b % pool.length]).join("");
}

export function PasswordTool({ tool }: { tool: ToolDef }) {
  const [length, setLength] = useState(20);
  const [sets, setSets] = useState({ lower: true, upper: true, digits: true, symbols: true });
  const [value, setValue] = useState("");

  const generate = useCallback(() => {
    const pool = (Object.keys(sets) as (keyof typeof sets)[])
      .filter((k) => sets[k])
      .map((k) => SETS[k])
      .join("");
    if (!pool) return;
    setValue(pick(pool, length));
  }, [sets, length]);

  useEffect(() => {
    generate();
  }, [generate]);

  const poolSize = (Object.keys(sets) as (keyof typeof sets)[])
    .filter((k) => sets[k])
    .reduce((n, k) => n + SETS[k].length, 0);
  const bits = poolSize ? Math.round(length * Math.log2(poolSize)) : 0;
  const level = bits < 50 ? "weak" : bits < 80 ? "fair" : bits < 110 ? "strong" : "excellent";
  const filled = bits < 50 ? 1 : bits < 80 ? 2 : bits < 110 ? 3 : 4;

  return (
    <Workbench tool={tool}>
      <div className="wb-split">
        <Pane title="Recipe">
          <div className="wb-row">
            <label className="wb-label" htmlFor="len">
              Length <b>{length}</b>
            </label>
            <input
              id="len"
              type="range"
              min={8}
              max={64}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              style={{ accentColor: tool.accent, width: "100%" }}
            />
          </div>

          <div className="wb-row">
            <span className="wb-label">Include</span>
            <div className="wb-seg">
              {(Object.keys(SETS) as (keyof typeof sets)[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={sets[key]}
                  onClick={() => setSets((s) => ({ ...s, [key]: !s[key] }))}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>

          <p className="wb-out-hint" style={{ marginTop: "0.3rem" }}>
            Ambiguous characters (l, 1, O, 0) are left out so you can read it off a screen.
          </p>

          <div className="wb-actions">
            <button type="button" className="wb-btn" onClick={generate}>
              New password
            </button>
            <Copy text={value} />
          </div>
        </Pane>

        <Read
          label="Strength"
          value={level}
          unit={`about ${bits} bits of entropy`}
          hint="Length beats symbols. A 20-character phrase is stronger than a short scramble."
        >
          <div className="wb-meter" data-level={level} aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <i key={i} data-on={i < filled} />
            ))}
          </div>
          <div className="wb-mono-box" style={{ marginTop: "0.55rem" }}>
            {value || "…"}
          </div>
          <div className="wb-mini">
            <Stat label="Length" value={length} />
            <Stat label="Pool" value={poolSize} />
            <Stat label="Bits" value={bits} />
          </div>
        </Read>
      </div>
    </Workbench>
  );
}
