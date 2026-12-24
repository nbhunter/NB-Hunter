"use client";

import { useMemo, useState } from "react";
import type { ToolDef } from "@/lib/tools";
import { Copy, Pane, Read, Stat, Workbench } from "./ui";

const SAMPLE = "Paste an assignment, a caption or a paragraph here. The counts update as you type.";

function tidy(text: string) {
  return text
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function titleCase(text: string) {
  return text.replace(/\w[\w'’]*/g, (word, offset: number, all: string) => {
    const small = ["a", "an", "the", "of", "and", "or", "to", "in", "on", "at", "for"];
    const first = all.slice(0, offset).trim().length === 0;
    if (!first && small.includes(word.toLowerCase())) return word.toLowerCase();
    return word[0].toUpperCase() + word.slice(1).toLowerCase();
  });
}

export function TextTool({ tool }: { tool: ToolDef }) {
  const [text, setText] = useState(SAMPLE);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = Array.from(text).length;
    const noSpace = Array.from(text.replace(/\s/g, "")).length;
    const sentences = trimmed ? trimmed.split(/[.!?।]+/).filter((s) => s.trim()).length : 0;
    const minutes = words / 200;
    return { words, chars, noSpace, sentences, minutes, lines: text ? text.split("\n").length : 0 };
  }, [text]);

  const readTime = stats.minutes < 1 ? `${Math.max(1, Math.round(stats.minutes * 60))}s` : `${stats.minutes.toFixed(1)}m`;

  function apply(kind: "upper" | "lower" | "title" | "sentence" | "tidy") {
    setText((t) => {
      if (kind === "upper") return t.toUpperCase();
      if (kind === "lower") return t.toLowerCase();
      if (kind === "title") return titleCase(t);
      if (kind === "sentence") return t.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (m) => m.toUpperCase());
      return tidy(t);
    });
  }

  return (
    <Workbench tool={tool}>
      <div className="wb-split">
        <Pane title="Text">
          <label className="wb-label" htmlFor="tx" style={{ marginBottom: "0.3rem" }}>
            Paste or type
          </label>
          <textarea
            id="tx"
            className="wb-area"
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            placeholder="Start typing…"
          />
          <div className="wb-actions">
            <button type="button" className="wb-btn" onClick={() => apply("tidy")}>
              Tidy up
            </button>
            <button type="button" className="wb-btn wb-btn-quiet" onClick={() => apply("sentence")}>
              Sentence
            </button>
            <button type="button" className="wb-btn wb-btn-quiet" onClick={() => apply("title")}>
              Title
            </button>
            <button type="button" className="wb-btn wb-btn-quiet" onClick={() => apply("upper")}>
              UPPER
            </button>
            <button type="button" className="wb-btn wb-btn-quiet" onClick={() => apply("lower")}>
              lower
            </button>
            <Copy text={text} label="Copy text" />
          </div>
        </Pane>

        <Read label="Words" value={stats.words.toLocaleString()} unit={`${stats.chars.toLocaleString()} characters`} hint={`About ${readTime} to read aloud. Bangla and emoji count correctly.`}>
          <div className="wb-mini">
            <Stat label="No spaces" value={stats.noSpace.toLocaleString()} />
            <Stat label="Sentences" value={stats.sentences} />
            <Stat label="Lines" value={stats.lines} />
          </div>
        </Read>
      </div>
    </Workbench>
  );
}
