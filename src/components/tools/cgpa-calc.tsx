"use client";

import { useMemo, useState } from "react";
import { Out, Note } from "./ui";

const GRADES = [
  { label: "A+ (80–100)", point: 4.0 },
  { label: "A (75–79)", point: 3.75 },
  { label: "A- (70–74)", point: 3.5 },
  { label: "B+ (65–69)", point: 3.25 },
  { label: "B (60–64)", point: 3.0 },
  { label: "B- (55–59)", point: 2.75 },
  { label: "C+ (50–54)", point: 2.5 },
  { label: "C (45–49)", point: 2.25 },
  { label: "D (40–44)", point: 2.0 },
  { label: "F (below 40)", point: 0 },
];

type Course = { id: number; name: string; credits: string; grade: number };

export default function CgpaCalc() {
  const [courses, setCourses] = useState<Course[]>([
    { id: 1, name: "Data Structures", credits: "3", grade: 3.75 },
    { id: 2, name: "Database Systems", credits: "3", grade: 3.5 },
    { id: 3, name: "Mathematics", credits: "4", grade: 3.25 },
  ]);
  const [previous, setPrevious] = useState("");
  const [previousCredits, setPreviousCredits] = useState("");

  const update = (id: number, patch: Partial<Course>) =>
    setCourses((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  const result = useMemo(() => {
    const valid = courses
      .map((c) => ({ credits: Number(c.credits) || 0, point: c.grade }))
      .filter((c) => c.credits > 0);
    const credits = valid.reduce((sum, c) => sum + c.credits, 0);
    const points = valid.reduce((sum, c) => sum + c.credits * c.point, 0);
    const gpa = credits ? points / credits : 0;

    const prevC = Number(previousCredits) || 0;
    const prevG = Number(previous) || 0;
    const combinedCredits = credits + prevC;
    const combinedGpa = combinedCredits ? (points + prevC * prevG) / combinedCredits : 0;

    return { credits, points, gpa, combinedCredits, combinedGpa, count: valid.length };
  }, [courses, previous, previousCredits]);

  return (
    <div className="tool-bench">
      <div className="tool-pane">
        <div className="tool-list">
          <div className="tool-list-head">
            <span>Course</span>
            <span>Credits</span>
            <span>Grade</span>
            <span />
          </div>
          {courses.map((course) => (
            <div className="tool-list-row" key={course.id}>
              <input
                className="input"
                value={course.name}
                onChange={(e) => update(course.id, { name: e.target.value })}
                placeholder="Course name"
              />
              <input
                className="input"
                type="number"
                min={0}
                max={12}
                value={course.credits}
                onChange={(e) => update(course.id, { credits: e.target.value })}
              />
              <select
                className="select"
                value={course.grade}
                onChange={(e) => update(course.id, { grade: Number(e.target.value) })}
              >
                {GRADES.map((g) => (
                  <option key={g.label} value={g.point}>
                    {g.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-ghost btn-sm allow-copy"
                aria-label="Remove course"
                onClick={() => setCourses((list) => list.filter((c) => c.id !== course.id))}
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <div className="tool-actions">
          <button
            type="button"
            className="btn btn-sm allow-copy"
            onClick={() =>
              setCourses((list) => [
                ...list,
                { id: Date.now(), name: "", credits: "3", grade: 4 },
              ])
            }
          >
            ＋ Add course
          </button>
        </div>

        <div className="tool-grid-2">
          <label className="tool-field">
            <span className="tool-label">Previous CGPA (optional)</span>
            <input
              className="input"
              type="number"
              step="0.01"
              value={previous}
              onChange={(e) => setPrevious(e.target.value)}
              placeholder="3.45"
            />
          </label>
          <label className="tool-field">
            <span className="tool-label">Credits already earned</span>
            <input
              className="input"
              type="number"
              value={previousCredits}
              onChange={(e) => setPreviousCredits(e.target.value)}
              placeholder="90"
            />
          </label>
        </div>
      </div>

      <div className="tool-pane tool-pane-out">
        <Out label="Semester GPA" value={result.gpa.toFixed(2)} />
        <Out label="Total credits" value={result.credits} />
        <Out label="Grade points earned" value={result.points.toFixed(2)} />
        {Number(previousCredits) > 0 && Number(previous) > 0 ? (
          <Out label="Cumulative CGPA" value={result.combinedGpa.toFixed(2)} />
        ) : null}
        <Note>
          CGPA = Σ(credit × grade point) ÷ Σ(credit). {result.count} course
          {result.count === 1 ? "" : "s"} counted. Grades follow the Bangladesh 4.00 scale.
        </Note>
      </div>
    </div>
  );
}
