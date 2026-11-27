# Offline Execution, Dependency Clearance & Blocker Reporting

**Status**: Standing AI-DLC convention. Always included (no front matter, so the default `always` inclusion applies). Layers on top of `core-workflow.md` and `common/error-handling.md` without replacing them. If anything here seems to conflict with those files, they remain authoritative on process; this file governs **environment checks, dependency clearance before development, and how blocked execution is reported**.

**Applies to**: Every project, every phase, and every Kiro client and execution mode listed in section 2. Written for restricted environments (cloud sandboxes, air-gapped or proxied networks) but applies everywhere.

---

## 1. Principle

The agent must never discover a missing dependency halfway through a wave, and must never hide one. Before development, it confirms every dependency with the user. During execution, any blocked step is stopped, reported in a fixed format, and made visible to the user, including when no user is watching the run.

---

## 2. Execution surfaces

The rules in this file apply identically on every surface. What differs is how the file gets loaded and how the agent reaches the user when it must stop.

### 2.1 Surfaces covered

| Surface | Modes covered |
|---|---|
| **Kiro IDE** | Chat in any permission mode (Supervised, Accept file changes, Approve for me), Agent Focus Mode (including parallel sessions and its Spec / Plan / Bug Fix / Quick Spec workflows), spec task execution |
| **Kiro CLI** | Interactive chat, custom agents, `/spec run`, `/goal`, background workflows |
| **Kiro Web (cloud)** | Interactive cloud sessions, Autopilot, Autonomous mode, cloud sessions started from IDE Focus Mode |
| **Sub-agents** | Any sub-agent spawned by the main agent on any surface |

### 2.2 Interactive vs unattended runs

- **Interactive**: a user is present and can answer (IDE chat, Focus Mode sessions you are watching, CLI chat, interactive Web sessions).
- **Unattended**: no user can answer mid-run (Web Autonomous mode, CLI `/spec run`, `/goal`, background workflows, sub-agents, and any Focus Mode or Autopilot session left running on its own).

On an unattended run, the agent cannot wait for an answer, so "stop and ask" becomes **stop and report** (section 7). It never resolves a gate by deciding on the user's behalf.

### 2.3 Making sure this file is loaded (setup notes for the user)

These are one-time setup steps. When the agent detects a surface where loading may not happen automatically, it reminds the user of the relevant step.

- **IDE**: workspace files in `.kiro/steering/` load automatically.
- **CLI, default agent**: workspace steering loads automatically through `.kiro/steering/**/*.md`, which includes subfolders. In CLI V3, `/config steering` shows what a session actually loaded.
- **CLI or IDE with a custom agent** (`.kiro/agents/`): workspace steering is **not** included automatically. Add it to the agent's resources:
  ```json
  { "resources": ["file://.kiro/steering/**/*.md"] }
  ```
- **Kiro Web**: steering is read from the cloned repository, so `.kiro/steering/` (and `.kiro/aws-aidlc-rule-details/`) must be **committed and pushed**. Global `~/.kiro/steering/` is not read on Web; use Cloud Config if personal steering is needed there.
- **Sub-agents**: inherit the main agent's steering, unless the sub-agent is a custom agent that declares its own `file://` resources. In that case, include `file://.kiro/steering/**/*.md` in its resources too.
- **Load limits for `file://` resources**: at most 32 files and 100,000 characters in total; a single file is cut at 50,000 characters. Keep always-loaded steering inside these limits. AI-DLC rule-detail files are read on demand by the agent and should not be loaded as steering resources.

---

## 3. Pre-flight environment check

Run at workflow start (Workspace Detection), at the start of each Construction wave, and at the start of every new session on a surface that has not been checked in this project yet. Use harmless, read-only checks only. Never install, download, or change system configuration as part of the check.

Check and record:
1. **Surface and mode**: which client (IDE, CLI, Web) and whether the run is interactive or unattended (section 2.2).
2. **Network reachability**: general internet, plus each package registry the stack needs (for example PyPI, npm, Maven Central, container registries). Note any proxy or private mirror. On Kiro Web, note the environment's internet-access level.
3. **Runtimes and versions**: language runtimes and package managers the stack needs, with versions.
4. **Pre-installed tools and binaries**: build tools, test runners, browser binaries for E2E testing, database engines, CLIs.
5. **External services**: whether required APIs (LLM providers, OAuth providers, payment gateways, data sources) are reachable and whether credentials are configured. Report only whether a credential is present, never its value.
6. **Local resources**: write access to the workspace, enough disk space for dependencies.

Record the results in `aidlc-docs/aidlc-state.md` under `## Environment Check`, one entry per surface:

