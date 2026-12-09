"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const CKLC = require("../docs/cklc.js");

const read = (p) => JSON.parse(fs.readFileSync(path.join(__dirname, "..", p), "utf8"));
const examples = fs.readdirSync(path.join(__dirname, "..", "docs", "examples")).filter((f) => f.endsWith(".json"));

test("every shipped example is valid", () => {
  assert.ok(examples.length >= 3);
  for (const f of examples) {
    const r = CKLC.validate(read("docs/examples/" + f));
    assert.deepEqual(r.errors, [], f);
  }
});

test("missing contact is rejected", () => {
  const r = CKLC.validate(read("test/fixtures/invalid-no-contact.json"));
  assert.equal(r.valid, false);
  assert.ok(r.errors.some((e) => e.startsWith("contact is required")));
});

test("bad values are all reported", () => {
  const r = CKLC.validate(read("test/fixtures/invalid-bad-values.json"));
  assert.equal(r.valid, false);
  for (const part of ["country", "contact.email", "status", "effective_date", "ai_training", "notice_days"]) {
    assert.ok(r.errors.some((e) => e.includes(part)), "expected an error about " + part);
  }
});

test("a non-object is rejected", () => {
  assert.equal(CKLC.validate(null).valid, false);
  assert.equal(CKLC.validate([]).valid, false);
});

test("review_date must be after effective_date", () => {
  const rec = read("docs/examples/example-theses.json");
  rec.review_date = "2027-05-01";
  assert.ok(CKLC.validate(rec).errors.some((e) => e.includes("review_date")));
});

test("theses: retrieval allowed with attribution condition", () => {
  const r = CKLC.evaluate(read("docs/examples/example-theses.json"), { use: "ai_retrieval", commercial: false });
  assert.equal(r.decision, "allow");
  assert.ok(r.conditions.some((c) => c.includes("Credit")));
});

test("theses: training needs permission", () => {
  const r = CKLC.evaluate(read("docs/examples/example-theses.json"), { use: "ai_training", commercial: false });
  assert.equal(r.decision, "ask");
  assert.equal(r.contact, "repository@library.example.org");
});

test("theses: commercial retrieval needs a negotiated agreement", () => {
  const r = CKLC.evaluate(read("docs/examples/example-theses.json"), { use: "ai_retrieval", commercial: true });
  assert.equal(r.decision, "ask");
});

test("oral history: training is denied", () => {
  const r = CKLC.evaluate(read("docs/examples/example-oral-history.json"), { use: "ai_training", commercial: false });
  assert.equal(r.decision, "deny");
});

test("oral history: sensitive knowledge forces approval for retrieval", () => {
  const r = CKLC.evaluate(read("docs/examples/example-oral-history.json"), { use: "ai_retrieval", commercial: false });
  assert.equal(r.decision, "ask");
});

test("oral history: commercial use is denied", () => {
  const r = CKLC.evaluate(read("docs/examples/example-oral-history.json"), { use: "research_tdm", commercial: true });
  assert.equal(r.decision, "deny");
});

test("journal: open terms allow commercial training", () => {
  const r = CKLC.evaluate(read("docs/examples/example-journal.json"), { use: "ai_training", commercial: true });
  assert.equal(r.decision, "allow");
});

test("withdrawn status denies everything", () => {
  const rec = read("test/fixtures/withdrawn.json");
  for (const use of Object.keys(CKLC.USES)) {
    assert.equal(CKLC.evaluate(rec, { use, commercial: false }).decision, "deny");
  }
});

test("suspended status turns allow into ask", () => {
  const rec = read("docs/examples/example-journal.json");
  rec.status = "suspended";
  assert.equal(CKLC.evaluate(rec, { use: "ai_training", commercial: false }).decision, "ask");
});

test("invalid records give an 'invalid' decision, not a silent allow", () => {
  const r = CKLC.evaluate(read("test/fixtures/invalid-no-contact.json"), { use: "ai_training", commercial: false });
  assert.equal(r.decision, "invalid");
});

test("unknown use throws", () => {
  assert.throws(() => CKLC.evaluate(read("docs/examples/example-journal.json"), { use: "nope" }));
});

test("warnings flag sensitive knowledge with open training", () => {
  const rec = read("docs/examples/example-oral-history.json");
  rec.terms.ai_training = "allow";
  assert.ok(CKLC.validate(rec).warnings.some((w) => w.includes("Sensitive knowledge")));
});

test("summary mentions the custodian and how to ask", () => {
  const lines = CKLC.summarize(read("docs/examples/example-theses.json"));
  assert.ok(lines[0].includes("Example University Library"));
  assert.ok(lines[lines.length - 1].includes("repository@library.example.org"));
});
