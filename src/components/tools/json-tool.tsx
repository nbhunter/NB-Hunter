"use client";

import { useState } from "react";
import type { ToolDef } from "@/lib/tools";
import { Copy, Pane, Read, Stat, Workbench } from "./ui";

const SAMPLE = '{"student":"NB","courses":[{"name":"Physics","credits":3}],"passed":true}';

type Result = { status: "idle" | "ok" | "error"; message: string; output: string };

function locate(text: string, error: unknown) {
  const msg = error instanceof Error ? error.message : String(error);
  const at = /position (\d+)/.exec(msg);
  if (!at) return msg;
  const pos = Number(at[1]);
  const before = text.slice(0, pos).split("\n");
  const clean = msg
    .replace(/\s*in JSON at position \d+/, "")
    .replace(/\s*\(line \d+ column \d+\)/i, "");
  return `Line ${before.length}, column ${before[before.length - 1].length + 1} — ${clean}`;
}

export function JsonTool({ tool }: { tool: ToolDef }) {
  const [input, setInput] = useState(SAMPLE);
  const [result, setResult] = useState<Result>({ status: "idle", message: "", output: "" });

  function run(mode: "format" | "minify" | "validate") {
    if (!input.trim()) {
      setResult({ status: "idle", message: "Nothing to check yet.", output: "" });
      return;
    }
    try {
      const parsed = JSON.parse(input);
      const output = mode === "format" ? JSON.stringify(parsed, null, 2) : mode === "minify" ? JSON.stringify(parsed) : "";
      const keys = new Set<string>();
      const walk = (v: unknown) => {
        if (Array.isArray(v)) v.forEach(walk);
        else if (v && typeof v === "object") {
          Object.entries(v as Record<string, unknown>).forEach(([k, val]) => {
            keys.add(k);
            walk(val);
          });
        }
      };
      walk(parsed);
      setResult({
        status: "ok",
        message: `Valid JSON · ${keys.size} keys · ${new Blob([JSON.stringify(parsed)]).size} bytes`,
        output,
      });
    } catch (error) {
      setResult({ status: "error", message: locate(input, error), output: "" });
    }
  }

  return (
    <Workbench tool={tool}>
      <div className="wb-split">
        <Pane title="Paste JSON">
          <textarea
            className="wb-area"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            aria-label="JSON input"
          />
          <div className="wb-actions">
            <button type="button" className="wb-btn" onClick={() => run("format")}>
              Format
            </button>
            <button type="button" className="wb-btn wb-btn-quiet" onClick={() => run("minify")}>
              Minify
            </button>
            <button type="button" className="wb-btn wb-btn-quiet" onClick={() => run("validate")}>
              Validate
            </button>
            <button type="button" className="wb-btn wb-btn-quiet" onClick={() => { setInput(""); setResult({ status: "idle", message: "", output: "" }); }}>
              Clear
            </button>
          </div>
        </Pane>

        <Read
          label="Result"
          value={result.status === "ok" ? "Valid" : result.status === "error" ? "Broken" : "Ready"}
          unit={result.status === "ok" ? "parsed without errors" : result.status === "error" ? "fix the spot below" : "choose an action"}
          hint={result.message || "Format, minify or validate — the error line is reported, not guessed."}
        >
          {result.output ? (
            <>
              <pre className="wb-mono-box" style={{ maxHeight: "16rem", overflow: "auto", margin: 0 }}>
                {result.output}
              </pre>
              <div className="wb-actions">
                <Copy text={result.output} label="Copy output" />
              </div>
            </>
          ) : null}
        </Read>
      </div>
    </Workbench>
  );
}
