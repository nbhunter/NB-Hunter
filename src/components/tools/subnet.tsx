"use client";

import { useMemo, useState } from "react";
import { Note } from "./ui";

function ipToInt(ip: string): number | null {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) return null;
  return parts.reduce((acc, part) => (acc << 8) + part, 0) >>> 0;
}

function intToIp(value: number): string {
  return [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join(".");
}

export default function Subnet() {
  const [input, setInput] = useState("192.168.1.10/24");

  const result = useMemo(() => {
    const [ipPart, prefixPart] = input.trim().split("/");
    const ip = ipToInt(ipPart ?? "");
    const prefix = Number(prefixPart ?? "24");
    if (ip === null || Number.isNaN(prefix) || prefix < 0 || prefix > 32) return null;

    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const network = (ip & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const total = 2 ** (32 - prefix);
    const usable = prefix >= 31 ? total : total - 2;
    const first = prefix >= 31 ? network : network + 1;
    const last = prefix >= 31 ? broadcast : broadcast - 1;
    const isPrivate =
      (ip >>> 24) === 10 ||
      (ip >>> 24) === 127 ||
      ((ip >>> 16) & 0xffff) === 0xc0a8 ||
      ((ip >>> 20) & 0xfff) === 0xac1;

    return {
      prefix,
      mask: intToIp(mask),
      wildcard: intToIp(~mask >>> 0),
      network: intToIp(network),
      broadcast: intToIp(broadcast),
      first: intToIp(first),
      last: intToIp(last),
      total,
      usable: Math.max(0, usable),
      private: isPrivate,
      binaryMask: mask.toString(2).padStart(32, "0").match(/.{8}/g)?.join(".") ?? "",
    };
  }, [input]);

  return (
    <div className="tool-bench">
      <div className="tool-pane">
        <label className="tool-field">
          <span className="tool-label">IPv4 address or CIDR</span>
          <input
            className="input mono allow-copy"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="192.168.1.10/24"
          />
        </label>
        <Note>
          সাবনেট ক্যালকুলেটর নেটওয়ার্ক ডিজাইন, ফায়ারওয়াল রুল আর “এই IP কোন নেটওয়ার্কে”
          বুঝতে কাজে লাগে। এখানে সব হিসাব ব্রাউজারেই হয় — কোনো স্ক্যানিং বা নেটওয়ার্ক
          অ্যাক্সেস নেই।
        </Note>
      </div>

      <div className="tool-pane tool-pane-out">
        {!result ? (
          <p className="tool-error">সঠিক IPv4 বা CIDR দিন, যেমন 10.0.0.5/22</p>
        ) : (
          <div className="kv-table">
            {[
              ["Network", `${result.network}/${result.prefix}`],
              ["Subnet mask", result.mask],
              ["Wildcard", result.wildcard],
              ["Broadcast", result.broadcast],
              ["First host", result.first],
              ["Last host", result.last],
              ["Usable hosts", result.usable.toLocaleString()],
              ["Total addresses", result.total.toLocaleString()],
              ["Scope", result.private ? "private (RFC 1918) or loopback" : "public"],
              ["Mask (binary)", result.binaryMask],
            ].map(([k, v]) => (
              <div className="kv" key={k}>
                <span>{k}</span>
                <span className="mono allow-copy">{v}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
