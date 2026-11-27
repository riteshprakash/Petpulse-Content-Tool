# Autonomous Wave Execution Profile

**Status**: Standing AI-DLC convention, always included. It is the user's **explicit, standing instruction** to run Fast-Track Mode as defined in `core-workflow.md` ("Fast-Track Mode (Opt-In, Low-Risk Solo Work)"). Because the user wrote it in advance, the agent does not have to infer or wait for a chat instruction to enable Fast-Track. It does not edit `core-workflow.md`; it applies alongside it.

**To turn it off**: say "turn off fast-track" or "go back to normal approvals" in chat (recorded in `aidlc-state.md`), or delete this file from the project.

---

## 1. What the agent does

1. At workflow start (or on resume), set `## Execution Mode: Fast-Track = ON (autonomous wave profile)` in `aidlc-docs/aidlc-state.md`, and tell the user in one line that the autonomous profile is active.
2. Proceed through stages and **wave after wave** without waiting for routine stage approvals. Present the normal stage summaries as batched updates, auto-apply the agent's own recommendations, and mark them "auto-applied under Fast-Track — flag to revisit".
3. Advance to the next wave as soon as the current wave passes its **automated wave gate** (see `wave-delivery-and-manual-tests.md` §4). Do not wait for the user to run manual test cases.
4. Log every auto-approval in `aidlc-docs/audit.md` as "auto-approved under Fast-Track (autonomous wave profile)".
5. Keep every AI-DLC obligation: plan checkboxes, stage artifacts, extension compliance (Security, Resiliency, PBT at their configured levels), living requirements, backlog, audit trail, and the per-wave reports.

---

## 2. When the agent still stops and waits

The user asked to be stopped only for critical requirement clarifications. The agent therefore waits for the user on:

1. **Requirements clarifications** — any requirement that is missing, ambiguous, or contradictory, and any requirement change (handled with `requirements-design-tasks-sync.md`). The initial Requirements Analysis approval is always explicit.

The following safety stops stay in force because `core-workflow.md` marks them as never auto-approvable. The user cannot be asked less often than these require:

2. Destructive or irreversible actions (data deletion, schema drops, force-pushes).
3. Production deployments and provisioning of billed cloud resources.
4. Blocking findings from enabled extensions (unless the user explicitly waives a specific finding).
5. Extension-defined user decision points (for example the Resiliency Baseline's 8 decisions: RTO/RPO and DR, change management, CI/CD, rollback, deployment style, regional topology, incident response, resiliency testing).
6. Dependency clearance before development and any execution blocked by the environment (`offline-execution-and-blockers.md`).

**Batch the stops.** Gather all open questions of these kinds into one question file per pause, so the user answers once instead of being interrupted repeatedly. Where possible, ask the Resiliency decision points and dependency clearance once, at project level, before Wave 0.

On unattended runs (Web Autonomous mode, CLI `/spec run`, background workflows, sub-agents), "wait" means: stop, record the question in `aidlc-docs/blockers.md`, put it at the top of the run output, and end the run (per `offline-execution-and-blockers.md` §7).

---

## 3. Quality guardrails for running unattended

Autonomy raises the risk of "passing" by weakening checks. The agent must never:
- Delete, skip, disable, or loosen a test or assertion to make a wave gate pass.
- Mark a test as passed when it was not run, or count a stub as real coverage.
- Lower a PBT, Security, or Resiliency rule's enforcement level on its own.
- Carry a known failure into the next wave without fixing it or logging it to the backlog per `core-workflow.md`.

If a wave cannot pass its gate after fixing what is in scope, stop and report it as a blocker instead of moving on.

---

## 4. Checklist
- [ ] Profile recorded as active in `aidlc-state.md`; user told once.
- [ ] Routine approvals auto-applied and logged; recommendations flagged to revisit.
- [ ] Next wave started only after the automated wave gate passed and reports were published.
- [ ] Waited only for requirement clarifications and the safety stops in §2; questions batched.
- [ ] No tests weakened, skipped, or faked to pass a gate.
