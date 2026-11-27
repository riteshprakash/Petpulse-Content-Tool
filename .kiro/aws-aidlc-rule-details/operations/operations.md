# Operations

**Purpose**: Lightweight deployment planning, secrets handling, and monitoring guidance — scoped for a solo developer, not a full enterprise SRE practice.

**Execute when**: The project has a deployment target and Code Generation produced deployable artifacts.

**Skip when**: Pure library/CLI tool with no deployment step, or the user explicitly declines operations guidance.

**Scope note**: This stage adapts its depth like every other AI-DLC stage (see `common/depth-levels.md`). A simple personal project gets a short deployment checklist; a production-critical project gets fuller coverage. If the Resiliency Baseline and/or Security Baseline extensions are enabled, this stage leans on their answers rather than re-deciding things they already cover — see Step 1.

## Prerequisites
- Build and Test must be complete
- Code Generation artifacts must be available

---

## Step 1: Gap-Check Against Existing Decisions (Read First, Never Re-Decide)

Before asking anything, gather what's already been decided elsewhere:
- **Infrastructure Design artifacts** (if executed): `aidlc-docs/construction/{unit-name}/infrastructure-design/` — deployment environment, compute/storage choices
- **NFR Requirements/tech-stack-decisions.md** (if executed): hosting and runtime choices
- **Resiliency Baseline extension** (if enabled — check `aidlc-state.md`'s `## Extension Configuration`): read the answers already given for CI/CD tooling, rollback mechanism, deployment style, and monitoring/alerting (RESILIENCY-03 through RESILIENCY-07). Do NOT re-ask any of these — reuse them directly in the deployment and monitoring guides.
- **Security Baseline extension** (if enabled): read SECURITY-12's credential management approach — reuse it for the secrets management guide rather than re-deciding.
- **`requirements.md`'s `## Deferred / Backlog Items`**: look for anything marked "deferred to Operations" (most commonly from RESILIENCY-14's "defer DR testing to Operations phase" option). Note which of these fit this stage's lightweight scope and which don't (see Step 6).

Build a checklist of what's still an open gap after this pass — that's the only thing Step 2 asks about.

## Step 2: Generate Context-Appropriate Questions (Gap Items Only, Ask + Recommend)

**MANDATORY — Ask + Recommend** (see core-workflow.md Technical Decision-Making Principle): This stage makes deployment/secrets/monitoring decisions, so every remaining gap question must carry the AI's recommendation inline, in the same format used elsewhere:

```
B) Deploy via the platform's built-in Git-push deployment (Recommended — simplest path for a solo developer, no separate CI/CD tooling to maintain)
```

Only one option per question carries the "(Recommended — ...)" tag; keep the rationale to one short clause. Follows `common/question-format-guide.md` formatting exactly (including "Other" as the last option).

