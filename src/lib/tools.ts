export type ToolCategory = "academic" | "security" | "developer" | "general";

export type ToolDef = {
  slug: string;
  title: string;
  short: string;
  category: ToolCategory;
  glyph: string;
  blurb: string;
  /** phosphor accent for this tool's console page */
  accent: string;
  /** one-line "what it costs you" note shown under the title */
  cost: string;
  /** three honest label/value pairs, read like a device spec plate */
  spec: [string, string][];
};

export const CATEGORIES: { id: ToolCategory; label: string; glyph: string; note: string }[] = [
  { id: "academic", label: "Academic", glyph: "◆", note: "Results, credits and study rhythm." },
  { id: "security", label: "Security & Networking", glyph: "◈", note: "Inspect, encode, and check — locally in your browser." },
  { id: "developer", label: "Developer", glyph: "▤", note: "The small chores that eat an afternoon." },
  { id: "general", label: "Everyday", glyph: "◇", note: "Convert, count, clean up text." },
];

export const TOOLS: ToolDef[] = [
  {
    slug: "cgpa",
    title: "CGPA Calculator",
    short: "CGPA",
    category: "academic",
    glyph: "∑",
    blurb: "Weighted GPA from course credits and grade points, with the exact formula shown.",
    accent: "#7dffb0",
    cost: "runs in memory · nothing saved",
    spec: [["scale","4.00"],["weighting","credit-hours"],["storage","none"]],
  },
  {
    slug: "marks",
    title: "Marks & Grade Calculator",
    short: "Marks",
    category: "academic",
    glyph: "%",
    blurb: "Percentage, letter grade and the Bangladesh 5.00 GPA scale from raw marks.",
    accent: "#ffd166",
    cost: "instant · no marks stored",
    spec: [["scale","5.00 · BD"],["input","raw marks"],["storage","none"]],
  },
  {
    slug: "timer",
    title: "Study Timer",
    short: "Timer",
    category: "academic",
    glyph: "t+",
    blurb: "Pomodoro and deep-work blocks that keep counting when you switch tabs.",
    accent: "#ff8ad8",
    cost: "runs on your device clock",
    spec: [["blocks","25 · 50 · 90"],["clock","device"],["storage","local only"]],
  },
  {
    slug: "password",
    title: "Password Generator",
    short: "Password",
    category: "security",
    glyph: "key",
    blurb: "Cryptographically random passwords with a live entropy estimate.",
    accent: "#6ee7ff",
    cost: "generated locally, never sent",
    spec: [["source","crypto random"],["charset","letters + digits + symbols"],["storage","none"]],
  },
  {
    slug: "hash",
    title: "Hash Generator",
    short: "Hash",
    category: "security",
    glyph: "#",
    blurb: "SHA-1, SHA-256, SHA-384 and SHA-512 straight from the browser's crypto engine.",
    accent: "#b388ff",
    cost: "browser crypto, no upload",
    spec: [["algorithms","SHA-1 · 256 · 384 · 512"],["engine","WebCrypto"],["storage","none"]],
  },
  {
    slug: "jwt",
    title: "JWT Decoder",
    short: "JWT",
    category: "security",
    glyph: "jwt",
    blurb: "Read a token's header and payload, and see when it expires. Nothing is uploaded.",
    accent: "#ffb37a",
    cost: "decoded in the tab only",
    spec: [["parts","header · payload · signature"],["verifies","expiry only"],["storage","none"]],
  },
  {
    slug: "cipher",
    title: "Cipher Bench",
    short: "Cipher",
    category: "security",
    glyph: "xor",
    blurb: "Caesar shift, ROT13 and Atbash — the classical ciphers, for learning.",
    accent: "#f2f26b",
    cost: "offline, for learning",
    spec: [["ciphers","caesar · rot13 · atbash"],["key","shift 1-25"],["storage","none"]],
  },
  {
    slug: "subnet",
    title: "IPv4 Subnet Calculator",
    short: "Subnet",
    category: "security",
    glyph: "ip",
    blurb: "Network, broadcast, mask, host range and usable hosts from a CIDR block.",
    accent: "#7ad4ff",
    cost: "no scanning, pure arithmetic",
    spec: [["address","IPv4"],["bits","32"],["scanning","never"]],
  },
  {
    slug: "encoding",
    title: "Encoder / Decoder",
    short: "Encode",
    category: "developer",
    glyph: "b64",
    blurb: "Base64, percent-encoding, hex and HTML entities, both directions.",
    accent: "#9dffb0",
    cost: "encode/decode locally",
    spec: [["formats","base64 · hex · url · html"],["unicode","handled"],["storage","none"]],
  },
  {
    slug: "json",
    title: "JSON Formatter",
    short: "JSON",
    category: "developer",
    glyph: "{}",
    blurb: "Pretty-print, minify and validate with the exact error position.",
    accent: "#ff9f6e",
    cost: "parsed in your browser",
    spec: [["actions","format · minify"],["errors","line + column"],["storage","none"]],
  },
  {
    slug: "units",
    title: "Unit Converter",
    short: "Units",
    category: "general",
    glyph: "u",
    blurb: "Length, mass, temperature, data and time — one box, instant answer.",
    accent: "#8be9fd",
    cost: "instant, offline-friendly",
    spec: [["families","length · mass · time · storage"],["precision","trimmed"],["storage","none"]],
  },
  {
    slug: "text",
    title: "Text Workshop",
    short: "Text",
    category: "general",
    glyph: "¶",
    blurb: "Case conversion, slugs, word and character counts, whitespace clean-up.",
    accent: "#d6a8ff",
    cost: "counted locally",
    spec: [["counts","words · chars · lines"],["reading","200 wpm"],["storage","none"]],
  },
];

export function getTool(slug: string): ToolDef | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}

export function toolsByCategory(category: ToolCategory): ToolDef[] {
  return TOOLS.filter((tool) => tool.category === category);
}
