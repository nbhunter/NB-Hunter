"use client";

import { useMemo, useState } from "react";
import { Note, Row } from "./ui";
import CopyButton from "@/components/copy-button";

const ALPHABET = "abcdefghijklmnopqrstuvwxyz";

function caesar(text: string, shift: number): string {
  return text.replace(/[a-z]/gi, (ch) => {
    const lower = ch.toLowerCase();
    const index = ALPHABET.indexOf(lower);
    if (index < 0) return ch;
    const shifted = ALPHABET[(index + ((shift % 26) + 26)) % 26];
    return ch === lower ? shifted : shifted.toUpperCase();
  });
}

function atbash(text: string): string {
  return text.replace(/[a-z]/gi, (ch) => {
    const lower = ch.toLowerCase();
    const index = ALPHABET.indexOf(lower);
    const out = ALPHABET[25 - index];
    return ch === lower ? out : out.toUpperCase();
  });
}

export default function Cipher() {
  const [text, setText] = useState("Meet me at the library after class.");
  const [mode, setMode] = useState<"caesar" | "rot13" | "atbash">("caesar");
  const [shift, setShift] = useState(3);

  const output = useMemo(() => {
    if (!text) return "";
    if (mode === "atbash") return atbash(text);
    if (mode === "rot13") return caesar(text, 13);
    return caesar(text, shift);
  }, [text, mode, shift]);

  return (
    <div className="tool-bench">
      <div className="tool-pane">
        <Row>
          <label className="tool-field">
            <span className="tool-label">Cipher</span>
            <select className="select allow-copy" value={mode} onChange={(e) => setMode(e.target.value as typeof mode)}>
              <option value="caesar">Caesar shift</option>
              <option value="rot13">ROT13</option>
              <option value="atbash">Atbash</option>
            </select>
          </label>
          <label className="tool-field">
            <span className="tool-label">Shift</span>
            <input
              className="input"
              type="number"
              min={0}
              max={25}
              value={shift}
              disabled={mode !== "caesar"}
              onChange={(e) => setShift(Number(e.target.value) || 0)}
            />
          </label>
        </Row>

        <label className="tool-field">
          <span className="tool-label">Input</span>
          <textarea
            className="textarea allow-copy"
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
      </div>

      <div className="tool-pane tool-pane-out">
        <div className="tool-out">
          <div className="tool-out-head">
            <span>Output</span>
            {output ? <CopyButton value={output} /> : null}
          </div>
          <div className="tool-out-value mono">{output || "—"}</div>
        </div>
        <Note>
          Caesar-এ এনক্রিপ্ট আর ডিক্রিপ্ট একই — {mode === "caesar" ? `${26 - (shift % 26)}` : "13"} শিফট দিলে
          ফেরত আসবে। এগুলো ইতিহাস ও শেখার জন্য, সত্যিকারের গোপনীয়তার জন্য নয় — বাস্তবে
          AES-256 বা ChaCha20 ব্যবহার হয়।
        </Note>
      </div>
    </div>
  );
}
