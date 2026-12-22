"use client";

import { useMemo, useState } from "react";
import { Note } from "./ui";
import CopyButton from "@/components/copy-button";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
}

export default function TextTools() {
  const [text, setText] = useState("");

  const stats = useMemo(() => {
    const chars = text.length;
    const noSpaces = text.replace(/\s/g, "").length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lines = text ? text.split(/\r?\n/).length : 0;
    const sentences = text.trim() ? (text.match(/[.!?।]+/g) ?? []).length : 0;
    const minutes = Math.max(1, Math.round(words / 200));
    return { chars, noSpaces, words, lines, sentences, minutes };
  }, [text]);

  const apply = (fn: (value: string) => string) => setText((value) => fn(value));

  return (
    <div className="tool-bench">
      <div className="tool-pane">
        <label className="tool-field">
          <span className="tool-label">Text</span>
          <textarea
            className="textarea allow-copy"
            rows={11}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste a paragraph, a caption, an assignment…"
          />
        </label>

        <div className="tool-actions">
          <button type="button" className="btn btn-sm allow-copy" onClick={() => apply((v) => v.toUpperCase())}>
            UPPER
          </button>
          <button type="button" className="btn btn-sm allow-copy" onClick={() => apply((v) => v.toLowerCase())}>
            lower
          </button>
          <button
            type="button"
            className="btn btn-sm allow-copy"
            onClick={() =>
              apply((v) =>
                v.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
              )
            }
          >
            Title Case
          </button>
          <button
            type="button"
            className="btn btn-sm allow-copy"
            onClick={() =>
              apply((v) =>
                v
                  .toLowerCase()
                  .replace(/(^\s*\w|[.!?।]\s*\w)/g, (c) => c.toUpperCase())
              )
            }
          >
            Sentence case
          </button>
          <button type="button" className="btn btn-sm allow-copy" onClick={() => apply(slugify)}>
            slug-ify
          </button>
          <button
            type="button"
            className="btn btn-sm allow-copy"
            onClick={() => apply((v) => v.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim())}
          >
            Clean spaces
          </button>
          <CopyButton value={text} label="Copy all" className="btn btn-sm btn-ghost allow-copy" />
        </div>
      </div>

      <div className="tool-pane tool-pane-out">
        <div className="kv-table">
          {[
            ["Words", stats.words.toLocaleString()],
            ["Characters", stats.chars.toLocaleString()],
            ["Characters (no spaces)", stats.noSpaces.toLocaleString()],
            ["Sentences", stats.sentences.toLocaleString()],
            ["Lines", stats.lines.toLocaleString()],
            ["Reading time", `${stats.minutes} min`],
          ].map(([k, v]) => (
            <div className="kv" key={k}>
              <span>{k}</span>
              <span className="mono">{v}</span>
            </div>
          ))}
        </div>
        <Note>
          এসাইনমেন্টের শব্দসংখ্যা, ফেসবুক/ইউটিউবের ক্যাপশন লিমিট, ব্লগের পড়ার সময় —
          সবই এক জায়গায়। Reading time ধরা হয়েছে মিনিটে ২০০ শব্দ হিসেবে।
        </Note>
      </div>
    </div>
  );
}
