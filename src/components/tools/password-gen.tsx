"use client";

import { useEffect, useMemo, useState } from "react";
import { Out, Note, Row } from "./ui";

const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/",
};

const AMBIGUOUS = "Il1O0o";

export default function PasswordGen() {
  const [length, setLength] = useState(20);
  const [use, setUse] = useState({ lower: true, upper: true, digits: true, symbols: true });
  const [avoidAmbiguous, setAvoidAmbiguous] = useState(true);
  const [password, setPassword] = useState("");

  const pool = useMemo(() => {
    const raw = Object.entries(use)
      .filter(([, on]) => on)
      .map(([key]) => SETS[key as keyof typeof SETS])
      .join("");
    const filtered = avoidAmbiguous
      ? raw
          .split("")
          .filter((ch) => !AMBIGUOUS.includes(ch))
          .join("")
      : raw;
    return filtered;
  }, [use, avoidAmbiguous]);

  const entropy = useMemo(() => {
    if (!pool.length) return 0;
    return Math.round(length * Math.log2(pool.length));
  }, [length, pool]);

  function generate() {
    if (!pool.length) return;
    const bytes = new Uint32Array(length);
    crypto.getRandomValues(bytes);
    let out = "";
    for (let i = 0; i < length; i += 1) {
      out += pool[bytes[i] % pool.length];
    }
    setPassword(out);
  }

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [length, pool]);

  const strength = entropy >= 110 ? "Excellent" : entropy >= 80 ? "Strong" : entropy >= 60 ? "Fair" : "Weak";
  const bars = entropy >= 110 ? 4 : entropy >= 80 ? 3 : entropy >= 60 ? 2 : 1;

  return (
    <div className="tool-bench">
      <div className="tool-pane">
        <label className="tool-field">
          <span className="tool-label">Length — {length} characters</span>
          <input
            type="range"
            min={8}
            max={64}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="allow-copy"
          />
        </label>

        <Row>
          {(
            [
              ["lower", "a-z"],
              ["upper", "A-Z"],
              ["digits", "0-9"],
              ["symbols", "!@#"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="checkbox-row allow-copy">
              <input
                type="checkbox"
                checked={use[key]}
                onChange={(e) => setUse((u) => ({ ...u, [key]: e.target.checked }))}
              />
              {label}
            </label>
          ))}
        </Row>

        <label className="checkbox-row allow-copy">
          <input
            type="checkbox"
            checked={avoidAmbiguous}
            onChange={(e) => setAvoidAmbiguous(e.target.checked)}
          />
          Avoid look-alikes (I l 1 O 0 o)
        </label>

        <button type="button" className="btn btn-primary allow-copy" onClick={generate}>
          ↻ Generate another
        </button>
      </div>

      <div className="tool-pane tool-pane-out">
        <div className="tool-out">
          <div className="tool-out-head">
            <span>Password</span>
            <button type="button" className="btn btn-ghost btn-sm allow-copy" onClick={generate}>
              ↻ New
            </button>
          </div>
          <div className="tool-out-value mono password-value allow-copy">{password || "—"}</div>
          <div className="strength" data-level={bars}>
            {[1, 2, 3, 4].map((n) => (
              <span key={n} data-on={n <= bars} />
            ))}
            <em>{strength}</em>
          </div>
        </div>
        <Out label="Entropy" value={`${entropy} bits`} />
        <Note>
          পাসওয়ার্ড তৈরি হয় আপনার ব্রাউজারেই (<code>crypto.getRandomValues</code>) — কোনো
          সার্ভারে যায় না, কোথাও সেভ হয় না। ৮০+ বিট মানে সাধারণ ব্রুট-ফোর্সে ভাঙা বাস্তবে অসম্ভব।
          প্রতিটি সাইটে আলাদা পাসওয়ার্ড রাখুন, আর পাসওয়ার্ড ম্যানেজারে রাখুন।
        </Note>
      </div>
    </div>
  );
}
