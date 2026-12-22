"use client";

import { useMemo, useState } from "react";
import { Note } from "./ui";
import CopyButton from "@/components/copy-button";

function b64url(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = padded.length % 4 ? "=".repeat(4 - (padded.length % 4)) : "";
  const binary = atob(padded + pad);
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export default function JwtDecode() {
  const [token, setToken] = useState("");

  const parsed = useMemo(() => {
    const clean = token.trim();
    if (!clean) return { state: "empty" as const };
    const parts = clean.split(".");
    if (parts.length < 2) return { state: "bad" as const };
    try {
      const header = JSON.parse(b64url(parts[0]));
      const payload = JSON.parse(b64url(parts[1]));
      const exp = typeof payload.exp === "number" ? new Date(payload.exp * 1000) : null;
      const iat = typeof payload.iat === "number" ? new Date(payload.iat * 1000) : null;
      const expired = exp ? exp.getTime() < Date.now() : null;
      return { state: "ok" as const, header, payload, exp, iat, expired, signature: parts[2] ?? "" };
    } catch {
      return { state: "bad" as const };
    }
  }, [token]);

  return (
    <div className="tool-bench">
      <div className="tool-pane">
        <label className="tool-field">
          <span className="tool-label">JWT</span>
          <textarea
            className="textarea allow-copy"
            rows={6}
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIn0.signature"
          />
        </label>
        <Note>
          ডিকোড হয় শুধু পড়ার জন্য — টোকেনের সত্যতা যাচাই হয় না (সেটার জন্য গোপন কী
          দরকার)। তাই কাউকে টোকেন পাঠাবেন না, আর এখানে বসানো টোকেন কোথাও আপলোড হয় না।
        </Note>
      </div>

      <div className="tool-pane tool-pane-out">
        {parsed.state === "empty" ? <Note>টোকেন পেস্ট করলে ডিকোড হয়ে যাবে।</Note> : null}
        {parsed.state === "bad" ? <p className="tool-error">টোকেনটা ঠিক ফরম্যাটে নেই — তিনটি অংশ থাকা দরকার, ডট দিয়ে আলাদা করা।</p> : null}
        {parsed.state === "ok" ? (
          <>
            <div className="tool-out">
              <div className="tool-out-head">
                <span>Header</span>
                <CopyButton value={JSON.stringify(parsed.header, null, 2)} />
              </div>
              <pre className="tool-pre allow-copy">{JSON.stringify(parsed.header, null, 2)}</pre>
            </div>
            <div className="tool-out">
              <div className="tool-out-head">
                <span>Payload</span>
                <CopyButton value={JSON.stringify(parsed.payload, null, 2)} />
              </div>
              <pre className="tool-pre allow-copy">{JSON.stringify(parsed.payload, null, 2)}</pre>
            </div>
            <div className="tool-out">
              <div className="tool-out-head">
                <span>Timing</span>
              </div>
              <div className="tool-out-value mono">
                {parsed.iat ? `issued ${parsed.iat.toLocaleString()}` : "no iat"}
                {" · "}
                {parsed.exp ? `expires ${parsed.exp.toLocaleString()}` : "no exp"}
                {parsed.expired === true ? " · EXPIRED" : parsed.expired === false ? " · valid" : ""}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