```markdown
## Environment Check
### [Surface: IDE / CLI / Web] — [interactive / unattended]
- **Checked at**: [ISO timestamp]
- **Network**: [online / offline / proxied / mirror: <name> / Web access level: <level>]
- **Registries**: [registry: reachable/unreachable, ...]
- **Runtimes**: [name version, ...]
- **Tools/binaries**: [name: present/missing, ...]
- **External services**: [service: reachable/unreachable, credential present yes/no]
- **Constraints**: [anything that limits execution]
```

A clearance recorded on one surface does not carry over to another. A project cleared locally in the IDE must be re-checked the first time it runs on Kiro Web, because the sandbox has its own network and tools.

If the environment is offline or restricted, say so to the user in the same turn it is detected (or in the run report, if unattended).

---

## 4. Dependency clearance gate (before development starts)

**CRITICAL**: Before the first Code Generation step of the project, and before each later wave that introduces new dependencies, the agent MUST ask the user to clear all dependencies. Development does not start until the user confirms.

### 4.1 What the agent presents
Create `aidlc-docs/construction/plans/dependency-clearance.md` listing every dependency the planned work needs, grouped by type:

| Type | Examples |
|---|---|
| Language packages | backend and frontend libraries with versions |
| Dev and test tooling | test runners, property-based testing libraries, linters, E2E frameworks |
| Binaries | browser binaries, database engines, CLIs |
| Runtimes | language and package-manager versions |
| External services | APIs, OAuth providers, payment gateways, data sources |
| Credentials and secrets | name and purpose only, never values |
| Infrastructure | databases, queues, object storage, cloud accounts |

For each dependency, show:
- **Status from the pre-flight check**, per surface: available / missing / unreachable / unknown.
- **Needed by**: which unit, wave, or requirement ID.
- **If not available**: the exact action the user can take (install offline from a wheelhouse or cache, configure a mirror, change the Web internet-access level or allow-list, provide a credential, approve a stub).
- **Fallback if not cleared**: what the agent would do instead (stub, skip, defer), so the user can decide knowingly.

### 4.2 The question
Ask in the question-file format (`common/question-format-guide.md`), one question per uncleared dependency or group:

```markdown
## Question: [Dependency or group]
Status: [missing / unreachable] on [surface]. Needed by: [unit/wave/ID].

A) I will make it available — [exact action]; tell the agent when done

B) Approve a stub or mock for now; log it to the backlog as a known gap

C) Remove or defer the feature that needs it (requirements change — see requirements-design-tasks-sync.md)

X) Other (please describe after [Answer]: tag below)

[Answer]:
```

### 4.3 Rules
- Always include the **wave-reporting toolchain** in the list (see `wave-delivery-and-manual-tests.md` §6): Node.js 18+, Playwright Test and its browser binary, and a JUnit-XML reporter for each backend test runner. Without them no wave can pass its gate.
- This gate is a **hard stop on every surface and in every mode, including Fast-Track, Autopilot, Accept file changes, Approve for me, and Autonomous mode**. No mode clears a dependency on the user's behalf.
- Dependencies the pre-flight check confirmed as available can be listed together and confirmed with one answer.
- On an unattended run, write the question file, report it (section 7), and end the run without starting development.
- Record the final clearance status of every dependency in `aidlc-state.md` and log the user's raw answers in `audit.md`.
- A choice of option C is a requirements change: follow `requirements-design-tasks-sync.md`.

---

## 5. Blocker report (whenever execution is blocked)

When any step cannot complete because of the environment (network, missing package, missing binary, unreachable service, missing credential, permissions), the agent MUST stop that step and produce a blocker report in this format:

```markdown
## ⛔ Blocked: [short description]

- **Surface / mode**: [IDE / CLI / Web] — [interactive / unattended]
- **Blocked step**: [stage / wave / unit / task, with IDs]
- **What is missing**: [exact package, binary, service, credential, or permission]
- **Evidence**: [the command run and the key error line, with secrets removed]
- **Already done**: [what completed before the block]
- **Action needed from you**: [numbered, exact steps, marked HUMAN TASK]
- **Can continue without it**: [work that does not depend on the missing item]
- **Options**:
  A) I'll resolve it — tell me when done
  B) Approve a stub/mock and log it as a known gap
  C) Defer or remove the dependent feature (requirements change)
```

Also:
- Log the block in `audit.md` using the error logging format in `common/error-handling.md`, with severity.
- Mark the affected task in the plan as `Blocked (<date>) — reason`. Do not mark it complete.
- If the same block recurs, do not retry in a loop. Report once, then stop.
- Where the fix is surface-specific, say so in "Action needed". Example for Kiro Web: "Change the environment's internet access to *Common dependencies*, or add `<domain>` to the custom allow-list, then start a new session."

