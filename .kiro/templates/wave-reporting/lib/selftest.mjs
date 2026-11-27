// Self-test: proves the gate produces FAIL, PASS and BLOCKED verdicts correctly
// from bundled sample data. Needs no running applications and no network.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildAll } from "./build.mjs";
import { readJunit, readPlaywright } from "./sources.mjs";

// 1x1 transparent PNG.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

const JUNIT_FAIL = `<?xml version="1.0" encoding="utf-8"?>
<testsuites><testsuite name="pytest" tests="4">
  <testcase classname="tests.test_sample" name="test_ok_one" time="0.01">
    <properties><property name="requirements" value="FR-1"/><property name="description" value="Covers FR-2 &amp; more"/></properties>
  </testcase>
  <testcase classname="tests.test_sample_pbt" name="test_ok_two" time="0.02"/>
  <testcase classname="tests.test_sample" name="test_broken" time="0.01"><failure message="assert 1 == 2">Traceback...</failure></testcase>
  <testcase classname="tests.test_sample" name="test_skipped" time="0"><skipped message="needs network"/></testcase>
</testsuite></testsuites>`;

const JUNIT_PASS = `<testsuites><testsuite name="pytest">
  <testcase classname="tests.test_sample" name="test_ok_one" time="0.01"><properties><property name="requirements" value="FR-1,FR-2"/></properties></testcase>
</testsuite></testsuites>`;

function pwJson(tests) {
  return { suites: [{ title: "sample.spec.ts", file: "sample.spec.ts", specs: tests, suites: [] }], errors: [] };
}

function pwSpec(title, status, shotPath, annotations = []) {
  return {
    title,
    tests: [
      {
        status: status === "skipped" ? "skipped" : "expected",
        annotations,
        results: [
          {
            status,
            duration: 12,
            steps: [{ title: "Open page" }],
            attachments: shotPath ? [{ name: `${title} screenshot`, contentType: "image/png", path: shotPath }] : [],
            ...(status === "failed" ? { error: { message: "\u001b[31mExpected visible\u001b[39m" } } : {}),
          },
        ],
      },
    ],
  };
}

const FEATURES = {
  wave: 1,
  title: "Self-test wave",
  units: ["U-TEST"],
  features: [
    { id: "F1", title: "Feature one", requirements: ["FR-1"], why: "Shows feature one." },
    { id: "F2", title: "Feature two", requirements: ["FR-2"], why: "Shows feature two." },
  ],
};

function assert(cond, msg, errors) {
  if (!cond) errors.push(msg);
}

function scenario(name, dir, build) {
  const outDir = path.join(dir, name, "reports", "wave-1");
  fs.mkdirSync(path.join(dir, name), { recursive: true });
  return build(path.join(dir, name), outDir);
}

