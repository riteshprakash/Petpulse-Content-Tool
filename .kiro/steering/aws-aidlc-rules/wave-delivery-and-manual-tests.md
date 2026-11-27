# Wave-Based Delivery, Test Reporting & Walkthroughs

**Status**: Standing AI-DLC convention. This file is auto-loaded on every session and layers on top of `core-workflow.md` without replacing it. Where this file adds requirements, they are additive; where any conflict is perceived, `core-workflow.md` and the individual stage rules remain authoritative on process, and this file governs wave structuring, manual-test authoring, the wave gate, and per-wave reporting.

**Applies to**: Every AI-DLC project, in the CONSTRUCTION and OPERATIONS phases, and to the planning done in Workflow Planning and Units Generation.

**Related**: `autonomous-wave-execution.md` (whether the agent waits between waves), `offline-execution-and-blockers.md` (tooling the reports depend on).

---

## 1. Principle: Construction is delivered in waves

**CRITICAL**: Implementation MUST be split into sequential **waves** (also called delivery increments), not built as one undifferentiated pass. A wave is a vertically coherent slice of the system that can be built, verified, and demonstrated before the next wave begins.

### 1.1 Where waves are defined
- **Workflow Planning**: record that wave-based delivery applies, and capture a *proposed* wave outline based on the epics/requirements known so far. Mark it as provisional pending the dependency graph.
- **Units Generation**: this is where waves are **finalized**. Assign every unit of work to exactly one wave, using the unit dependency graph so that a wave never depends on a later wave. Produce a `## Wave Plan` section (or a `wave-plan.md` artifact) mapping units → waves with the dependency rationale.
- **Code Generation**: executes **one wave at a time**. Do not begin a later wave's code until the earlier wave has passed its wave gate (§4).

### 1.2 How to structure waves
- Order waves by dependency: foundational/platform concerns (data model, auth, tenancy, cross-cutting abstractions, audit log) come first; the core value loop next; monetization, and any regulated/high-risk or optional capability, later.
- Each wave should be independently **verifiable end-to-end** at its level — a wave should leave the system in a coherent, testable state.
- Keep high-risk or externally-gated work (e.g. regulated content requiring counsel prerequisites, production payment flows) in its own later wave so it does not block the core build, unless the user explicitly directs otherwise.
- The exact number of waves adapts to the project; there is no fixed count. Small projects may have 2–3; larger ones more.
- Plan for demonstrability: where a wave has user-facing behaviour, include the UI or API surface needed to demonstrate it in the walkthrough (§5.2).

### 1.3 User control
- The wave breakdown is presented to the user as part of Workflow Planning and again (finalized) in Units Generation. Under `autonomous-wave-execution.md` this is a batched update, not a blocking approval.
- The user may re-order, merge, split, or re-scope waves. Record the decision in `audit.md` and reflect it in `aidlc-state.md`.

---

## 2. Principle: Every wave ships executable manual test cases

**CRITICAL**: Each wave MUST be accompanied by a dedicated **manual test-case document** that a non-author can execute unaided. These complement (never replace) automated tests and the PBT extension.

### 2.1 Location and naming
- Author per-wave manual test cases during **Build and Test**, under:
  `aidlc-docs/construction/build-and-test/manual-test-cases/wave-<n>-manual-tests.md`
- Keep shared run instructions (how to start every application) in one file, `running-the-apps.md`, in the same folder, and reference it from each wave file.

### 2.2 Mandatory content of every manual test case
Each test case MUST be written so that **anyone can execute it without asking the author questions**. Every test case includes:

1. **Test Case ID** — stable identifier (e.g. `W1-TC-03`).
2. **Title** — one line describing what is verified.
3. **Traceability** — the story / acceptance criterion / FR-ID(s) it validates.
4. **Preconditions** — exact starting state (account/role, seeded data, feature flags, environment, which URL/screen to start on).
5. **Test data** — the specific inputs to use (concrete values, not "some valid input").
6. **Steps to execute** — **numbered, explicit, click-by-click / command-by-command instructions.** Each step is a single concrete action. No step may assume tribal knowledge. Include exact button/menu/field names, exact commands with arguments, and exact URLs/endpoints where relevant.
7. **Expected result** — the precise, observable outcome for the test as a whole, and per step where a step has a checkable outcome.
8. **Pass/Fail** — a field the executor marks, plus space for actual-result notes.
9. **Cleanup / teardown** — how to reset state after the test, if needed.

### 2.3 Quality bar for steps
- Steps MUST be concrete and self-contained. "Log in and create a workspace" is NOT acceptable. Instead: "1. Go to `/signup`. 2. Enter email `test1@example.com` and password `Test1234!`. 3. Click **Create account**. 4. Open the verification email and click **Verify**. 5. …"
- Prefer steps a QA tester, a stakeholder, or the user themselves could follow on a fresh environment.
- Cover the wave's happy paths AND the important negative/permission/edge cases (especially anything security- or safety-relevant, e.g. "role X must NOT be able to do Y").
- Where a behavior is regulated or safety-critical, the manual test case explicitly verifies the guardrail (e.g. blocked transition, required disclaimer, recorded acknowledgement).
- Every manual test case that can be automated SHOULD also exist as an automated test, so the wave gate (§4) covers it without a human.

