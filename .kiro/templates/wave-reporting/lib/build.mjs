// Builds the per-wave test report, walkthrough, results.json, and the reports index.
import fs from "node:fs";
import path from "node:path";

const STALE_TOLERANCE_MS = 5000;

export function esc(s) {
  return String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

const CSS = `
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;background:#f4f6fa;color:#1a1a2e;line-height:1.45}
header{background:#12183a;color:#fff;padding:24px 32px}header h1{margin:0 0 4px;font-size:22px}header p{margin:0;color:#b8c0de;font-size:14px}
.wrap{max-width:1120px;margin:0 auto;padding:20px 32px 48px}
h2{margin:30px 0 10px;border-bottom:2px solid #dde2ec;padding-bottom:6px;font-size:18px}
.verdict{padding:14px 18px;border-radius:10px;font-weight:700;font-size:18px;margin:16px 0}
.verdict.PASS{background:#e6f6ec;color:#146c3c;border:1px solid #7cc79a}.verdict.FAIL{background:#fdecee;color:#9c1c1c;border:1px solid #e59aa3}
.verdict.BLOCKED{background:#fff4de;color:#7a4a00;border:1px solid #e9bf6b}
.verdict ul{font-weight:400;font-size:14px;margin:8px 0 0 18px;padding:0}
.cards{display:flex;flex-wrap:wrap;gap:12px}.card{flex:1 1 120px;background:#fff;border:1px solid #dde2ec;border-radius:10px;padding:12px;text-align:center}
.card .n{font-size:26px;font-weight:700}.card.passed .n{color:#146c3c}.card.failed .n{color:#9c1c1c}.card.notrun .n,.card.stubbed .n{color:#7a4a00}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #dde2ec;border-radius:8px;overflow:hidden;font-size:14px}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid #eef1f6;vertical-align:top}th{background:#eef1f8}
.pill{display:inline-block;padding:1px 9px;border-radius:999px;font-size:12px;font-weight:600}
.pill.passed,.pill.ok,.pill.demonstrated,.pill.covered{background:#e6f6ec;color:#146c3c}
.pill.failed,.pill.missing,.pill.uncovered{background:#fdecee;color:#9c1c1c}
.pill.notrun,.pill.stubbed,.pill.stale,.pill.gap,.pill.warn{background:#fff4de;color:#7a4a00}
details{background:#fff;border:1px solid #dde2ec;border-radius:8px;margin:8px 0;padding:8px 12px}
details>summary{cursor:pointer;font-weight:600}details .meta{color:#5a6472;font-size:13px;margin:6px 0}
pre{white-space:pre-wrap;background:#1d2238;color:#f3f4f8;padding:10px;border-radius:6px;font-size:12px;overflow:auto}
figure{margin:12px 0}figure img{max-width:100%;border:1px solid #dde2ec;border-radius:8px}figcaption{color:#5a6472;font-size:13px;margin-top:4px}
.feature{background:#fff;border:1px solid #dde2ec;border-radius:10px;padding:16px 18px;margin:16px 0}
.note{background:#fff8e1;border:1px solid #e0b400;border-radius:8px;padding:10px 14px;font-size:14px;margin:12px 0}
.muted{color:#5a6472}code{background:#eef1f8;padding:1px 5px;border-radius:4px}
`;

function page(title, subtitle, body) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${esc(title)}</title><style>${CSS}</style></head><body><header><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></header><div class="wrap">${body}</div></body></html>`;
}

// Screenshots must be produced by this run. Anything older than the run start is "stale".
export function embedImage(p, runStart) {
  if (!p || !fs.existsSync(p)) return { state: "missing" };
  const st = fs.statSync(p);
  if (st.mtimeMs < runStart - STALE_TOLERANCE_MS) return { state: "stale" };
  const ext = path.extname(p).slice(1).toLowerCase() === "jpg" ? "jpeg" : path.extname(p).slice(1).toLowerCase() || "png";
  return { state: "ok", uri: `data:image/${ext};base64,${fs.readFileSync(p).toString("base64")}` };
}

function bucket(t) {
  if (t.status === "failed") return "failed";
  if (t.status === "notrun") return "notrun";
  return t.stub ? "stubbed" : "passed";
}

function tally(tests, keyFn) {
  const out = {};
  for (const t of tests) {
    const k = keyFn(t) || "unspecified";
    out[k] ??= { passed: 0, failed: 0, notrun: 0, stubbed: 0 };
    out[k][bucket(t)]++;
  }
  return out;
}

export function summarize(ctx) {
  const tests = ctx.tests;
  const totals = { executed: 0, passed: 0, failed: 0, notrun: 0, stubbed: 0 };
  for (const t of tests) {
    const b = bucket(t);
    totals[b]++;
    if (t.status !== "notrun") totals.executed++;
  }
  const features = (ctx.waveInfo && ctx.waveInfo.features) || [];
  const waveReqs = [...new Set(features.flatMap((f) => f.requirements || []))];
  const coveredSet = new Set(tests.filter((t) => bucket(t) === "passed").flatMap((t) => t.requirements));
  const coverage = {
    required: waveReqs,
    covered: waveReqs.filter((r) => coveredSet.has(r)),
    uncovered: waveReqs.filter((r) => !coveredSet.has(r)),
  };

  const personas = (ctx.personas || []).map((p) => {
    const hits = tests.filter((t) => t.persona && (t.persona.includes(p.id) || (p.name && t.persona.includes(p.name))));
    return { ...p, checks: hits.length, passed: hits.filter((t) => bucket(t) === "passed").length };
  });

  let staleCount = 0;
  for (const t of [...tests, ...(ctx.walkthroughTests || [])]) {
    for (const s of t.screenshots) {
      const img = embedImage(s.path, ctx.runStart);
      s._img = img;
      if (img.state === "stale") staleCount++;
    }
  }

  const walkthrough = features.map((f) => {
    const wts = (ctx.walkthroughTests || []).filter((t) => t.feature === f.id);
    let state = "missing";
    if (wts.length) {
      const shots = wts.flatMap((t) => t.screenshots);
      if (wts.some((t) => t.status === "failed")) state = "failed";
      else if (wts.some((t) => t.status === "notrun")) state = "notrun";
      else if (shots.some((s) => s._img && s._img.state === "stale")) state = "stale";
      else if (!shots.some((s) => s._img && s._img.state === "ok")) state = "missing";
      else state = "demonstrated";
    }
    return { feature: f, tests: wts, state };
  });

  const blocked = [...(ctx.blockedReasons || [])];
  if (staleCount) blocked.push(`${staleCount} screenshot(s) are older than this run (stale evidence is not accepted)`);
  const failReasons = [];
  if (totals.failed) failReasons.push(`${totals.failed} test(s) failed`);
  if (totals.notrun) failReasons.push(`${totals.notrun} test(s) not run`);
  const notDemo = walkthrough.filter((w) => w.state !== "demonstrated" && w.state !== "stale");
  if (notDemo.length) failReasons.push(`${notDemo.length} feature(s) not demonstrated in the walkthrough: ${notDemo.map((w) => w.feature.id).join(", ")}`);
  if (!tests.length && !blocked.length) failReasons.push("no tests were found");

  const warnings = [];
  if (coverage.uncovered.length) warnings.push(`Requirements without a passing test: ${coverage.uncovered.join(", ")}`);
  if (totals.stubbed) warnings.push(`${totals.stubbed} test(s) exercise stubs — confirm each stub is user-approved and in the backlog`);
  if (!ctx.compliance) warnings.push("Extension compliance input not provided (inputs/compliance.json)");
  if (ctx.manual && !ctx.manual.exists) warnings.push(`Manual test cases file not found: ${ctx.manual.path}`);

  const verdict = blocked.length ? "BLOCKED" : failReasons.length ? "FAIL" : "PASS";
  return {
    verdict,
    reasons: blocked.length ? blocked : failReasons,
    warnings,
    totals,
    byType: tally(tests, (t) => t.type),
    byCategory: tally(tests, (t) => t.category),
    coverage,
    personas,
    walkthrough,
  };
}

function tallyTable(obj, label) {
  const rows = Object.entries(obj)
    .map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v.passed}</td><td>${v.failed}</td><td>${v.notrun}</td><td>${v.stubbed}</td></tr>`)
    .join("");
  return `<table><thead><tr><th>${esc(label)}</th><th>Passed</th><th>Failed</th><th>Not run</th><th>Stubbed</th></tr></thead><tbody>${rows || `<tr><td colspan="5" class="muted">None</td></tr>`}</tbody></table>`;
}

