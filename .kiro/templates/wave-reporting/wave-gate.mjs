#!/usr/bin/env node
// wave-gate — runs a wave's verification and publishes its test report and walkthrough.
//
//   node wave-gate.mjs --wave <n> [--config wave-gate.config.json] [--no-start] [--report-only]
//   node wave-gate.mjs --self-test
//
// Exit codes: 0 PASS · 1 FAIL · 2 BLOCKED · 3 usage/configuration error.
// No third-party dependencies: Node.js 18+ only.
import { execSync, spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildAll } from "./lib/build.mjs";
import { runSelfTest } from "./lib/selftest.mjs";
import { DEFAULT_REQ_PATTERN, readJunit, readPlaywright } from "./lib/sources.mjs";

const EXIT = { PASS: 0, FAIL: 1, BLOCKED: 2, ERROR: 3 };

function parseArgs(argv) {
  const a = { config: "wave-gate.config.json" };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--wave") a.wave = Number(argv[++i]);
    else if (k === "--config") a.config = argv[++i];
    else if (k === "--no-start") a.noStart = true;
    else if (k === "--report-only") a.reportOnly = true;
    else if (k === "--self-test") a.selfTest = true;
    else if (k === "--help" || k === "-h") a.help = true;
    else throw new Error(`Unknown argument: ${k}`);
  }
  return a;
}

function fail(msg) {
  console.error(`wave-gate: ${msg}`);
  process.exit(EXIT.ERROR);
}

function sub(str, vars) {
  return String(str).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}

function firstLine(cmd, cwd) {
  try {
    return execSync(cmd, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 15000 }).trim().split(/\r?\n/)[0];
  } catch {
    return "unavailable";
  }
}

async function isUp(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(2000) });
    return r.status < 500;
  } catch {
    return false;
  }
}