---

## 3. Principle: Every wave publishes its test evidence

**CRITICAL**: Each wave MUST publish two reports before the wave is marked complete: a **test report** and a **feature walkthrough**. Both are generated from real executions, never written by hand from memory.

### 3.1 Location and naming
```
aidlc-docs/construction/build-and-test/wave-reports/
  index.html                         # links to every wave's reports, with each wave's top-level status
  wave-<n>/
    test-report.html                 # §5.1 — self-contained (screenshots/images embedded)
    test-report.md                   # same top-level summary in Markdown, for diffs and quick reading
    walkthrough.html                 # §5.2 — self-contained, screenshots embedded
    results.json                     # machine-readable results the reports were built from
```
- The test scripts, report builders, and test fixtures are **application code** and live at the workspace root (for example `e2e/`, `backend/tests/`), never in `aidlc-docs/`. Only the generated reports go in `aidlc-docs/`.
- Reports must be **self-contained** (images embedded as data URIs) so a single file can be opened, attached, or shared.
- Reports are regenerated in full on each re-run of a wave. Record each run's verdict and totals in `audit.md`, so earlier outcomes stay visible after the reports are replaced.

---

## 4. The wave gate

The gate is run by a command, not judged by the agent:

```
node tools/wave-reporting/wave-gate.mjs --wave <n>
```

Exit code **0 (PASS)** is required to complete a wave. **1 (FAIL)** means fix and re-run. **2 (BLOCKED)** means raise a blocker per `offline-execution-and-blockers.md`. **3** is a configuration error to fix. The tooling is installed in Wave 0 (§6). The gate itself checks items 1 and 4 and the "nothing skipped" part of item 6 (not-run tests fail it); the agent remains responsible for the rest, including never weakening a test.

A wave is **complete** only when all of the following are true:

1. All automated tests for the wave and all earlier waves pass (regression included): unit, property-based, integration, API, and UI/E2E where the wave has UI.
2. Extension checks at their configured levels have no unresolved blocking findings.
3. The wave's manual test cases document (§2) is written and up to date.
4. The test report (§5.1) and walkthrough (§5.2) are generated from this run and published (§3.1).
5. Any failure is fixed (with a `requirements.md` changelog entry if behaviour changed) or explicitly deferred to the backlog. Never a silent known-failure.
6. No test was skipped, weakened, or faked to pass, and every stub is user-approved and listed in the report.

**Manual execution**:
- When `autonomous-wave-execution.md` is active, human execution of the manual test cases is **not** a precondition for the next wave. Record their status as "Awaiting human execution" and list them in the report. If a human later reports a failure, handle it as a bug fix per `core-workflow.md` and `requirements-design-tasks-sync.md`.
- When that profile is not active, the wave also requires the manual test cases to be executed and their results recorded before the next wave starts.

Record the gate outcome in `aidlc-state.md` and `audit.md`.

---

## 5. Report contents

### 5.1 Test report (`test-report.html` + `test-report.md`)

**Top-level summary (first screen of the report)**
- Wave number, units, build/commit identifier, environment (surface, OS, browser, runtime versions), run timestamp.
- Overall verdict: **PASS** / **FAIL** / **BLOCKED**.
- Totals: executed, passed, failed, **not run**, **stubbed** — each shown separately; not-run and stubbed are never counted as passed.
- Breakdown by test type (unit, property-based, integration, API, UI/E2E, regression) and by category (UI, UX, functionality, role/security, safety guardrails).
- Requirement coverage: requirement/story IDs in the wave versus IDs with at least one passing test; uncovered IDs listed.
- Persona/role coverage matrix: each user type versus the checks that exercised it, with gaps marked.
- Extension compliance summary (Security, Resiliency, PBT): compliant / non-compliant / N/A / advisory per rule, including PBT seeds used.
- Open defects and backlog items raised by this wave.

**Detailed section (one entry per test case)**
- Test case ID, title, type, category, persona/role.
- Traceability to requirement/story IDs.
- Preconditions and test data.
- Steps performed and expected result.
- Actual result, status, duration, and evidence: screenshot for UI checks; request/response excerpt for API checks; error message and stack trace for failures (with secrets removed).

### 5.2 Walkthrough (`walkthrough.html`)

