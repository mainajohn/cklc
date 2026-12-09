#!/usr/bin/env node
/* CKLC command line, v0.1. Apache-2.0. No dependencies. */
"use strict";
const fs = require("fs");
const path = require("path");
const CKLC = require(path.join(__dirname, "..", "docs", "cklc.js"));

const USAGE = `CKLC ${CKLC.VERSION}

Usage:
  cklc validate <file.json>
  cklc summary  <file.json>
  cklc check    <file.json> --use <ai_training|ai_retrieval|research_tdm> [--commercial]

Exit codes:
  validate: 0 valid, 1 invalid
  check:    0 allow, 10 ask permission, 20 deny, 1 invalid or error
`;

function load(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (e) { console.error("Cannot read " + file + ": " + e.message); process.exit(1); }
}

const [cmd, file, ...rest] = process.argv.slice(2);
if (!cmd || !file || cmd === "--help" || cmd === "-h") { console.log(USAGE); process.exit(cmd ? 0 : 1); }
const rec = load(file);

if (cmd === "validate") {
  const r = CKLC.validate(rec);
  r.errors.forEach((e) => console.log("ERROR   " + e));
  r.warnings.forEach((w) => console.log("WARNING " + w));
  console.log(r.valid ? "VALID" : "INVALID");
  process.exit(r.valid ? 0 : 1);
} else if (cmd === "summary") {
  CKLC.summarize(rec).forEach((l) => console.log(l));
} else if (cmd === "check") {
  const i = rest.indexOf("--use");
  const use = i === -1 ? null : rest[i + 1];
  if (!use || !CKLC.USES[use]) { console.error("Give --use with one of: " + Object.keys(CKLC.USES).join(", ")); process.exit(1); }
  const r = CKLC.evaluate(rec, { use, commercial: rest.includes("--commercial") });
  console.log("DECISION: " + r.decision.toUpperCase());
  r.reasons.forEach((x) => console.log("  reason:    " + x));
  r.conditions.forEach((x) => console.log("  condition: " + x));
  if (r.contact) console.log("  contact:   " + r.contact);
  process.exit({ allow: 0, ask: 10, deny: 20 }[r.decision] ?? 1);
} else { console.log(USAGE); process.exit(1); }