async function waitUp(url, seconds) {
  const until = Date.now() + seconds * 1000;
  while (Date.now() < until) {
    if (await isUp(url)) return true;
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

function killTree(child) {
  if (!child || child.exitCode !== null) return;
  try {
    if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    else process.kill(-child.pid, "SIGTERM");
  } catch {
    /* already stopped */
  }
}

function runSuite(suite, vars, rawDir, root) {
  const resultFile = path.join(rawDir, `${suite.name}.${suite.kind === "junit" ? "xml" : "json"}`);
  const command = sub(suite.command, { ...vars, resultFile });
  const cwd = path.resolve(root, suite.cwd || ".");
  const env = { ...process.env, WAVE: String(vars.wave), WAVE_RAW_DIR: rawDir, PLAYWRIGHT_JSON_OUTPUT_NAME: resultFile, PLAYWRIGHT_JSON_OUTPUT_FILE: resultFile };
  console.log(`wave-gate: running suite '${suite.name}': ${command}`);
  const r = spawnSync(command, { cwd, env, shell: true, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  const log = path.join(rawDir, `${suite.name}.log`);
  fs.writeFileSync(log, `${r.stdout || ""}\n${r.stderr || ""}`);
  return { resultFile, command, exitCode: r.status, log, error: r.error ? String(r.error.message) : "" };
}

function readResults(suite, run, reqPattern) {
  if (!fs.existsSync(run.resultFile) || fs.statSync(run.resultFile).size === 0) {
    return { tests: [], blocked: `Suite '${suite.name}' produced no result file (exit code ${run.exitCode}). See ${run.log}` };
  }
  const text = fs.readFileSync(run.resultFile, "utf8");
  if (suite.kind === "junit") return { tests: readJunit(text, suite, reqPattern) };
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    return { tests: [], blocked: `Suite '${suite.name}' wrote an unreadable JSON result file. See ${run.log}` };
  }
  const { tests, globalErrors } = readPlaywright(json, suite, reqPattern);
  // "No tests found" is missing work (e.g. no walkthrough written yet), not an environment block:
  // the verdict becomes FAIL through the missing-feature check instead.
  const real = globalErrors.filter((e) => !/No tests found/i.test(e));
  if (!tests.length && real.length) return { tests, blocked: `Suite '${suite.name}' failed to start: ${real[0].slice(0, 300)}` };
  return { tests };
}

function readJsonIfExists(p) {
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return null;
  }
}

async function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (e) {
    fail(e.message);
  }
  if (args.help) {
    console.log("Usage: node wave-gate.mjs --wave <n> [--config file] [--no-start] [--report-only] | --self-test");
    process.exit(0);
  }
  if (args.selfTest) {
    const r = runSelfTest();
    if (r.ok) {
      console.log(`wave-gate self-test: OK (FAIL, PASS and BLOCKED verdicts verified; output in ${r.dir})`);
      process.exit(0);
    }
    console.error(`wave-gate self-test: FAILED\n - ${r.errors.join("\n - ")}`);
    process.exit(EXIT.FAIL);
  }
  if (!Number.isInteger(args.wave)) fail("--wave <n> is required");

  const configPath = path.resolve(args.config);
  if (!fs.existsSync(configPath)) fail(`config not found: ${configPath}`);
  const cfg = JSON.parse(fs.readFileSync(configPath, "utf8"));
  const root = path.resolve(path.dirname(configPath), cfg.projectRoot || ".");
  const features = readJsonIfExists(path.resolve(root, cfg.featuresFile || "wave-features.json"));
  if (!features) fail(`feature map not found or invalid: ${cfg.featuresFile}`);
  const waveInfo = (features.waves || []).find((w) => Number(w.wave) === args.wave);
  if (!waveInfo) fail(`wave ${args.wave} is not defined in ${cfg.featuresFile}`);

  const reqPattern = cfg.requirementIdPattern || DEFAULT_REQ_PATTERN;
  const rawDir = path.resolve(root, cfg.rawDir || ".wave-gate", `wave-${args.wave}`);
  const outDir = path.resolve(root, cfg.outputDir || "aidlc-docs/construction/build-and-test/wave-reports", `wave-${args.wave}`);
  const runStart = Date.now();
  const vars = { wave: args.wave, rawDir, root };

  if (!args.reportOnly) {
    fs.rmSync(rawDir, { recursive: true, force: true });
    fs.mkdirSync(rawDir, { recursive: true });
  }
  fs.mkdirSync(outDir, { recursive: true });
  for (const f of ["test-report.html", "test-report.md", "walkthrough.html", "results.json"]) fs.rmSync(path.join(outDir, f), { force: true });

  const env = {
    "Run timestamp": new Date(runStart).toISOString(),
    OS: `${os.type()} ${os.release()} (${os.arch()})`,
    Node: process.version,
    Commit: firstLine("git rev-parse --short HEAD", root),
  };
  for (const [label, cmd] of Object.entries(cfg.environment || {})) env[label] = firstLine(cmd, root);

  const blockedReasons = [];
  const started = [];
  const suiteRows = [];
  const allSuites = [...(cfg.suites || []), ...(cfg.walkthrough ? [{ ...cfg.walkthrough, isWalkthrough: true }] : [])];
  const runs = new Map();

  try {
    if (!args.reportOnly && !args.noStart) {
      for (const app of cfg.apps || []) {
        if (await isUp(app.healthUrl)) {
          console.log(`wave-gate: app '${app.name}' already running at ${app.healthUrl} — reusing it`);
          continue;
        }
        const log = fs.openSync(path.join(rawDir, `app-${app.name}.log`), "w");
        const child = spawn(sub(app.command, vars), {
          cwd: path.resolve(root, app.cwd || "."),
          shell: true,
          detached: process.platform !== "win32",
          stdio: ["ignore", log, log],
          env: process.env,
        });
        started.push(child);
        console.log(`wave-gate: starting app '${app.name}', waiting for ${app.healthUrl}`);
        if (!(await waitUp(app.healthUrl, app.timeoutSeconds || 90))) {
          blockedReasons.push(`App '${app.name}' did not become healthy at ${app.healthUrl}. See ${path.join(rawDir, `app-${app.name}.log`)}`);
        }
      }
    }
    if (!blockedReasons.length && !args.reportOnly) {
      for (const s of allSuites) runs.set(s.name, runSuite(s, vars, rawDir, root));
    }
  } finally {
    for (const c of started) killTree(c);
  }

  const tests = [];
  let walkthroughTests = [];
  for (const s of allSuites) {
    const resultFile = path.join(rawDir, `${s.name}.${s.kind === "junit" ? "xml" : "json"}`);
    const run = runs.get(s.name) || { resultFile, command: s.command, exitCode: null, log: path.join(rawDir, `${s.name}.log`) };
    if (blockedReasons.length && !runs.has(s.name)) {
      suiteRows.push({ name: s.name, kind: s.kind, state: "not run (blocked)", ok: false, command: s.command });
      continue;
    }
    const r = readResults(s, run, reqPattern);
    if (r.blocked) blockedReasons.push(r.blocked);
    suiteRows.push({ name: s.name, kind: s.isWalkthrough ? "walkthrough" : s.kind, state: r.blocked ? "no results" : `${r.tests.length} result(s)`, ok: !r.blocked, exitCode: run.exitCode, command: run.command });
    if (s.isWalkthrough) walkthroughTests = r.tests;
    else tests.push(...r.tests);
  }
  if (!cfg.walkthrough) blockedReasons.push("No walkthrough suite configured (config.walkthrough)");

  const manualPath = cfg.manualTests ? sub(cfg.manualTests, { wave: args.wave }) : null;
  let manual = null;
  if (manualPath) {
    const abs = path.resolve(root, manualPath);
    const exists = fs.existsSync(abs);
    const count = exists ? new Set(fs.readFileSync(abs, "utf8").match(new RegExp(`W${args.wave}-TC-\\d+`, "g")) || []).size : 0;
    manual = { path: manualPath, exists, count, status: cfg.manualTestsStatus || "Awaiting human execution" };
  }

  const summary = buildAll({
    wave: args.wave,
    waveInfo,
    personas: features.personas || [],
    tests,
    walkthroughTests,
    suites: suiteRows,
    blockedReasons,
    env,
    runStart,
    outDir,
    manual,
    compliance: readJsonIfExists(path.join(outDir, "inputs", "compliance.json")),
    defects: readJsonIfExists(path.join(outDir, "inputs", "defects.json")),
  });

  const t = summary.totals;
  console.log(`\nwave-gate: Wave ${args.wave} ${summary.verdict} — executed ${t.executed}, passed ${t.passed}, failed ${t.failed}, not run ${t.notrun}, stubbed ${t.stubbed}`);
  for (const r of summary.reasons) console.log(`  - ${r}`);
  for (const w of summary.warnings) console.log(`  ! ${w}`);
  console.log(`wave-gate: reports in ${outDir}`);
  process.exit(EXIT[summary.verdict]);
}

main().catch((e) => {
  console.error(`wave-gate: unexpected error: ${e && e.stack ? e.stack : e}`);
  process.exit(EXIT.ERROR);
});
