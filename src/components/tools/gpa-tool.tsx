"use client";

import { useMemo, useState } from "react";
import type { ToolDef } from "@/lib/tools";
import { Pane, Read, Seg, Stat, Workbench } from "./ui";

const GRADES = [
  ["A+", 4],
  ["A", 3.75],
  ["A-", 3.5],
  ["B+", 3.25],
  ["B", 3],
  ["B-", 2.75],
  ["C+", 2.5],
  ["C", 2.25],
  ["D", 2],
  ["F", 0],
] as const;

type Row = { id: number; name: string; credits: number; grade: string };
type Mode = "semester" | "running";

let nextId = 4;

const START: Row[] = [
  { id: 1, name: "Course 1", credits: 3, grade: "A" },
  { id: 2, name: "Course 2", credits: 3, grade: "A-" },
  { id: 3, name: "Course 3", credits: 2, grade: "B+" },
];

function points(grade: string) {
  return GRADES.find(([g]) => g === grade)?.[1] ?? 0;
}

export function GpaTool({ tool }: { tool: ToolDef }) {
  const [rows, setRows] = useState<Row[]>(START);
  const [mode, setMode] = useState<Mode>("semester");
  const [prevGpa, setPrevGpa] = useState("3.50");
  const [prevCredits, setPrevCredits] = useState("60");

  const { credits, quality, gpa } = useMemo(() => {
    const c = rows.reduce((sum, r) => sum + (r.credits || 0), 0);
    const q = rows.reduce((sum, r) => sum + (r.credits || 0) * points(r.grade), 0);
    return { credits: c, quality: q, gpa: c > 0 ? q / c : 0 };
  }, [rows]);

  const prevC = Number(prevCredits) || 0;
  const prevG = Number(prevGpa) || 0;
  const running = credits + prevC > 0 ? (prevG * prevC + quality) / (credits + prevC) : gpa;
  const shown = mode === "semester" ? gpa : running;

  function patch(id: number, key: keyof Row, value: string | number) {
    setRows((list) => list.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  }

  function add() {
    setRows((list) => [...list, { id: nextId++, name: `Course ${list.length + 1}`, credits: 3, grade: "A" }]);
  }

  function remove(id: number) {
    setRows((list) => (list.length > 1 ? list.filter((r) => r.id !== id) : list));
  }

  return (
    <Workbench tool={tool}>
      <div className="wb-split">
        <Pane title="Your courses">
          <Seg
            label="Show"
            value={mode}
            onChange={setMode}
            options={[
              { v: "semester", label: "Semester GPA" },
              { v: "running", label: "Running CGPA" },
            ]}
          />

          <div className="wb-courses">
            <div className="wb-course wb-course-head">
              <span>Course</span>
              <span>Credit</span>
              <span>Grade</span>
              <span />
            </div>
            {rows.map((r, i) => (
              <div className="wb-course" key={r.id}>
                <input
                  className="wb-input"
                  aria-label={`Course ${i + 1} name`}
                  value={r.name}
                  onChange={(e) => patch(r.id, "name", e.target.value)}
                />
                <input
                  className="wb-input"
                  aria-label={`Course ${i + 1} credits`}
                  type="number"
                  min={0}
                  max={12}
                  step={0.5}
                  value={r.credits}
                  onChange={(e) => patch(r.id, "credits", Number(e.target.value))}
                />
                <select
                  className="wb-select"
                  aria-label={`Course ${i + 1} grade`}
                  value={r.grade}
                  onChange={(e) => patch(r.id, "grade", e.target.value)}
                >
                  {GRADES.map(([g]) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="wb-icon"
                  aria-label={`Remove course ${i + 1}`}
                  disabled={rows.length === 1}
                  onClick={() => remove(r.id)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <div className="wb-actions">
            <button type="button" className="wb-btn" onClick={add}>
              Add course
            </button>
          </div>

          {mode === "running" ? (
            <div className="wb-row" style={{ marginTop: "0.9rem" }}>
              <span className="wb-label">Already completed</span>
              <div className="wb-course" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)" }}>
                <label className="wb-label" style={{ fontWeight: 500 }}>
                  CGPA
                  <input
                    className="wb-input"
                    type="number"
                    min={0}
                    max={4}
                    step={0.01}
                    value={prevGpa}
                    onChange={(e) => setPrevGpa(e.target.value)}
                  />
                </label>
                <label className="wb-label" style={{ fontWeight: 500 }}>
                  Credits
                  <input
                    className="wb-input"
                    type="number"
                    min={0}
                    step={1}
                    value={prevCredits}
                    onChange={(e) => setPrevCredits(e.target.value)}
                  />
                </label>
              </div>
            </div>
          ) : null}
        </Pane>

        <Read
          label={mode === "semester" ? "Semester GPA" : "Running CGPA"}
          value={shown.toFixed(2)}
          unit="out of 4.00"
          hint={
            mode === "semester"
              ? "Credit-weighted on the Bangladesh 4.00 scale."
              : `Blends this semester with ${prevC} earlier credits.`
          }
        >
          <div className="wb-mini">
            <Stat label="Credits" value={credits} />
            <Stat label="Points" value={quality.toFixed(1)} />
            <Stat label="Semester" value={gpa.toFixed(2)} />
          </div>
        </Read>
      </div>
    </Workbench>
  );
}
