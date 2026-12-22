"use client";

import { useState } from "react";
import { Note } from "./ui";
import CopyButton from "@/components/copy-button";

type Mode = "base64" | "url" | "hex" | "html";

function toHex(text: string): string {
  return Array.from(new TextEncoder().encode(text))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join(" ");
}

function toBase64(text: string): string {
  // Chunked on purpose: String.fromCharCode(...bytes) overflows the stack on large input.
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/(.{76})/g, "$1\n");
}

function fromBase64(text: string): string {
  const binary = atob(text.replace(/\s/g, ""));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function fromHex(text: string): string {
  const clean = text.replace(/[^0-9a-f]/gi, "");
  const bytes = new Uint8Array(Math.floor(clean.length / 2));
  for (let i = 0; i < bytes.length; i += 1) bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  return new TextDecoder().decode(bytes);
}

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export default function Encoding() {
  const [mode, setMode] = useState<Mode>("base64");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  function run(direction: "encode" | "decode") {
    setError("");
    try {
      if (mode === "base64") {
        setOutput(direction === "encode" ? toBase64(input) : fromBase64(input));
      } else if (mode === "url") {
        setOutput(
          direction === "encode" ? encodeURIComponent(input) : decodeURIComponent(input.replace(/\+/g, " "))
        );
      } else if (mode === "hex") {
        setOutput(direction === "encode" ? toHex(input) : fromHex(input));
      } else {
        setOutput(
          direction === "encode"
            ? input.replace(/[&<>"']/g, (ch) => ENTITIES[ch])
            : input
                .replace(/&lt;/g, "<")
                .replace(/&gt;/g, ">")
                .replace(/&quot;/g, '"')
                .replace(/&#39;/g, "'")
                .replace(/&amp;/g, "&")
        );
      }
    } catch {
      setError("ডিকোড করা গেল না — ইনপুটটা এই ফরম্যাটের নয়।");
      setOutput("");
    }
  }

  return (
    <div className="tool-bench">
      <div className="tool-pane">
        <div className="tool-actions">
          {(
            [
              ["base64", "Base64"],
              ["url", "URL / percent"],
              ["hex", "Hex"],
              ["html", "HTML entities"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`btn btn-sm ${mode === value ? "btn-primary" : "btn-ghost"} allow-copy`}
              onClick={() => {
                setMode(value);
                setOutput("");
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="tool-field">
          <span className="tool-label">Input</span>
          <textarea
            className="textarea allow-copy mono"
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste text or an encoded string…"
          />
        </label>

        <div className="tool-actions">
          <button type="button" className="btn btn-primary allow-copy" onClick={() => run("encode")}>
            Encode ↓
          </button>
          <button type="button" className="btn btn-ghost allow-copy" onClick={() => run("decode")}>
            Decode ↑
          </button>
        </div>
      </div>

      <div className="tool-pane tool-pane-out">
        <div className="tool-out">
          <div className="tool-out-head">
            <span>Output</span>
            {output ? <CopyButton value={output} /> : null}
          </div>
          <pre className="tool-pre mono allow-copy">{output || "—"}</pre>
        </div>
        {error ? <p className="tool-error">{error}</p> : null}
        <Note>
          Base64 এনক্রিপশন নয় — শুধু লেখার রূপ বদল, যে কেউ ডিকোড করতে পারে। URL-এ
          বিশেষ অক্ষর পাঠাতে percent-encoding লাগে, আর HTML-এ <code>&lt;</code> দেখাতে
          entity লাগে।
        </Note>
      </div>
    </div>
  );
}
