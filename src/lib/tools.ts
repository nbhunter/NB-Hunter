export type ToolCategory = "academic" | "security" | "developer" | "general";

export type ToolDef = {
  slug: string;
  title: string;
  short: string;
  category: ToolCategory;
  glyph: string;
  blurb: string;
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
  },
  {
    slug: "marks",
    title: "Marks & Grade Calculator",
    short: "Marks",
    category: "academic",
    glyph: "%",
    blurb: "Percentage, letter grade and the Bangladesh 5.00 GPA scale from raw marks.",
  },
  {
    slug: "timer",
    title: "Study Timer",
    short: "Timer",
    category: "academic",
    glyph: "◷",
    blurb: "Pomodoro and deep-work blocks that keep counting when you switch tabs.",
  },
  {
    slug: "password",
    title: "Password Generator",
    short: "Password",
    category: "security",
    glyph: "✳",
    blurb: "Cryptographically random passwords with a live entropy estimate.",
  },
  {
    slug: "hash",
    title: "Hash Generator",
    short: "Hash",
    category: "security",
    glyph: "#",
    blurb: "SHA-1, SHA-256, SHA-384 and SHA-512 straight from the browser's crypto engine.",
  },
  {
    slug: "jwt",
    title: "JWT Decoder",
    short: "JWT",
    category: "security",
    glyph: "⌘",
    blurb: "Read a token's header and payload, and see when it expires. Nothing is uploaded.",
  },
  {
    slug: "cipher",
    title: "Cipher Bench",
    short: "Cipher",
    category: "security",
    glyph: "⚿",
    blurb: "Caesar shift, ROT13 and Atbash — the classical ciphers, for learning.",
  },
  {
    slug: "subnet",
    title: "IPv4 Subnet Calculator",
    short: "Subnet",
    category: "security",
    glyph: "⊞",
    blurb: "Network, broadcast, mask, host range and usable hosts from a CIDR block.",
  },
  {
    slug: "encoding",
    title: "Encoder / Decoder",
    short: "Encode",
    category: "developer",
    glyph: "⇄",
    blurb: "Base64, percent-encoding, hex and HTML entities, both directions.",
  },
  {
    slug: "json",
    title: "JSON Formatter",
    short: "JSON",
    category: "developer",
    glyph: "{}",
    blurb: "Pretty-print, minify and validate with the exact error position.",
  },
  {
    slug: "units",
    title: "Unit Converter",
    short: "Units",
    category: "general",
    glyph: "↔",
    blurb: "Length, mass, temperature, data and time — one box, instant answer.",
  },
  {
    slug: "text",
    title: "Text Workshop",
    short: "Text",
    category: "general",
    glyph: "¶",
    blurb: "Case conversion, slugs, word and character counts, whitespace clean-up.",
  },
];

export function getTool(slug: string): ToolDef | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}

export function toolsByCategory(category: ToolCategory): ToolDef[] {
  return TOOLS.filter((tool) => tool.category === category);
}
