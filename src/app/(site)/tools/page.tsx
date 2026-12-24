import type { Metadata } from "next";
import { TOOLS } from "@/lib/tools";
import { ToolGrid } from "@/components/tools/tool-grid";

export const metadata: Metadata = {
  title: "Tools — the workbench",
  description:
    "Seven free student tools: GPA and CGPA, target scores, a focus timer, exam countdown, a text desk, a JSON studio and a password maker. All in your browser.",
};

export default function ToolsPage() {
  return (
    <main>
      <header className="wb-hero">
        <span className="kicker">The workbench</span>
        <h1>Small tools that finish the job.</h1>
        <p>
          {TOOLS.length} tools, one screen each. No account, no upload, no upsell — everything runs in
          your browser.
        </p>
      </header>

      <ToolGrid />
    </main>
  );
}
