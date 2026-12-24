"use client";

import { useMemo, useState } from "react";
import type { ToolDef } from "@/lib/tools";
import { Pane, Read, Stat, Workbench } from "./ui";

export function TargetTool({ tool }: { tool: ToolDef }) {
  const [current, setCurrent] = useState("72");
  const [weight, setWeight] = useState(30);
  const [target, setTarget] = useState("80");

  const { needed, verdict, mood } = useMemo(() => {
    const c = Number(current) || 0;
    const t = Number(target) || 0;
    const w = weight / 100;
    const n = w > 0 ? (t - c * (1 - w)) / w : 0;
    if (n > 100) return { needed: n, verdict: "Not reachable — the weight is too small.", mood: "risk" };
    if (n <= 0) return { needed: n, verdict: "Already banked. You only need to show up.", mood: "safe" };
    if (n >= 88) return { needed: n, verdict: "Tight. Plan the revision now, not the night before.", mood: "tight" };
    return { needed: n, verdict: "Comfortable if you keep the pace.", mood: "safe" };
  }, [current, weight, target]);

  return (
    <Workbench tool={tool}>
      <div className="wb-split">
        <Pane title="The paper">
          <div className="wb-row">
            <label className="wb-label" htmlFor="cur">
              Current score (%)
            </label>
            <input
              id="cur"
              className="wb-input"
              type="number"
              min={0}
              max={100}
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </div>

          <div className="wb-row">
            <label className="wb-label" htmlFor="w">
              Final is worth <b>{weight}%</b>
            </label>
            <input
              id="w"
              type="range"
              min={5}
              max={70}
              step={5}
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              style={{ accentColor: tool.accent, width: "100%" }}
            />
          </div>

          <div className="wb-row">
            <label className="wb-label" htmlFor="tgt">
              Target grade (%)
            </label>
            <input
              id="tgt"
              className="wb-input"
              type="number"
              min={0}
              max={100}
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
          </div>

          <div className="wb-mini" style={{ marginTop: "0.4rem" }}>
            <Stat label="Weight" value={`${weight}%`} />
            <Stat label="Already safe" value={`${(100 - weight).toFixed(0)}%`} />
          </div>
        </Pane>

        <Read
          label="You need on the final"
          value={needed > 100 ? `${needed.toFixed(1)}%` : `${Math.max(0, needed).toFixed(1)}%`}
          unit={
            needed > 100
              ? "above 100 — the paper cannot get you there"
              : needed <= 0
                ? "already banked"
                : mood === "safe"
                  ? "and the grade is yours"
                  : "of the full paper"
          }
          hint={verdict}
        >
          <div className="wb-mini">
            <div className="wb-stat" style={{ gridColumn: "1 / -1" }}>
              <span>Working</span>
              <b style={{ fontSize: "0.78rem", fontWeight: 500 }}>
                ({Number(target) || 0} − {Number(current) || 0} × {(1 - weight / 100).toFixed(2)}) ÷ {(
                  weight / 100
                ).toFixed(2)}
              </b>
            </div>
          </div>
        </Read>
      </div>
    </Workbench>
  );
}