A guided demonstration of **every feature delivered in the wave**, in the order a user would experience it.
- One section per feature, mapped to its story/requirement IDs.
- For each feature: a short "what it does and why", then numbered steps, each with a **screenshot captured during the run** by Playwright or an equivalent browser-automation tool, and a caption describing what the screenshot shows.
- Include the key negative or guardrail behaviour of each feature (for example a blocked action, a validation error, a role being refused).
- Show each relevant user type where the UI differs by role. If the UI does not yet branch by role, say so and demonstrate role behaviour through the API (next bullet).
- **Waves without a UI** (backend/API-only): demonstrate each feature through the API, using screenshots of the interactive API docs (for example Swagger/OpenAPI UI) taken by the automation tool, plus captured request/response pairs. State in the walkthrough that the wave has no UI.
- Optionally attach a short screen recording or trace per feature if the tool supports it.

**Integrity rules**
- Screenshots must come from the real running application in this run. Never use mock-ups, illustrations, edited images, or screenshots from an earlier wave presented as new.
- If screenshots cannot be captured (for example the browser binary is missing or the environment is offline), the walkthrough is **BLOCKED**, not faked: raise a blocker report per `offline-execution-and-blockers.md` and mark the wave gate as not passed.
- Remove secrets, tokens, and personal data from screenshots and captured payloads before publishing.

---

## 6. Reporting toolchain — install in Wave 0 from the template

**CRITICAL**: The gate command and report builders are installed from a tested template, not written from scratch.

### 6.1 When
- **Units Generation**: create the wave feature map `aidlc-docs/construction/plans/wave-features.json` (every feature of every wave, with requirement IDs and personas). Keep it in sync whenever the wave plan changes.
- **Wave 0 Code Generation**: install the toolchain before any feature code. Wave 0 cannot pass its gate without it.
- **Every wave**: write the walkthrough spec `e2e/walkthrough/wave-<n>.spec.ts` (one test per feature in the map), tag tests with requirement IDs and personas, then run the gate.

### 6.2 How
1. **Copy the template**: `.kiro/templates/wave-reporting/`. Follow its `README.md` install table: the gate goes to `tools/wave-reporting/`, the config to `wave-gate.config.json` at the workspace root, the test helpers next to the tests. Adapt **only** the config (commands, ports, health URLs) and the stack-specific helpers. Do not modify `lib/` per project; fix template bugs in the template.
2. **List the toolchain's needs in dependency clearance** (Node.js 18+, Playwright Test and its browser binary, a JUnit-XML reporter for the backend test runner) before installing.
3. **Prove it works before Wave 0 is done**:
   - `node tools/wave-reporting/wave-gate.mjs --self-test` must print `OK` (it verifies FAIL, PASS and BLOCKED verdicts).
   - Run the real gate for Wave 0 and confirm the reports appear under `wave-reports/wave-0/`.
4. **Ignore scratch output** in version control (`.wave-gate/`, Playwright `test-results*/`); commit the published reports.
5. Write `wave-reports/wave-<n>/inputs/compliance.json` with the wave's extension compliance results so the report shows them.

### 6.3 If the template is missing
Build equivalent tooling to the same contract: the command and options, exit codes, input formats (JUnit XML and Playwright JSON), output file names and folders (§3.1), report contents (§5), and verdict rules (not-run and stubbed never count as passed; every feature needs a walkthrough with screenshots from this run; stale screenshots block). Then tell the user the template should be restored so future projects get the tested version.

---

## 7. State tracking additions
`aidlc-docs/aidlc-state.md` SHOULD carry a `## Wave Plan` section listing each wave, its scope, its status (Not started / In progress / Code complete / Gate passed / Manual tests passed), its verdict and totals, and links to its manual-test document, test report, and walkthrough.

---

## 8. Summary checklist
- [ ] Waves proposed in Workflow Planning, finalized (units → waves) in Units Generation, dependency-ordered.
- [ ] Code Generation executes one wave at a time; the next wave starts only after the wave gate (§4) passes.
- [ ] Each wave has `wave-<n>-manual-tests.md` with fully executable, numbered steps anyone can run.
- [ ] Each manual test case has ID, title, traceability, preconditions, test data, steps, expected result, pass/fail, cleanup.
- [ ] Negative/permission/safety cases covered, not just happy paths.
- [ ] Automated tests (including regression of earlier waves) all pass; nothing skipped, weakened, or faked.
- [ ] Test report published with top-level summary and per-test detail (§5.1).
- [ ] Walkthrough published covering every feature in the wave with real automation screenshots (§5.2).
- [ ] `wave-reports/index.html` updated.
- [ ] Reporting toolchain installed from `.kiro/templates/wave-reporting/` in Wave 0; self-test printed OK.
- [ ] `wave-features.json` lists every feature of the wave; `e2e/walkthrough/wave-<n>.spec.ts` covers each one.
- [ ] `wave-gate.mjs --wave <n>` exited 0 before the wave was marked complete.
- [ ] Wave status, verdict, totals, and report links tracked in `aidlc-state.md` and `audit.md`.
