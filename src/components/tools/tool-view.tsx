"use client";

import type { ComponentType } from "react";
import CgpaCalc from "./cgpa-calc";
import MarksCalc from "./marks-calc";
import StudyTimer from "./study-timer";
import PasswordGen from "./password-gen";
import HashGen from "./hash-gen";
import JwtDecode from "./jwt-decode";
import Cipher from "./cipher";
import Subnet from "./subnet";
import Encoding from "./encoding";
import JsonFormat from "./json-format";
import UnitConvert from "./unit-convert";
import TextTools from "./text-tools";

const REGISTRY: Record<string, ComponentType> = {
  cgpa: CgpaCalc,
  marks: MarksCalc,
  timer: StudyTimer,
  password: PasswordGen,
  hash: HashGen,
  jwt: JwtDecode,
  cipher: Cipher,
  subnet: Subnet,
  encoding: Encoding,
  json: JsonFormat,
  units: UnitConvert,
  text: TextTools,
};

export default function ToolView({ slug }: { slug: string }) {
  const Tool = REGISTRY[slug];
  if (!Tool) return null;
  return <Tool />;
}