export function runSelfTest() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wave-gate-selftest-"));
  const errors = [];
  const runStart = Date.now();
  const suiteJ = { name: "backend", testType: "unit", typeRules: [{ match: "pbt", type: "property-based" }] };
  const suiteP = { name: "e2e", testType: "ui", category: "UI" };
  const wtSuite = { name: "walkthrough", testType: "walkthrough" };
  const base = { wave: 1, waveInfo: FEATURES, personas: [{ id: "P1", name: "Tester" }], env: { os: "self-test" }, runStart, suites: [], blockedReasons: [], compliance: null, defects: null, manual: null };

  // Scenario 1: FAIL — one failing test, one skipped test, feature F2 not demonstrated.
  const s1 = scenario("fail", dir, (root, outDir) => {
    const shot = path.join(root, "f1.png");
    fs.writeFileSync(shot, PNG);
    const tests = [
      ...readJunit(JUNIT_FAIL, suiteJ),
      ...readPlaywright(pwJson([pwSpec("UI check", "passed", shot, [{ type: "persona", description: "P1 Tester" }])]), suiteP).tests,
    ];
    const wt = readPlaywright(pwJson([pwSpec("F1 walkthrough", "passed", shot, [{ type: "feature", description: "F1" }])]), wtSuite).tests;
    return buildAll({ ...base, outDir, tests, walkthroughTests: wt });
  });
  assert(s1.verdict === "FAIL", `fail scenario: expected FAIL, got ${s1.verdict}`, errors);
  assert(s1.totals.passed === 3, `fail scenario: expected 3 passed, got ${s1.totals.passed}`, errors);
  assert(s1.totals.failed === 1, `fail scenario: expected 1 failed, got ${s1.totals.failed}`, errors);
  assert(s1.totals.notrun === 1, `fail scenario: expected 1 not run, got ${s1.totals.notrun}`, errors);
  assert(s1.byType["property-based"] && s1.byType["property-based"].passed === 1, "fail scenario: type rule for PBT not applied", errors);
  assert(s1.coverage.covered.includes("FR-2"), "fail scenario: requirement ID not extracted from description", errors);
  assert(s1.walkthrough.find((w) => w.feature.id === "F2").state === "missing", "fail scenario: F2 should be missing", errors);
  assert(s1.personas[0].checks === 1, "fail scenario: persona not counted", errors);

  // Scenario 2: PASS — everything passes and every feature is demonstrated with fresh screenshots.
  const s2 = scenario("pass", dir, (root, outDir) => {
    const a = path.join(root, "a.png");
    const b = path.join(root, "b.png");
    fs.writeFileSync(a, PNG);
    fs.writeFileSync(b, PNG);
    const tests = readJunit(JUNIT_PASS, suiteJ);
    const wt = readPlaywright(
      pwJson([
        pwSpec("F1 walkthrough", "passed", a, [{ type: "feature", description: "F1" }]),
        pwSpec("F2 walkthrough", "passed", b, [{ type: "feature", description: "F2" }]),
      ]),
      wtSuite,
    ).tests;
    return buildAll({ ...base, outDir, tests, walkthroughTests: wt, compliance: [{ extension: "Security", rule: "SEC-1", status: "compliant" }] });
  });
  assert(s2.verdict === "PASS", `pass scenario: expected PASS, got ${s2.verdict} (${s2.reasons.join("; ")})`, errors);
  const html = fs.readFileSync(path.join(dir, "pass", "reports", "wave-1", "walkthrough.html"), "utf8");
  assert(html.includes("data:image/png;base64,"), "pass scenario: screenshots not embedded in walkthrough", errors);
  assert(fs.existsSync(path.join(dir, "pass", "reports", "index.html")), "pass scenario: index.html not written", errors);
  assert(fs.existsSync(path.join(dir, "pass", "reports", "wave-1", "test-report.md")), "pass scenario: test-report.md not written", errors);

  // Scenario 3: BLOCKED — a screenshot older than the run start must be rejected.
  const s3 = scenario("stale", dir, (root, outDir) => {
    const old = path.join(root, "old.png");
    fs.writeFileSync(old, PNG);
    const dayAgo = new Date(Date.now() - 86_400_000);
    fs.utimesSync(old, dayAgo, dayAgo);
    const tests = readJunit(JUNIT_PASS, suiteJ);
    const wt = readPlaywright(
      pwJson([
        pwSpec("F1 walkthrough", "passed", old, [{ type: "feature", description: "F1" }]),
        pwSpec("F2 walkthrough", "passed", old, [{ type: "feature", description: "F2" }]),
      ]),
      wtSuite,
    ).tests;
    return buildAll({ ...base, outDir, tests, walkthroughTests: wt });
  });
  assert(s3.verdict === "BLOCKED", `stale scenario: expected BLOCKED, got ${s3.verdict}`, errors);

  // Scenario 4: BLOCKED — a suite produced no results (environment problem).
  const s4 = scenario("missing", dir, (root, outDir) =>
    buildAll({ ...base, outDir, tests: [], walkthroughTests: [], blockedReasons: ["Suite 'backend' produced no result file"] }),
  );
  assert(s4.verdict === "BLOCKED", `missing scenario: expected BLOCKED, got ${s4.verdict}`, errors);

  return { ok: errors.length === 0, errors, dir };
}
