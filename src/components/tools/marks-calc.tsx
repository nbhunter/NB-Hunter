"use client";

import { useMemo, useState } from "react";
import { Out, Note, Row } from "./ui";

const BANDS = [
  { min: 80, letter: "A+", point: 5.0, grade4: 4.0 },
  { min: 70, letter: "A", point: 4.0, grade4: 3.75 },
  { min: 60, letter: "A-", point: 3.5, grade4: 3.5 },
  { min: 50, letter: "B", point: 3.0, grade4: 3.0 },
  { min: 40, letter: "C", point: 2.0, grade4: 2.0 },
  { min: 33, letter: "D", point: 1.0, grade4: 1.0 },
  { min: 0, letter: "F", point: 0, grade4: 0 },
];

export default function MarksCalc() {
  const [obtained, setObtained] = useState("78");
  const [total, setTotal] = useState("100");

  const result = useMemo(() => {
    const got = Number(obtained);
    const all = Number(total);
    if (!all || all <= 0 || Number.isNaN(got)) return null;
    const pct = (got / all) * 100;
    const band = BANDS.find((b) => pct >= b.min) ?? BANDS[BANDS.length - 1];
    return { pct, band, valid: got >= 0 && got <= all };
  }, [obtained, total]);

  return (
    <div className="tool-bench">
      <div className="tool-pane">
        <Row>
          <label className="tool-field">
            <span className="tool-label">Marks obtained</span>
            <input className="input" type="number" value={obtained} onChange={(e) => setObtained(e.target.value)} />
          </label>
          <label className="tool-field">
            <span className="tool-label">Out of</span>
            <input className="input" type="number" value={total} onChange={(e) => setTotal(e.target.value)} />
          </label>
        </Row>
        <Note>
          গোল্ডেন রুল: শতকরা হিসাব — (প্রাপ্ত ÷ মোট) × ১০০। নিচের গ্রেড বোর্ড বাংলাদেশের
          সাধারণ স্কুল/কলেজ নম্বর-বন্টনের আনুমানিক রেঞ্জ।
        </Note>
      </div>

      <div className="tool-pane tool-pane-out">
        <Out label="Percentage" value={result ? `${result.pct.toFixed(2)}%` : "—"} />
        <Out label="Letter grade" value={result ? result.band.letter : "—"} />
        <Out label="GPA (5.00 scale)" value={result ? result.band.point.toFixed(2) : "—"} />
        <Out label="GPA (4.00 scale)" value={result ? result.band.grade4.toFixed(2) : "—"} />
        {result && !result.valid ? <Note>মার্কস মোটের চেয়ে বেশি — একবার মিলিয়ে দেখুন।</Note> : null}
      </div>
    </div>
  );
}
