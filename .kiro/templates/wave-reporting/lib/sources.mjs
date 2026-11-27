// Readers that turn raw test-runner output into one normalized test record shape:
// { id, title, suite, source, type, category, persona, requirements[], status,
//   stub, duration, steps[], expected, actual, description, error, screenshots[], feature, why }
// status is one of: "passed" | "failed" | "notrun"

import { findAll, parseXml } from "./xml.mjs";

const ANSI = /\u001b\[[0-9;]*m/g;
export const DEFAULT_REQ_PATTERN = "\\b(?:FR|NFR|US|BR)-[A-Za-z0-9]+(?:[.-][A-Za-z0-9]+)*";

export function extractIds(text, pattern) {
  if (!text) return [];
  const re = new RegExp(pattern || DEFAULT_REQ_PATTERN, "g");
  return [...String(text).matchAll(re)].map((m) => m[0].replace(/[.,;:)]+$/, ""));
}

function uniq(a) {
  return [...new Set(a.filter(Boolean))];
}

function typeFor(haystack, suiteCfg) {
  for (const rule of suiteCfg.typeRules || []) {
    if (new RegExp(rule.match, "i").test(haystack)) return rule.type;
  }
  return suiteCfg.testType || "unit";
}

// ---------- JUnit XML (pytest --junitxml, Jest/Vitest junit reporters, Maven surefire, etc.) ----------
export function readJunit(xmlText, suiteCfg, reqPattern) {
  const root = parseXml(xmlText);
  return findAll(root, "testcase").map((tc) => {
    const props = {};
    for (const p of findAll(tc, "property")) {
      const k = p.attrs.name;
      props[k] = props[k] ? `${props[k]},${p.attrs.value ?? ""}` : p.attrs.value ?? "";
    }
    const fail = tc.children.find((c) => c.name === "failure" || c.name === "error");
    const skipped = tc.children.find((c) => c.name === "skipped");
    const classname = tc.attrs.classname || "";
    const name = tc.attrs.name || "(unnamed)";
    const description = props.description || "";
    const status = fail ? "failed" : skipped ? "notrun" : "passed";
    return {
      id: `${classname}::${name}`,
      title: name,
      suite: suiteCfg.name,
      source: "junit",
      type: props.type || typeFor(`${classname} ${name}`, suiteCfg),
      category: props.category || suiteCfg.category || "Functionality",
      persona: props.persona || "",
      requirements: uniq([
        ...String(props.requirements || "").split(","),
        ...extractIds(`${name} ${description}`, reqPattern),
      ]),
      status,
      stub: props.stub === "true" || /\[STUB\]/i.test(name),
      duration: Math.round(parseFloat(tc.attrs.time || "0") * 1000),
      steps: [],
      expected: props.expected || "",
      actual: props.actual || (status === "passed" ? "Passed" : ""),
      description,
      error: fail
        ? `${fail.attrs.message || ""}\n${fail.text || ""}`.trim().slice(0, 4000)
        : skipped
          ? `Skipped: ${skipped.attrs.message || skipped.text || ""}`.trim()
          : "",
      screenshots: [],
      feature: props.feature || "",
      why: "",
      location: classname,
    };
  });
}

// ---------- Playwright JSON reporter ----------
function annotationsOf(test, result) {
  const list = [...(test.annotations || []), ...((result && result.annotations) || [])];
  const seen = new Set();
  const out = [];
  for (const a of list) {
    const key = `${a.type}\u0000${a.description ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(a);
  }
  return out;
}

function flattenSteps(steps) {
  return (steps || [])
    .filter((s) => !/^(Before|After) Hooks$/.test(s.title))
    .map((s) => s.title);
}

function walkSuites(suites, parents, cb) {
  for (const s of suites || []) {
    const chain = s.title ? [...parents, s.title] : parents;
    for (const spec of s.specs || []) cb(spec, chain, s.file);
    walkSuites(s.suites, chain, cb);
  }
}

export function readPlaywright(json, suiteCfg, reqPattern) {
  const tests = [];
  walkSuites(json.suites, [], (spec, chain, file) => {
    for (const t of spec.tests || []) {
      const result = (t.results || [])[t.results.length - 1] || null;
      const ann = annotationsOf(t, result);
      const get = (type) => ann.filter((a) => a.type === type).map((a) => a.description ?? "");
      let status;
      if (!result || t.status === "skipped" || result.status === "skipped") status = "notrun";
      else if (result.status === "passed") status = "passed";
      else status = "failed";
      const annSteps = get("step");
      const resultSteps = flattenSteps(result && result.steps);
      const title = spec.title;
      const allText = [title, ...ann.map((a) => a.description ?? "")].join(" ");
      tests.push({
        id: `${file || chain[0] || ""}::${title}`,
        title,
        suite: suiteCfg.name,
        source: "playwright",
        type: get("type")[0] || typeFor(`${file || ""} ${title}`, suiteCfg),
        category: get("category")[0] || suiteCfg.category || "UI",
        persona: get("persona")[0] || "",
        requirements: uniq([
          ...get("requirements").flatMap((r) => r.split(",").map((x) => x.trim())),
          ...extractIds(allText, reqPattern),
        ]),
        status,
        stub: get("stub").length > 0 || /\[STUB\]/i.test(title),
        duration: result ? result.duration || 0 : 0,
        steps: annSteps.length ? annSteps : resultSteps,
        expected: get("expected")[0] || "",
        actual: get("actual")[0] || (status === "passed" ? "Passed" : ""),
        description: get("title")[0] || "",
        error: result && result.error ? String(result.error.message || result.error).replace(ANSI, "").slice(0, 4000) : "",
        screenshots: ((result && result.attachments) || [])
          .filter((a) => a.path && /^image\//.test(a.contentType || ""))
          .map((a) => ({ path: a.path, caption: a.name })),
        feature: get("feature")[0] || "",
        why: get("why")[0] || "",
        location: file || "",
      });
    }
  });
  const globalErrors = (json.errors || []).map((e) => String(e.message || e).replace(ANSI, ""));
  return { tests, globalErrors };
}
