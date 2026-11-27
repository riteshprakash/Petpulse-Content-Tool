# wave-reporting template

Reusable tooling that runs a wave's verification and publishes the two reports required by `.kiro/steering/aws-aidlc-rules/wave-delivery-and-manual-tests.md`:
- `test-report.html` + `test-report.md` + `results.json` — top-level summary and per-test detail
- `walkthrough.html` — every feature in the wave, with screenshots captured from the running app

It needs **Node.js 18+ only** (no npm packages). It reads standard test-runner output, so it works with any stack that can produce **JUnit XML** or **Playwright JSON**.

---

## Install into a project (done by the agent in Wave 0)

| Copy from template | To project | Notes |
|---|---|---|
| `wave-gate.mjs`, `lib/` | `tools/wave-reporting/` | the gate; do not edit `lib/` per project |
| `config/wave-gate.config.example.json` | `wave-gate.config.json` (workspace root) | adapt commands, ports, health URLs |
| `config/wave-features.example.json` | `aidlc-docs/construction/plans/wave-features.json` | fill from the Units Generation wave plan |
| `playwright/reporting.ts` | next to the Playwright specs (e.g. `e2e/reporting.ts`) | metadata + screenshot helpers |
| `playwright/walkthrough.config.example.ts` | `e2e/walkthrough.config.ts` | separate `outputDir` is required |
| `playwright/walkthrough.example.spec.ts` | `e2e/walkthrough/wave-<n>.spec.ts` | one test per feature |
| `pytest/conftest_reporting.py` | the pytest tests folder as `conftest.py` (merge if one exists) | Python projects only |

Then run the self-test and one real gate run:

```
node tools/wave-reporting/wave-gate.mjs --self-test
node tools/wave-reporting/wave-gate.mjs --wave 0
```

Add the generated scratch folder (`.wave-gate/`) and Playwright output folders (`test-results*/`) to `.gitignore`. Commit the reports under `aidlc-docs/`.

---

## Command contract

```
node tools/wave-reporting/wave-gate.mjs --wave <n> [--config wave-gate.config.json] [--no-start] [--report-only]
node tools/wave-reporting/wave-gate.mjs --self-test
```

| Option | Meaning |
|---|---|
| `--wave <n>` | wave to verify; must exist in the feature map |
| `--config` | config path (default `wave-gate.config.json` in the current folder) |
| `--no-start` | do not start apps (use when they are already running) |
| `--report-only` | rebuild reports from the last raw results without re-running tests |
| `--self-test` | verify FAIL / PASS / BLOCKED logic with bundled data; no apps, no network |

| Exit code | Verdict | Meaning |
|---|---|---|
| 0 | PASS | all tests passed, nothing not-run, every feature demonstrated with fresh screenshots |
| 1 | FAIL | a test failed, a test was not run, or a feature has no walkthrough |
| 2 | BLOCKED | the environment prevented verification (app did not start, a suite produced no results, stale screenshots) |
| 3 | — | usage or configuration error |

What the gate does, in order:
1. Clears `.wave-gate/wave-<n>/` and the previous generated reports for the wave (keeps `inputs/`).
2. Records environment details (OS, Node, commit, and any `environment` commands).
3. Starts each app unless its health URL already responds (then it reuses it), and waits until healthy.
4. Runs every `suites` entry, then the `walkthrough` entry. Each writes one result file.
5. Stops only the apps it started.
6. Builds the reports and updates `wave-reports/index.html`.

## Verdict rules (fixed in `lib/build.mjs`)
- **Not run and stubbed are never counted as passed.** Not-run tests fail the gate.
- **Every feature** in the wave's feature map needs a passing walkthrough test (annotation `feature=<id>`) with at least one screenshot.
- **Screenshots older than the run start are stale** and make the wave BLOCKED. Evidence must come from this run.
- Requirements without a passing test, unapproved-stub reminders, and missing compliance input are **warnings** listed at the top of the report.

## Config reference (`wave-gate.config.json`)

| Key | Purpose |
|---|---|
| `featuresFile` | wave feature map path |
| `outputDir` | where `wave-<n>/` report folders go |
| `rawDir` | scratch folder for raw results and logs |
| `manualTests` | manual test file pattern; `{wave}` is substituted; cases are counted by `W<n>-TC-<k>` IDs |
| `requirementIdPattern` | regex for requirement/story IDs found in test names, docstrings and annotations |
| `environment` | label → command; first output line is shown in the report |
| `apps[]` | `name`, `cwd`, `command`, `healthUrl`, `timeoutSeconds` |
| `suites[]` | `name`, `kind` (`junit`/`playwright`), `cwd`, `command` (use `{resultFile}` for JUnit), `testType`, `category`, `typeRules[]` (`match` regex → `type`) |
| `walkthrough` | one Playwright suite that runs the wave's walkthrough specs |

Playwright suites receive the result path through `PLAYWRIGHT_JSON_OUTPUT_NAME` / `PLAYWRIGHT_JSON_OUTPUT_FILE`; pass `--reporter=json` on the command line.

## Optional per-wave inputs written by the agent
In `wave-reports/wave-<n>/inputs/`:
- `compliance.json` — `[{ "extension": "Security", "rule": "SECURITY-01", "status": "compliant", "note": "" }]`
- `defects.json` — `[{ "id": "BUG-3", "title": "…", "status": "open" }]`

## Tagging tests
- **Playwright**: `meta({ requirements, persona, category, type, expected, actual, stub, steps })` and `evidence(page, caption)` from `reporting.ts`. Walkthrough tests call `feature(id, why, requirements)` and `step(page, caption)`.
- **pytest**: `@pytest.mark.req("FR-1")`, `@pytest.mark.persona(...)`, `@pytest.mark.category(...)`, `@pytest.mark.stub`, or put IDs in the docstring. Run with `-o junit_family=xunit1 --junitxml="{resultFile}"`.

## Other stacks
Point a `junit` suite at any runner that writes JUnit XML:
- Jest: `jest-junit` reporter · Vitest: `--reporter=junit --outputFile={resultFile}`
- Maven/Gradle: surefire/test XML reports · Go: `go test -v 2>&1 | go-junit-report > {resultFile}`
- .NET: `dotnet test --logger "junit;LogFilePath={resultFile}"`

Walkthroughs and UI checks with screenshots require Playwright Test (the Node.js runner), because the gate reads its JSON report.

## Offline use
List Node 18+, Playwright and its browser binary, and the JUnit reporter in the dependency clearance (`offline-execution-and-blockers.md`). If the browser cannot run, the walkthrough suite produces no results and the gate reports **BLOCKED** — it never fabricates screenshots.
