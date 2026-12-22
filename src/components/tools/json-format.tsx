"use client";

import { useState } from "react";
import { Note } from "./ui";
import CopyButton from "@/components/copy-button";

export default function JsonFormat() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  function format(spaces: number) {
    if (!input.trim()) {
      setOutput("");
      setStatus(null);
      return;
    }
    try {
      const parsed: unknown = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, spaces));
      const size = new Blob([JSON.stringify(parsed)]).size;
      setStatus({ ok: true, message: `Valid JSON · ${size.toLocaleString()} bytes when minified` });
    } catch (error) {
      setStatus({ ok: false, message: error instanceof Error ? error.message : "Invalid JSON" });
      setOutput("");
    }
  }

  return (
    <div className="tool-bench">
      <div className="tool-pane">
        <label className="tool-field">
          <span className="tool-label">JSON input</span>
          <textarea
            className="textarea mono allow-copy"
            rows={12}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='{"name":"NB Hunter","tools":12}'
            spellCheck={false}
          />
        </label>
        <div className="tool-actions">
          <button type="button" className="btn btn-primary allow-copy" onClick={() => format(2)}>
            Format 2 spaces
          </button>
          <button type="button" className="btn btn-ghost allow-copy" onClick={() => format(4)}>
            4 spaces
          </button>
          <button type="button" className="btn btn-ghost allow-copy" onClick={() => format(0)}>
            Minify
          </button>
        </div>
        <Note>
          ভুল থাকলে ব্রাউজার নিজেই লাইন/অক্ষরের অবস্থান বলে দেয়। বড় JSON-ও চলবে —
          সবকিছু আপনার ডিভাইসেই প্রসেস হয়, কোনো সার্ভারে যায় না।
        </Note>
      </div>

      <div className="tool-pane tool-pane-out">
        {status ? (
          <p className={status.ok ? "tool-ok" : "tool-error"}>{status.message}</p>
        ) : null}
        <div className="tool-out">
          <div className="tool-out-head">
            <span>Output</span>
            {output ? <CopyButton value={output} /> : null}
          </div>
          <pre className="tool-pre mono allow-copy">{output || "—"}</pre>
        </div>
      </div>
    </div>
  );
}
