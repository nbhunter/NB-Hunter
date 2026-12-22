"use client";

import { useEffect, useState } from "react";
import { Note } from "./ui";
import CopyButton from "@/components/copy-button";

const ALGOS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;
type Algo = (typeof ALGOS)[number];

export default function HashGen() {
  const [text, setText] = useState("");
  const [hashes, setHashes] = useState<Partial<Record<Algo, string>>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!text) {
        setHashes({});
        setError("");
        return;
      }
      try {
        const bytes = new TextEncoder().encode(text);
        const entries = await Promise.all(
          ALGOS.map(async (algo) => {
            const digest = await crypto.subtle.digest(algo, bytes);
            const hex = Array.from(new Uint8Array(digest))
              .map((b) => b.toString(16).padStart(2, "0"))
              .join("");
            return [algo, hex] as const;
          })
        );
        if (!cancelled) {
          setHashes(Object.fromEntries(entries));
          setError("");
        }
      } catch {
        if (!cancelled) setError("এই ব্রাউজারে Web Crypto কাজ করছে না (https লাগে)।");
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [text]);

  return (
    <div className="tool-bench">
      <div className="tool-pane">
        <label className="tool-field">
          <span className="tool-label">Text to hash</span>
          <textarea
            className="textarea allow-copy"
            rows={7}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste — the hash updates as you type."
          />
        </label>
        <Note>
          হ্যাশ একমুখী: এখান থেকে মূল লেখা ফেরানো যায় না। পাসওয়ার্ডের বদলে হ্যাশ
          সংরক্ষণ করা হয় বলেই লিক হলেও পাসওয়ার্ড সরাসরি বেরোয় না। (সাইটের অ্যাডমিন
          পাসওয়ার্ড scrypt দিয়ে হ্যাশ করা।)
        </Note>
      </div>

      <div className="tool-pane tool-pane-out">
        {error ? <p className="tool-error">{error}</p> : null}
        {ALGOS.map((algo) => (
          <div className="tool-out" key={algo}>
            <div className="tool-out-head">
              <span>{algo}</span>
              {hashes[algo] ? <CopyButton value={hashes[algo] as string} /> : null}
            </div>
            <div className="tool-out-value mono hash-value">{hashes[algo] || "—"}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