**Question categories to evaluate** (skip any already answered per Step 1's gap-check):
- **Deployment Target** — where does this run (PaaS, VM, container platform, serverless, static host)?
- **Deployment Method** — how does a new version get out (manual steps, Git-push deploy, simple CI pipeline)?
- **Secrets Management** — where do API keys, DB credentials, and tokens live for the deployed environment (platform env vars, a secrets manager, or `.env` file for purely local/personal projects)?
- **Rollback** — if a deployment breaks something, how does the user get back to the last working version? (Skip if Resiliency Baseline already answered this.)
- **Monitoring Baseline** — what does the user want to know is happening after deploy (uptime, error rate, basic logs)? (Skip if Resiliency Baseline already answered this.)
- **Alerting Threshold** — should anything page/notify the user, or is checking a dashboard occasionally acceptable for this project's stakes?

If Step 1 already answered everything relevant (e.g., Resiliency Baseline at Full covers deployment, rollback, and monitoring in depth, and Security Baseline covers secrets), skip creating a question file entirely and say so explicitly to the user.

## Step 3: Collect and Analyze Answers
- Wait for user to complete all `[Answer]:` tags
- Review for vague or ambiguous responses ("depends," "not sure," "standard setup") and add follow-up questions if found
- Do not proceed until ambiguities are resolved

## Step 4: Generate Operations Artifacts

Create `aidlc-docs/operations/deployment-guide.md`:
```markdown
# Deployment Guide

## Deployment Target
[Platform/environment, sourced from Infrastructure Design, Resiliency Baseline, or Step 2 answers]

## Deployment Steps
1. [Build/package step]
2. [Deploy step]
3. [Post-deploy verification step — e.g., hit the health check endpoint]

## Rollback Procedure
[Sourced from Resiliency Baseline's RESILIENCY-04 answer if enabled, otherwise the simplest viable option: redeploy the previous known-good version/tag]
```

Create `aidlc-docs/operations/secrets-management.md`:
```markdown
# Secrets Management

## Where Secrets Live
- **Local development**: `.env` file (MUST be in `.gitignore` — verify before first commit)
- **Deployed environment**: [Platform env vars / secrets manager, per Step 2 answer or Security Baseline SECURITY-12]

## Rules (non-negotiable regardless of project size)
- No secrets, API keys, or credentials committed to source control — ever
- No secrets hardcoded in application code or IaC templates
- Rotate any secret that may have been exposed (committed by mistake, shared in a screenshot, etc.) immediately, don't just remove it going forward

## Secrets Inventory
[List each secret this project needs: name, purpose, where it's stored]
```

Create `aidlc-docs/operations/monitoring-guide.md`:
```markdown
# Monitoring Guide

## What to Watch
- [Uptime/availability — how the user will know if the app is down]
- [Error rate — where errors surface: platform logs, application logs, error tracking tool]
- [Basic performance signal if relevant — response time, job completion]

## How It's Set Up
[Platform's built-in dashboard / simple health-check endpoint / log aggregation — sourced from Resiliency Baseline RESILIENCY-05/06 if enabled, otherwise the simplest viable option for this project's stakes]

## Alerting
[None needed / simple email-on-error / platform default alerts — per Step 2 answer]

## Checking In
Suggested cadence for a solo developer to glance at the above (e.g., "check the dashboard after each deploy, and weekly otherwise" for a low-stakes project; more frequent for anything business-critical).
```

Create `aidlc-docs/operations/operations-summary.md` consolidating the three guides above into one page.

## Step 5: Handle Backlog Items Deferred to Operations

For each `requirements.md` Backlog item marked "deferred to Operations":
- **If it fits this stage's lightweight scope** (e.g., basic monitoring setup, a simple rollback procedure): action it now as part of Steps 2-4, then update the Backlog entry to mark it resolved with a reference to where it's now documented.
- **If it's beyond this stage's scope** (formal DR drills, chaos engineering, compliance audits, multi-region failover testing): leave it in the Backlog, but update the entry to say explicitly "still pending — requires dedicated operations effort beyond this lightweight guide" rather than silently closing it or leaving it looking unaddressed.

## Step 6: Present Completion Message

Present completion message in this structure:
     1. **Completion Announcement** (mandatory): Always start with this:

```markdown
# 🚀 Operations Complete
```

     2. **AI Summary** (optional): Provide structured bullet-point summary
        - Format: "Operations planning has produced the following:"
        - List deployment steps and target (bullet points)
        - List where secrets live and the inventory count
        - List monitoring/alerting setup
        - Note any Backlog items actioned or left pending per Step 5
        - DO NOT include workflow instructions ("please review", "let me know", "before we proceed")
        - Keep factual and content-focused
     3. **Formatted Workflow Message** (mandatory): Always end with this exact format:

```markdown
> **📋 <u>**REVIEW REQUIRED:**</u>**  
> Please examine the operations guides at: `aidlc-docs/operations/`



> **🚀 <u>**WHAT'S NEXT?**</u>**
>
> **You may:**
>
> 🔧 **Request Changes** - Ask for modifications to the operations guides based on your review
> ✅ **Approve & Continue** - Approve operations guides and complete the workflow

---
```

**Fast-Track Mode**: If active (see core-workflow.md), this approval step follows the Fast-Track Mode protocol instead — batched summary, tiered question-file creation, auto-applied recommendation — rather than blocking here.

## Step 7: Wait for Explicit Approval
- Do not proceed until the user explicitly approves the operations guides
- If user requests changes, update the guides and repeat the approval process

## Step 8: Record Approval and Update Progress
- Log approval in `audit.md` with timestamp
- Mark Operations stage complete in `aidlc-state.md`

---

## Critical Rules

- **Never re-decide what an enabled extension already answered**: Resiliency Baseline and Security Baseline take precedence for anything they cover — this stage only fills the remaining lightweight gaps.
- **Living Requirements Documentation**: If setting up deployment or monitoring surfaces a requirement that's new, missing, or different from what's documented in `requirements.md` (e.g., discovering the app needs a scheduled job that wasn't previously scoped), follow core-workflow.md's Living Requirements Documentation principle — update `requirements.md` with a changelog entry.
- **Secrets rules are non-negotiable** regardless of Fast-Track Mode or project simplicity — never skip the secrets management guide, even for a trivial personal project.
- **Stay lightweight**: this stage is not a substitute for the Resiliency Baseline extension. If the user wants full DR strategy, chaos engineering, and formal incident response, point them to enabling that extension during Requirements Analysis rather than trying to build it here.

## Completion Criteria
- Gap-check against existing artifacts and enabled extensions completed
- Remaining gap questions asked (Ask + Recommend) and answered, or explicitly skipped if nothing remained
- `deployment-guide.md`, `secrets-management.md`, `monitoring-guide.md`, and `operations-summary.md` generated
- Backlog items deferred to Operations actioned or explicitly left pending with an updated note
- User has explicitly approved the operations guides
