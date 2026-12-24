"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { CATEGORIES, TOOLS, type ToolCategory } from "@/lib/tools";

export function ToolGrid() {
  const [filter, setFilter] = useState<ToolCategory | "all">("all");
  const shown = filter === "all" ? TOOLS : TOOLS.filter((t) => t.category === filter);

  return (
    <>
      <div className="wb-filter" role="group" aria-label="Filter tools">
        <button type="button" className="wb-chip" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
          All {TOOLS.length}
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className="wb-chip"
            aria-pressed={filter === c.id}
            onClick={() => setFilter(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="wb-grid">
        {shown.map((tool) => (
          <Link
            key={tool.slug}
            href={`/tools/${tool.slug}`}
            className="wb-card"
            style={{ "--tone": tool.accent } as CSSProperties}
          >
            <div className="wb-card-top">
              <span className="wb-card-glyph" aria-hidden="true">
                {tool.glyph}
              </span>
              <span className="wb-card-code">{tool.code}</span>
            </div>
            <h3>{tool.title}</h3>
            <p>{tool.blurb}</p>
            <span className="wb-card-ask">{tool.answer}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