---

## 6. No silent workarounds

- Never replace a real dependency with a stub, mock, fake response, or hard-coded value because of the environment without the user's explicit approval (option B above).
- Never skip, disable, or delete tests because they cannot run. A test that could not run is reported as **not run**, never as passed.
- Every approved stub is logged in `requirements.md` under `## Deferred / Backlog Items` with what was stubbed, why, and what is needed to replace it.
- Test summaries and wave completion messages list stubs and not-run tests separately from passed tests.
- A wave with not-run tests or unapproved stubs cannot be marked "Manual tests passed".
- These rules apply equally to sub-agents. A sub-agent must not stub or skip to finish its task.

---

## 7. Reporting on unattended runs and sub-agents

When the run is unattended (section 2.2), the agent cannot pause for an answer. It must:
1. Stop at the gate or block. Do not start or continue the blocked work, and do not mark it complete.
2. Write the blocker report (or the pending dependency-clearance questions) to `aidlc-docs/blockers.md`, appending a new dated entry each time. Never overwrite earlier entries.
3. Put the blocker report at the top of the run's final output: the session summary, the PR description on Web Autonomous runs, or the task result on `/spec run` and background workflows.
4. Finish only work listed under "Can continue without it", then end the run.
5. On the next interactive session, show any open entries in `blockers.md` before doing anything else, and remove an entry only after the user has resolved or answered it.

**Sub-agents**: a sub-agent that hits a block or an uncleared dependency stops and returns the full blocker report to the main agent as its result. The main agent then handles it as in section 5 (interactive) or this section (unattended). A sub-agent never asks the user directly and never decides a gate itself.

---

## 8. Blocked environment is a hard stop

This file adds one item to the Fast-Track hard stops defined in `core-workflow.md` (do not edit that file; this rule applies alongside it): an execution step blocked by the environment always stops, even under Fast-Track, Autopilot, Accept file changes, Approve for me, or Autonomous mode. The agent keeps doing work that does not need the missing item (design documents, code that does not need the package, documentation), and says clearly which work is waiting.

---

## 9. Offline preparation guidance (offer to the user when offline or restricted)

When the pre-flight check finds an offline or restricted environment, offer the options that fit the surface in the dependency clearance file:
- **Python**: build a wheelhouse on a connected machine (`pip download -r requirements.txt -d wheelhouse/`) and install offline (`pip install --no-index --find-links wheelhouse/ -r requirements.txt`).
- **Node.js**: commit lockfiles; pre-populate an npm cache or vendor packages (`npm ci --offline` against a populated cache).
- **Private registry mirror**: point package managers at an internal mirror (for example a pip index URL or `.npmrc` registry setting) if the organisation has one.
- **Browser and tool binaries**: install E2E browser binaries ahead of time on the image, or point the tool at a pre-installed browser.
- **Container image**: use a base image with runtimes, tools, and dependencies already installed.
- **Kiro Web**: raise the environment's internet-access level (for example *Common dependencies*, which allows the main package registries) or add the needed domains to a custom allow-list. Commit anything the sandbox needs (lockfiles, wheelhouse, steering, rule details) to the repository, since the sandbox starts from a clone.
- **External services**: use local emulators or approved mocks, and keep real integrations behind the existing abstractions so they can be enabled later.

Never commit secrets, credentials, or `.env` files as part of offline preparation.

---

## 10. Checklist

- [ ] Surface and mode identified (IDE / CLI / Web; interactive / unattended).
- [ ] Steering confirmed loadable on that surface (custom agents and sub-agents include `file://.kiro/steering/**/*.md`; Web has steering committed).
- [ ] Pre-flight check run per surface at workflow start, each wave start, and first session on a new surface; recorded in `aidlc-state.md`.
- [ ] Offline or restricted environment reported as soon as detected.
- [ ] `dependency-clearance.md` created listing every dependency, its status per surface, owner unit, and fallback.
- [ ] User cleared all dependencies before the first Code Generation step (and before waves adding new ones); no mode cleared them automatically.
- [ ] Every blocked step produced a blocker report and an `audit.md` entry.
- [ ] Unattended runs: blocker written to `blockers.md` and placed at the top of the run's final output; run ended without marking blocked work complete.
- [ ] Sub-agents returned blockers to the main agent instead of stubbing or deciding.
- [ ] No stub, mock, or skipped test without explicit user approval; approved stubs logged to the backlog.
- [ ] Test summaries separate passed, failed, not-run, and stubbed.
