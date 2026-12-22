"use client";

import { useMemo, useState } from "react";
import { Out, Note, Row } from "./ui";

type UnitSet = { id: string; label: string; units: { id: string; label: string; factor: number }[] };

const SETS: UnitSet[] = [
  {
    id: "length",
    label: "Length",
    units: [
      { id: "mm", label: "Millimetre", factor: 0.001 },
      { id: "cm", label: "Centimetre", factor: 0.01 },
      { id: "m", label: "Metre", factor: 1 },
      { id: "km", label: "Kilometre", factor: 1000 },
      { id: "in", label: "Inch", factor: 0.0254 },
      { id: "ft", label: "Foot", factor: 0.3048 },
      { id: "mi", label: "Mile", factor: 1609.344 },
      { id: "nmi", label: "Nautical mile", factor: 1852 },
    ],
  },
  {
    id: "mass",
    label: "Mass",
    units: [
      { id: "mg", label: "Milligram", factor: 0.000001 },
      { id: "g", label: "Gram", factor: 0.001 },
      { id: "kg", label: "Kilogram", factor: 1 },
      { id: "ton", label: "Metric ton", factor: 1000 },
      { id: "lb", label: "Pound", factor: 0.45359237 },
      { id: "oz", label: "Ounce", factor: 0.028349523125 },
      { id: "mon", label: "Mon (maund)", factor: 37.3242 },
    ],
  },
  {
    id: "data",
    label: "Digital storage",
    units: [
      { id: "B", label: "Byte", factor: 1 },
      { id: "KB", label: "Kilobyte (1000)", factor: 1000 },
      { id: "KiB", label: "Kibibyte (1024)", factor: 1024 },
      { id: "MB", label: "Megabyte", factor: 1000 ** 2 },
      { id: "MiB", label: "Mebibyte", factor: 1024 ** 2 },
      { id: "GB", label: "Gigabyte", factor: 1000 ** 3 },
      { id: "GiB", label: "Gibibyte", factor: 1024 ** 3 },
      { id: "TB", label: "Terabyte", factor: 1000 ** 4 },
    ],
  },
  {
    id: "time",
    label: "Time",
    units: [
      { id: "ms", label: "Millisecond", factor: 0.001 },
      { id: "s", label: "Second", factor: 1 },
      { id: "min", label: "Minute", factor: 60 },
      { id: "h", label: "Hour", factor: 3600 },
      { id: "d", label: "Day", factor: 86400 },
      { id: "wk", label: "Week", factor: 604800 },
    ],
  },
];

export default function UnitConvert() {
  const [setId, setSetId] = useState("length");
  const [value, setValue] = useState("1");
  const [from, setFrom] = useState("m");
  const [to, setTo] = useState("ft");

  const set = SETS.find((s) => s.id === setId) ?? SETS[0];

  const result = useMemo(() => {
    const numeric = Number(value);
    if (Number.isNaN(numeric)) return null;
    const a = set.units.find((u) => u.id === from) ?? set.units[0];
    const b = set.units.find((u) => u.id === to) ?? set.units[1];
    const base = numeric * a.factor;
    return { value: base / b.factor, fromUnit: a, toUnit: b };
  }, [value, from, to, set]);

  function switchSet(next: string) {
    const target = SETS.find((s) => s.id === next) ?? SETS[0];
    setSetId(next);
    setFrom(target.units[Math.min(2, target.units.length - 1)].id);
    setTo(target.units[Math.min(3, target.units.length - 1)].id);
  }

  return (
    <div className="tool-bench">
      <div className="tool-pane">
        <div className="tool-actions">
          {SETS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`btn btn-sm ${s.id === setId ? "btn-primary" : "btn-ghost"} allow-copy`}
              onClick={() => switchSet(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <Row>
          <label className="tool-field">
            <span className="tool-label">Value</span>
            <input
              className="input allow-copy"
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </label>
          <label className="tool-field">
            <span className="tool-label">From</span>
            <select className="select allow-copy" value={from} onChange={(e) => setFrom(e.target.value)}>
              {set.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </label>
          <label className="tool-field">
            <span className="tool-label">To</span>
            <select className="select allow-copy" value={to} onChange={(e) => setTo(e.target.value)}>
              {set.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </label>
        </Row>
        <Note>
          তাপমাত্রা ছাড়া বাকি সব রূপান্তর গুণ-ভাগ দিয়েই হয়। মেট্রিক আর ইম্পেরিয়াল মিশিয়ে
          কাজ করার সময় সবচেয়ে কাজে লাগে — যেমন ডিজাইনে inch, কোডে mm।
        </Note>
      </div>

      <div className="tool-pane tool-pane-out">
        <Out
          label="Result"
          value={
            result
              ? `${Number(result.value.toPrecision(10))} ${result.toUnit.label.toLowerCase()}`
              : "—"
          }
        />
        <Out
          label="Reverse"
          value={
            result
              ? `1 ${result.toUnit.label.toLowerCase()} = ${Number(
                  (result.toUnit.factor / result.fromUnit.factor).toPrecision(8)
                )} ${result.fromUnit.label.toLowerCase()}`
              : "—"
          }
        />
      </div>
    </div>
  );
}
