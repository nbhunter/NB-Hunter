/**
 * The workbench.
 *
 * Seven tools, each one a single screen with a control panel on the left and a
 * big readout on the right. Everything runs in the browser — nothing typed
 * here is uploaded, stored or sent anywhere.
 */

export type ToolCategory = "academic" | "study" | "writing" | "code";

export type ToolDef = {
  slug: string;
  title: string;
  short: string;
  blurb: string;
  /** one line under the title — what it answers, not what it is */
  answer: string;
  category: ToolCategory;
  accent: string;
  code: string;
  glyph: string;
};

export const CATEGORIES: { id: ToolCategory; label: string }[] = [
  { id: "academic", label: "Grades" },
  { id: "study", label: "Focus" },
  { id: "writing", label: "Writing" },
  { id: "code", label: "Code" },
];

export const TOOLS: ToolDef[] = [
  {
    slug: "gpa",
    title: "GPA & CGPA",
    short: "GPA",
    blurb: "Credit-weighted semester GPA and running CGPA, 4.00 scale.",
    answer: "“What is my CGPA now?”",
    category: "academic",
    accent: "#5b46f5",
    code: "ACD-01",
    glyph: "Σ",
  },
  {
    slug: "target",
    title: "Target score",
    short: "Target",
    blurb: "The mark you need on the final to land the grade you want.",
    answer: "“What do I need on the final?”",
    category: "academic",
    accent: "#0d9c74",
    code: "ACD-02",
    glyph: "◎",
  },
  {
    slug: "focus",
    title: "Study timer",
    short: "Focus",
    blurb: "25/5 focus cycles with a session count. No sign-up.",
    answer: "“How do I sit down and start?”",
    category: "study",
    accent: "#d9558f",
    code: "STU-01",
    glyph: "◷",
  },
  {
    slug: "countdown",
    title: "Exam countdown",
    short: "Countdown",
    blurb: "Days, hours and minutes to a paper or a deadline.",
    answer: "“How long have I actually got?”",
    category: "study",
    accent: "#c2761f",
    code: "STU-02",
    glyph: "◔",
  },
  {
    slug: "text",
    title: "Text desk",
    short: "Text",
    blurb: "Words, characters, reading time — Bangla and emoji counted.",
    answer: "“Is this within the limit?”",
    category: "writing",
    accent: "#2f6df6",
    code: "WRT-01",
    glyph: "¶",
  },
  {
    slug: "json",
    title: "JSON studio",
    short: "JSON",
    blurb: "Format, minify, validate — with the line it broke on.",
    answer: "“Why is this JSON broken?”",
    category: "code",
    accent: "#7b4bd8",
    code: "DEV-01",
    glyph: "{}",
  },
  {
    slug: "password",
    title: "Password maker",
    short: "Password",
    blurb: "Long random passwords with an honest strength readout.",
    answer: "“Is this password actually strong?”",
    category: "code",
    accent: "#0f8f8f",
    code: "DEV-02",
    glyph: "✳",
  },
];

export function getTool(slug: string) {
  return TOOLS.find((tool) => tool.slug === slug);
}