function shotsHtml(shots) {
  return shots
    .map((s) => {
      const img = s._img || { state: "missing" };
      if (img.state === "ok") return `<figure><img src="${img.uri}" alt="${esc(s.caption)}"/><figcaption>${esc(s.caption)}</figcaption></figure>`;
      return `<p><span class="pill ${img.state}">${img.state} screenshot</span> ${esc(s.caption)}</p>`;
    })
    .join("");
}

function testDetail(t) {
  const b = bucket(t);
  return `<details${b === "failed" ? " open" : ""}><summary><span class="pill ${b}">${b.toUpperCase()}</span> ${esc(t.title)}</summary>
  <div class="meta">Suite: ${esc(t.suite)} · Type: ${esc(t.type)} · Category: ${esc(t.category)}${t.persona ? ` · Persona: ${esc(t.persona)}` : ""} · ${t.duration} ms${t.location ? ` · ${esc(t.location)}` : ""}</div>
  ${t.description ? `<p>${esc(t.description)}</p>` : ""}
  <p><strong>Traceability:</strong> ${t.requirements.length ? t.requirements.map(esc).join(", ") : '<span class="muted">none tagged</span>'}</p>
  ${t.steps.length ? `<strong>Steps</strong><ol>${t.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
  ${t.expected ? `<p><strong>Expected:</strong> ${esc(t.expected)}</p>` : ""}
  ${t.actual ? `<p><strong>Actual:</strong> ${esc(t.actual)}</p>` : ""}
  ${t.error ? `<strong>Error</strong><pre>${esc(t.error)}</pre>` : ""}
  ${shotsHtml(t.screenshots)}
  </details>`;
}

function verdictBox(s) {
  const reasons = s.reasons.length ? `<ul>${s.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : "";
  return `<div class="verdict ${s.verdict}">Verdict: ${s.verdict}${reasons}</div>`;
}

export function renderTestReport(ctx, s) {
  const w = ctx.waveInfo || {};
  const env = Object.entries(ctx.env || {})
    .map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`)
    .join("");
  const suites = (ctx.suites || [])
    .map((x) => `<tr><td>${esc(x.name)}</td><td>${esc(x.kind)}</td><td><span class="pill ${x.ok ? "ok" : "failed"}">${esc(x.state)}</span></td><td>${esc(x.exitCode ?? "")}</td><td><code>${esc(x.command || "")}</code></td></tr>`)
    .join("");
  const cov = s.coverage;
  const covRows = cov.required
    .map((r) => `<tr><td>${esc(r)}</td><td><span class="pill ${cov.covered.includes(r) ? "covered" : "uncovered"}">${cov.covered.includes(r) ? "covered" : "no passing test"}</span></td></tr>`)
    .join("");
  const personaRows = s.personas
    .map((p) => `<tr><td>${esc(p.id)} ${esc(p.name || "")}</td><td>${p.checks}</td><td>${p.passed}</td><td><span class="pill ${p.checks ? "covered" : "gap"}">${p.checks ? "covered" : "gap"}</span></td></tr>`)
    .join("");
  const compliance = ctx.compliance
    ? `<table><thead><tr><th>Extension</th><th>Rule</th><th>Status</th><th>Note</th></tr></thead><tbody>${ctx.compliance
        .map((c) => `<tr><td>${esc(c.extension)}</td><td>${esc(c.rule)}</td><td>${esc(c.status)}</td><td>${esc(c.note || "")}</td></tr>`)
        .join("")}</tbody></table>`
    : `<p class="muted">Not provided. The agent writes <code>inputs/compliance.json</code> in this wave's report folder.</p>`;
  const failedTests = ctx.tests.filter((t) => t.status === "failed");
  const defects = [
    ...failedTests.map((t) => ({ id: t.id, title: `Failed test: ${t.title}`, status: "open" })),
    ...(ctx.defects || []),
  ];
  const defectsHtml = defects.length
    ? `<table><thead><tr><th>ID</th><th>Item</th><th>Status</th></tr></thead><tbody>${defects
        .map((d) => `<tr><td>${esc(d.id)}</td><td>${esc(d.title)}</td><td>${esc(d.status || "")}</td></tr>`)
        .join("")}</tbody></table>`
    : `<p class="muted">None.</p>`;
  const manual = ctx.manual
    ? `<p>Manual test cases: <code>${esc(ctx.manual.path)}</code> — ${ctx.manual.exists ? `${ctx.manual.count} case(s), status <span class="pill warn">${esc(ctx.manual.status)}</span>` : '<span class="pill missing">file not found</span>'}</p>`
    : "";
  const warnings = s.warnings.length ? `<div class="note"><strong>Warnings</strong><ul>${s.warnings.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "";
  const wt = s.walkthrough
    .map((x) => `<tr><td>${esc(x.feature.id)}</td><td>${esc(x.feature.title)}</td><td><span class="pill ${x.state}">${x.state}</span></td></tr>`)
    .join("");

  const body = `
  ${verdictBox(s)}
  <div class="cards">
    <div class="card"><div class="n">${s.totals.executed}</div>Executed</div>
    <div class="card passed"><div class="n">${s.totals.passed}</div>Passed</div>
    <div class="card failed"><div class="n">${s.totals.failed}</div>Failed</div>
    <div class="card notrun"><div class="n">${s.totals.notrun}</div>Not run</div>
    <div class="card stubbed"><div class="n">${s.totals.stubbed}</div>Stubbed</div>
  </div>
  ${warnings}
  <h2>Run</h2>
  <table><tbody><tr><th>Wave</th><td>${esc(ctx.wave)} — ${esc(w.title || "")}</td></tr><tr><th>Units</th><td>${esc((w.units || []).join(", "))}</td></tr>${env}</tbody></table>
  <h2>Suites</h2>
  <table><thead><tr><th>Suite</th><th>Kind</th><th>State</th><th>Exit</th><th>Command</th></tr></thead><tbody>${suites || '<tr><td colspan="5" class="muted">None</td></tr>'}</tbody></table>
  <h2>By test type</h2>${tallyTable(s.byType, "Type")}
  <h2>By category</h2>${tallyTable(s.byCategory, "Category")}
  <h2>Requirement coverage (${cov.covered.length}/${cov.required.length})</h2>
  <table><thead><tr><th>Requirement</th><th>Status</th></tr></thead><tbody>${covRows || '<tr><td colspan="2" class="muted">No requirement IDs listed for this wave in the feature map</td></tr>'}</tbody></table>
  <h2>Persona / role coverage</h2>
  <table><thead><tr><th>Persona</th><th>Checks</th><th>Passed</th><th>Status</th></tr></thead><tbody>${personaRows || '<tr><td colspan="4" class="muted">No personas listed in the feature map</td></tr>'}</tbody></table>
  <h2>Feature walkthrough status</h2>
  <table><thead><tr><th>Feature</th><th>Title</th><th>State</th></tr></thead><tbody>${wt || '<tr><td colspan="3" class="muted">No features listed</td></tr>'}</tbody></table>
  <p><a href="walkthrough.html">Open the walkthrough →</a></p>
  <h2>Extension compliance</h2>${compliance}
  <h2>Defects and backlog items</h2>${defectsHtml}
  <h2>Manual tests</h2>${manual || '<p class="muted">Not configured.</p>'}
  <h2>Test cases (${ctx.tests.length})</h2>
  ${ctx.tests.map(testDetail).join("")}
  `;
  return page(`Wave ${ctx.wave} Test Report`, `Generated ${new Date().toISOString()} by wave-gate`, body);
}

export function renderTestReportMd(ctx, s) {
  const lines = [];
  lines.push(`# Wave ${ctx.wave} Test Report`, "");
  lines.push(`**Verdict: ${s.verdict}**`, "");
  for (const r of s.reasons) lines.push(`- ${r}`);
  if (s.reasons.length) lines.push("");
  lines.push(`Generated: ${new Date().toISOString()}`, "");
  lines.push("| Executed | Passed | Failed | Not run | Stubbed |", "|---|---|---|---|---|");
  lines.push(`| ${s.totals.executed} | ${s.totals.passed} | ${s.totals.failed} | ${s.totals.notrun} | ${s.totals.stubbed} |`, "");
  if (s.warnings.length) {
    lines.push("## Warnings", "");
    for (const wn of s.warnings) lines.push(`- ${wn}`);
    lines.push("");
  }
  lines.push("## Environment", "");
  for (const [k, v] of Object.entries(ctx.env || {})) lines.push(`- **${k}**: ${v}`);
  lines.push("", `## Requirement coverage (${s.coverage.covered.length}/${s.coverage.required.length})`, "");
  if (s.coverage.uncovered.length) lines.push(`Uncovered: ${s.coverage.uncovered.join(", ")}`, "");
  lines.push("## Walkthrough", "");
  for (const w of s.walkthrough) lines.push(`- ${w.feature.id} ${w.feature.title}: **${w.state}**`);
  lines.push("", "## Test cases", "", "| Status | Test | Suite | Type | Requirements |", "|---|---|---|---|---|");
  for (const t of ctx.tests) {
    lines.push(`| ${bucket(t)} | ${t.title.replace(/\|/g, "\\|")} | ${t.suite} | ${t.type} | ${t.requirements.join(", ")} |`);
  }
  lines.push("");
  return lines.join("\n");
}

export function renderWalkthrough(ctx, s) {
  const w = ctx.waveInfo || {};
  const sections = s.walkthrough
    .map((x) => {
      const f = x.feature;
      const why = f.why || x.tests.map((t) => t.why).find(Boolean) || "";
      const steps = x.tests
        .map((t) => `${t.screenshots.length ? shotsHtml(t.screenshots) : '<p class="muted">No screenshots captured.</p>'}${t.error ? `<pre>${esc(t.error)}</pre>` : ""}`)
        .join("");
      return `<div class="feature"><h2 style="border:0;margin-top:0">${esc(f.id)} — ${esc(f.title)} <span class="pill ${x.state}">${x.state}</span></h2>
      <p class="muted">Requirements: ${esc((f.requirements || []).join(", ") || "—")}</p>
      ${why ? `<p>${esc(why)}</p>` : ""}
      ${steps || '<p class="pill missing">No walkthrough test found for this feature.</p>'}</div>`;
    })
    .join("");
  const body = `${verdictBox(s)}
  <p>${esc(w.title || "")}. Every feature delivered in this wave, in the order a user meets it. Screenshots are captured from the running application during this run.</p>
  ${w.uiless ? '<div class="note">This wave has no user interface. Features are demonstrated through the API documentation and captured requests/responses.</div>' : ""}
  ${sections || '<p class="muted">No features listed for this wave.</p>'}
  <p><a href="test-report.html">← Back to the test report</a></p>`;
  return page(`Wave ${ctx.wave} Walkthrough`, `Generated ${new Date().toISOString()} by wave-gate`, body);
}

export function renderIndex(reportsRoot) {
  const rows = [];
  if (fs.existsSync(reportsRoot)) {
    for (const d of fs.readdirSync(reportsRoot)) {
      const m = /^wave-(\d+)$/.exec(d);
      const rj = path.join(reportsRoot, d, "results.json");
      if (!m || !fs.existsSync(rj)) continue;
      try {
        const r = JSON.parse(fs.readFileSync(rj, "utf8"));
        rows.push({ n: Number(m[1]), d, r });
      } catch {
        rows.push({ n: Number(m[1]), d, r: null });
      }
    }
  }
  rows.sort((a, b) => a.n - b.n);
  const tr = rows
    .map(({ n, d, r }) => {
      if (!r) return `<tr><td>Wave ${n}</td><td colspan="6" class="muted">unreadable results.json</td></tr>`;
      const t = r.summary.totals;
      return `<tr><td>Wave ${n} — ${esc(r.waveTitle || "")}</td><td><span class="pill ${r.summary.verdict === "PASS" ? "passed" : r.summary.verdict === "FAIL" ? "failed" : "warn"}">${r.summary.verdict}</span></td><td>${t.passed}</td><td>${t.failed}</td><td>${t.notrun}</td><td>${esc(r.generatedAt)}</td><td><a href="${d}/test-report.html">Test report</a> · <a href="${d}/walkthrough.html">Walkthrough</a></td></tr>`;
    })
    .join("");
  const body = `<table><thead><tr><th>Wave</th><th>Verdict</th><th>Passed</th><th>Failed</th><th>Not run</th><th>Generated</th><th>Reports</th></tr></thead><tbody>${tr || '<tr><td colspan="7" class="muted">No wave reports yet.</td></tr>'}</tbody></table>`;
  return page("Wave Reports", "All published wave test reports and walkthroughs", body);
}

function stripInternal(tests) {
  return tests.map((t) => ({ ...t, screenshots: t.screenshots.map((s) => ({ path: s.path, caption: s.caption, state: s._img ? s._img.state : "missing" })) }));
}

export function buildAll(ctx) {
  const s = summarize(ctx);
  fs.mkdirSync(ctx.outDir, { recursive: true });
  fs.writeFileSync(path.join(ctx.outDir, "test-report.html"), renderTestReport(ctx, s));
  fs.writeFileSync(path.join(ctx.outDir, "test-report.md"), renderTestReportMd(ctx, s));
  fs.writeFileSync(path.join(ctx.outDir, "walkthrough.html"), renderWalkthrough(ctx, s));
  const results = {
    wave: ctx.wave,
    waveTitle: (ctx.waveInfo && ctx.waveInfo.title) || "",
    generatedAt: new Date().toISOString(),
    env: ctx.env,
    suites: ctx.suites,
    summary: {
      verdict: s.verdict,
      reasons: s.reasons,
      warnings: s.warnings,
      totals: s.totals,
      byType: s.byType,
      byCategory: s.byCategory,
      coverage: s.coverage,
      personas: s.personas,
      walkthrough: s.walkthrough.map((x) => ({ feature: x.feature.id, state: x.state })),
    },
    tests: stripInternal(ctx.tests),
  };
  fs.writeFileSync(path.join(ctx.outDir, "results.json"), JSON.stringify(results, null, 2));
  const reportsRoot = path.dirname(ctx.outDir);
  fs.writeFileSync(path.join(reportsRoot, "index.html"), renderIndex(reportsRoot));
  return s;
}
