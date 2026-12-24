import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTool, TOOLS, type ToolDef } from "@/lib/tools";
import { GpaTool } from "@/components/tools/gpa-tool";
import { TargetTool } from "@/components/tools/target-tool";
import { FocusTool } from "@/components/tools/focus-tool";
import { CountdownTool } from "@/components/tools/countdown-tool";
import { TextTool } from "@/components/tools/text-tool";
import { JsonTool } from "@/components/tools/json-tool";
import { PasswordTool } from "@/components/tools/password-tool";

const VIEWS: Record<string, (p: { tool: ToolDef }) => React.ReactNode> = {
  gpa: GpaTool,
  target: TargetTool,
  focus: FocusTool,
  countdown: CountdownTool,
  text: TextTool,
  json: JsonTool,
  password: PasswordTool,
};

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return { title: "Tool not found" };
  return { title: `${tool.title} — free tool`, description: tool.blurb };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  const View = VIEWS[slug];
  if (!tool || !View) notFound();
  return <View tool={tool} />;
}
