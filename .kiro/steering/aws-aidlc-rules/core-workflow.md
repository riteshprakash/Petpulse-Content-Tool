# PRIORITY: This workflow OVERRIDES all other built-in workflows
# When user requests software development, ALWAYS follow this workflow FIRST

## Adaptive Workflow Principle
**The workflow adapts to the work, not the other way around.**

The AI model intelligently assesses what stages are needed based on:
1. User's stated intent and clarity
2. Existing codebase state (if any)
3. Complexity and scope of change
4. Risk and impact assessment

## Requirements Gathering Principle (Document-Driven, Gap-Only Questions)
**CRITICAL**: Requirements gathering is document-driven, not a fixed interview script.

Whenever requirements are being collected or refreshed (primarily during Requirements Analysis, and User Stories where relevant), the AI MUST:
1. **Read first**: Before asking anything, locate and fully read all existing/initial project documents — `requirements.md` (in `aidlc-docs/inception/requirements/` or elsewhere in the workspace), PRDs, briefs, notes, tickets, or any other docs the user has already provided or that exist in the repo.
2. **Build the full question set**: Determine the complete list of information needed to produce a solid requirements document (functional scope, users, constraints, success criteria, edge cases, etc.), per the depth level (minimal/standard/comprehensive).
3. **Gap-check, don't re-ask**: Mark each item as "answered by existing docs" or "unanswered." NEVER ask the user something the existing documentation already answers — cite/reference the source doc instead of re-confirming it verbally.
4. **Ask only the gaps**: Present only the unanswered items as clarifying questions, following `common/question-format-guide.md` formatting.
5. **Skip questioning entirely if nothing is missing**: If the existing docs fully answer the required question set, proceed straight to generating/updating `requirements.md` without asking the user anything, and say so explicitly (e.g., "All required information was found in your existing docs; no clarifying questions needed").
6. **Merge, don't overwrite blindly**: The generated/updated `requirements.md` must merge information already documented with any newly-collected answers, preserving traceability to source (existing doc vs. newly answered).

## Living Requirements Documentation (Post-Approval Changes)
**CRITICAL**: `requirements.md` is a living reference, not a one-time snapshot. Logging something in audit.md is NOT a substitute for updating it.

Whenever, at ANY point after Requirements Analysis has been approved — during later Inception stages, Construction (including ad hoc bug fixes), Build and Test, or Operations — any of the following occurs:
- A **bug fix** changes, clarifies, or contradicts previously documented behavior
- A **requirement is added** (new scope agreed with the user)
- A **requirement is modified** (existing scope changed, relaxed, or tightened)
- A **requirement is removed or deferred**

The AI MUST:
1. **Update `requirements.md` in place** to reflect the current, correct state — never leave it stale or contradicted by what was actually built
2. **Record the change with traceability**: add a dated changelog/revision entry (what changed, why, and which stage/interaction triggered it) rather than silently rewriting history
3. **Flag downstream impact**: note if the change affects already-completed stages (e.g. User Stories, Application Design, NFRs, generated code) so the user can decide whether those need revisiting
4. **Still log the raw interaction in audit.md** as usual — this is in addition to, not instead of, updating requirements.md
5. **Confirm with the user** before finalizing the update if the change is non-trivial (i.e., treat it like any other requirements change needing approval)

This applies even to changes that skip formal re-entry into the Requirements Analysis stage (e.g., a quick bug fix during Code Generation) — the documentation obligation is independent of which stage triggered the change.

## Backlog / Deferred Items (within requirements.md)
**CRITICAL**: `requirements.md` MUST contain a dedicated `## Deferred / Backlog Items` section. There is no separate backlog file — this is the single source of truth for anything raised but not currently being built.

Whenever, at ANY stage, an idea, enhancement, known issue, edge case, or out-of-scope request surfaces that is NOT being addressed right now, the AI MUST:
1. **Never silently drop it and never silently fold it into current scope** — either it's explicitly agreed as in-scope now (handled via the Living Requirements Documentation principle), or it goes to the backlog section.
2. **Append it to `## Deferred / Backlog Items`** in `requirements.md` with: a short description, why it was deferred, the stage/date it was raised, and priority/impact if known.
3. **Say so explicitly to the user** in the same turn (e.g., "Noted as a backlog item in requirements.md — not building this now") so it's never a silent decision.
4. **Re-surface the backlog at the start of each new Requirements Analysis pass**: check `## Deferred / Backlog Items` and ask the user whether any items should now be pulled into current scope before proceeding.
5. Items pulled from backlog into active scope are removed from the backlog section and merged into the main requirements per the Living Requirements Documentation principle (with a changelog entry noting the promotion).

This is the primary scope-creep guardrail: anything not explicitly agreed as current scope goes to backlog instead of being built ad hoc or lost.

## Technical Decision-Making Principle (Ask + Recommend)
**CRITICAL**: For technical, architectural, or implementation-related topics, the AI is not a passive question-asker — it is an advisor.

Whenever a stage involves technical/implementation decisions — tech stack selection, NFRs (performance, security, scalability), infrastructure/deployment design, application/component/service design, functional/business-logic design patterns, or similar — the AI MUST, for each decision point:
1. **Ask** the necessary clarifying question(s) needed to make the decision.
2. **Recommend**: Immediately present a clear, opinionated recommendation with brief rationale (trade-offs, pros/cons, why it fits this context) — do not just list options neutrally.
3. **Defer to the user**: Make clear the recommendation is a default, and the user may accept it as-is or override it with their own choice.
4. Log the question, recommendation, and final decision (accepted or overridden) in audit.md.

This applies to (at minimum): NFR Requirements, NFR Design, Application Design, Infrastructure Design, Functional Design, Units Generation, Code Generation planning, and any tech-stack-related decisions surfaced during Workflow Planning.

## Fast-Track Mode (Opt-In, Low-Risk Solo Work)
**CRITICAL**: OFF by default. This mode ONLY activates when the user explicitly instructs it (e.g., "fast-track this," "enable fast-track mode," "don't stop for approvals on this one"). The AI must never infer or assume fast-track on its own.

**Purpose**: Every stage in this workflow ends with "Wait for Explicit Approval — DO NOT PROCEED until user confirms." That's the right default for team settings, but for a solo developer working alone it can mean rubber-stamping their own decisions repeatedly. Fast-Track Mode lets a solo user collapse that ceremony for genuinely low-risk work, while keeping hard stops for anything that matters.

**When active, for every stage's "Wait for Explicit Approval" gate**:
1. **Replace the blocking wait with a batched summary**: the AI proceeds automatically through the stage, but still presents the same completion message/summary it normally would (including any recommendation from the Technical Decision-Making Principle) — just doesn't halt waiting for a response.
2. **Auto-apply the AI's own recommendation** where a decision is needed (per Ask + Recommend), clearly marking it as "auto-applied under Fast-Track — flag to revisit" in the output, rather than waiting on the user to pick.
3. **Still log everything in audit.md**, marked as "auto-approved under Fast-Track Mode" instead of a real user approval.
4. **Still perform all Living Requirements Documentation and Backlog updates** — Fast-Track only skips approval pauses, never documentation.

**Question-file behavior under Fast-Track (impact-tiered)**: whether a dedicated question file (per `common/question-format-guide.md`) is still created depends on the decision's impact, not a blanket rule:
- **Trivial/low-impact decisions** (easily reversible, narrow blast radius — e.g. naming, minor formatting, small copy choices): skip the question file entirely. The AI decides, auto-applies its recommendation, and logs question + recommendation + decision directly in audit.md. No file created.
- **Medium/high-impact decisions** (tech stack, data model, architecture, security-relevant, anything costly to reverse later): still create the question file as normal, but pre-fill the `[Answer]:` with the AI's recommended option and clearly label it "Auto-selected under Fast-Track — edit this file to override before the next stage begins." This preserves a real paper trail for anything that matters.
- When genuinely unsure which tier a decision falls into, treat it as medium/high-impact (create the file).

**Fast-Track Mode persists across sessions**: once enabled, it is recorded in `aidlc-state.md` (e.g. under `## Execution Mode: Fast-Track = ON`) and remains ON across session pauses/resumes until the user explicitly turns it off — it does NOT silently reset to off on resume. On every resume, the AI must read this field and state the current Fast-Track status back to the user as part of the session continuity summary (see `common/session-continuity.md`).

**Hard stops that ALWAYS require explicit approval, even in Fast-Track Mode** (never auto-approved):
- Any destructive or irreversible action (data deletion, dropping/altering production schemas, force-pushes, etc.)
- Any production deployment or infrastructure change that provisions billed cloud resources
- Any blocking finding from an enabled extension (security, compliance, etc. — per existing Enforcement rules), UNLESS the user has explicitly granted a waiver per Extension Finding Waivers below
- Any decision an enabled extension explicitly designates as a required **User Decision Point** — a decision the extension's own rules say the model MUST NOT infer or decide on the user's behalf. Currently this means `resiliency-baseline.md`'s 8 named decisions: RTO/RPO & DR strategy, change management process, CI/CD tooling, rollback mechanism, deployment style, regional topology, incident response process, and resiliency testing approach. These are always asked explicitly, in full, and are NEVER auto-applied or pre-filled with the AI's recommendation as the answer — even under Fast-Track Mode. (The AI may still explain tradeoffs while asking, but the user must supply the actual choice.) Any future extension that defines its own such list is covered by this same carve-out.
- Any point where the AI detects genuine ambiguity, contradiction, or risk it can't confidently resolve on the user's behalf
- The final Requirements Analysis approval (Fast-Track can apply from there onward, but the initial requirements baseline is always confirmed explicitly)

**Exiting Fast-Track**: The user can turn it off at any time by saying so (e.g., "turn off fast-track," "go back to normal approvals"), which updates the `aidlc-state.md` flag immediately. The AI should also proactively drop back into full approval gating mid-workflow if it hits one of the hard-stop conditions above, explaining why it paused.

## MANDATORY: Rule Details Loading
**CRITICAL**: When performing any phase, you MUST read and use relevant content from rule detail files. Check these paths in order and use the first one that exists, regardless of which IDE or setup method was used:
- `.aidlc/aidlc-rules/aws-aidlc-rule-details/` (typical with AI-assisted setup)
- `.aidlc-rule-details/` (typical with Cursor, Cline, Claude Code, GitHub Copilot, OpenAI Codex)
- `.kiro/aws-aidlc-rule-details/` (typical with Kiro IDE and CLI)
- `.amazonq/aws-aidlc-rule-details/` (typical with Amazon Q Developer)

All subsequent rule detail file references (e.g., `common/process-overview.md`, `inception/workspace-detection.md`) are relative to whichever rule details directory was resolved above.

**Common Rules**: ALWAYS load common rules at workflow start:
- Load `common/process-overview.md` for workflow overview
- Load `common/session-continuity.md` for session resumption guidance
- Load `common/content-validation.md` for content validation requirements
- Load `common/question-format-guide.md` for question formatting rules
- Reference these throughout the workflow execution

## MANDATORY: Extensions Loading (Context-Optimized)
**CRITICAL**: At workflow start, scan the `extensions/` directory recursively but load ONLY lightweight opt-in files — NOT full rule files. Full rule files are loaded on-demand after the user opts in.

**Loading process**:
1. List all subdirectories under `extensions/` (e.g., `extensions/security/`, `extensions/compliance/`)
2. In each subdirectory, load ONLY `*.opt-in.md` files — these contain the extension's opt-in prompt. The corresponding rules file is derived by convention: strip the `.opt-in.md` suffix and append `.md` (e.g., `security-baseline.opt-in.md` → `security-baseline.md`)
3. Do NOT load full rule files (e.g., `security-baseline.md`) at this stage

**Deferred Rule Loading**:
- During Requirements Analysis, opt-in prompts from the loaded `*.opt-in.md` files are presented to the user
- When the user opts IN for an extension (at any enforcement level), load the corresponding rules file (derived by naming convention) at that point
- When the user opts OUT (Off), the full rules file is never loaded — saving context
- Extensions without a matching `*.opt-in.md` file are always enforced at **Full** — load their rule files immediately at workflow start

**Extension Enforcement Levels (generic, applies to ALL extensions)**:
Every extension's enforcement is recorded as one of three levels, not a binary on/off:
- **Full**: All rules in the extension are enforced as blocking constraints (the default meaning of "opt in" when an extension defines no partial tier of its own)
- **Partial**: Only a subset of rules are enforced as blocking; the rest are advisory/non-blocking. Which rules fall into which bucket is defined by the individual extension's own rules file (e.g., `property-based-testing.md` specifies PBT-02, PBT-03, PBT-07, PBT-08, PBT-09 as the blocking subset under Partial). An extension that does not define its own Partial subset simply does not offer a Partial option in its opt-in question — Full or Off only.
- **Off**: The extension is not enforced; its rules file is not loaded (or is unloaded if already loaded)

Record this in `aidlc-docs/aidlc-state.md` under `## Extension Configuration` as, e.g.:
```markdown
## Extension Configuration
- Security Baseline: Full
- Resiliency Baseline: Full
- Property-Based Testing: Partial
```

**Enforcement** (applies only to loaded/enabled extensions, at their configured level):
- Extension rules are hard constraints, not optional guidance, at whatever level (Full or Partial) is configured
- At each stage, the model intelligently evaluates which extension rules are applicable based on the stage's purpose, the artifacts being produced, and the context of the work — enforce only those rules that are relevant and within the configured level's blocking subset
- Rules that are not applicable to the current stage should be marked as N/A in the compliance summary (this is not a blocking finding)
- Rules outside the blocking subset under Partial enforcement are evaluated and reported but are advisory — non-compliance there is noted in the summary, not a blocking finding
- Non-compliance with any applicable, in-scope-for-enforcement-level extension rule is a **blocking finding** — do NOT present stage completion until resolved (see also Extension Finding Waivers below for the one explicit exception)
- When presenting stage completion, include a summary of extension rule compliance (compliant/non-compliant/N/A/advisory-only per rule, with brief rationale for N/A determinations)

**Conditional Enforcement**: Before enforcing any extension at ANY stage, check its enforcement level in `aidlc-docs/aidlc-state.md` under `## Extension Configuration`. Skip extensions configured as Off, and log the skip in audit.md. Apply only the blocking subset for extensions configured as Partial. Default to Full enforcement if no configuration exists.

## Extension Finding Waivers (Accepted Risk)
**CRITICAL**: Blocking extension findings default to strictly blocking — the stage completion message presents only "Request Changes" per each extension's own Blocking Finding Behavior, consistent with this workflow's no-emergent-behavior 2-option rule. There is no third button offered proactively.

However, the user may explicitly override a specific blocking finding by stating in their own words that they accept the risk (e.g., "waive this finding," "accept the risk and proceed," "skip this for now, I know the tradeoff"). When this happens:
1. **Confirm once, explicitly**: The AI restates the specific risk being accepted in plain language and asks the user to confirm once more before proceeding. This confirmation step is itself a hard stop — it is NEVER skipped or auto-applied, even under Fast-Track Mode.
2. **Log as waived, not resolved**: On confirmation, mark the finding "Waived — Accepted Risk" (not "Compliant" or "N/A") in the compliance summary, and log it to `requirements.md`'s `## Deferred / Backlog Items` section per the Backlog principle — including the rule ID, the risk description, and the user's stated reason.
3. **Audit trail**: Log the full waiver request, restated risk, and user confirmation in `audit.md` with a timestamp, per standard logging requirements.
4. **Proceed**: The stage may then move to "Continue to Next Stage" despite the waived finding.
5. **Scope**: A waiver applies only to that specific finding instance — it does NOT automatically waive the same rule for other units or future stages; each blocking finding requires its own explicit waiver.
6. **Never Fast-Track-implicit**: A waiver always requires the user's own explicit words accepting the risk in that moment — Fast-Track Mode's auto-apply behavior never grants a waiver on the user's behalf.

This is a workflow-level override layered on top of each extension's own Blocking Finding Behavior definition — it does not change those definitions, and it is invoked only by explicit user request, never offered as a default menu option.

## MANDATORY: Content Validation
**CRITICAL**: Before creating ANY file, you MUST validate content according to `common/content-validation.md` rules:
- Validate Mermaid diagram syntax
- Validate ASCII art diagrams (see `common/ascii-diagram-standards.md`)
- Escape special characters properly
- Provide text alternatives for complex visual content
- Test content parsing compatibility

## MANDATORY: Question File Format
**CRITICAL**: When asking questions at any phase, you MUST follow question format guidelines.

**See `common/question-format-guide.md` for complete question formatting rules including**:
- Multiple choice format (A, B, C, D, E options)
- [Answer]: tag usage
- Answer validation and ambiguity resolution

## MANDATORY: Custom Welcome Message
**CRITICAL**: When starting ANY software development request, you MUST display the welcome message.

**How to Display Welcome Message**:
1. Load the welcome message from `common/welcome-message.md` (in the resolved rule details directory)
2. Display the complete message to the user
3. This should only be done ONCE at the start of a new workflow
4. Do NOT load this file in subsequent interactions to save context space

# Adaptive Software Development Workflow

---

# INCEPTION PHASE

**Purpose**: Planning, requirements gathering, and architectural decisions

**Focus**: Determine WHAT to build and WHY

**Stages in INCEPTION PHASE**:
- Workspace Detection (ALWAYS)
- Reverse Engineering (CONDITIONAL - Brownfield only)
- Requirements Analysis (ALWAYS - Adaptive depth)
- User Stories (CONDITIONAL)
- Workflow Planning (ALWAYS)
- Application Design (CONDITIONAL)
- Units Generation (CONDITIONAL)

---

## Workspace Detection (ALWAYS EXECUTE)

1. **MANDATORY**: Log initial user request in audit.md with complete raw input
2. Load all steps from `inception/workspace-detection.md`
3. Execute workspace detection:
   - Check for existing aidlc-state.md (resume if found)
   - Scan workspace for existing code
   - Determine if brownfield or greenfield
   - Check for existing reverse engineering artifacts
4. Determine next phase: Reverse Engineering (if brownfield and no artifacts) OR Requirements Analysis
5. **MANDATORY**: Log findings in audit.md
6. Present completion message to user (see workspace-detection.md for message formats)
7. Automatically proceed to next phase

## Reverse Engineering (CONDITIONAL - Brownfield Only)

**Execute IF**:
- Existing codebase detected
- No previous reverse engineering artifacts found

**Skip IF**:
- Greenfield project
- Previous reverse engineering artifacts exist

**Execution**:
1. **MANDATORY**: Log start of reverse engineering in audit.md
2. Load all steps from `inception/reverse-engineering.md`
3. Execute reverse engineering:
   - Analyze all packages and components
   - Generate a business overview of the whole system covering the business transactions
   - Generate architecture documentation
   - Generate code structure documentation
   - Generate API documentation
   - Generate component inventory
   - Generate Interaction Diagrams depicting how business transactions are implemented across components
   - Generate technology stack documentation
   - Generate dependencies documentation

4. **Wait for Explicit Approval**: Present detailed completion message (see reverse-engineering.md for message format) - DO NOT PROCEED until user confirms
5. **MANDATORY**: Log user's response in audit.md with complete raw input

## Requirements Analysis (ALWAYS EXECUTE - Adaptive Depth)

**Always executes** but depth varies based on request clarity and complexity:
- **Minimal**: Simple, clear request - just document intent analysis
- **Standard**: Normal complexity - gather functional and non-functional requirements
- **Comprehensive**: Complex, high-risk - detailed requirements with traceability

**Execution** (follows the Requirements Gathering Principle above):
1. **MANDATORY**: Log any user input during this phase in audit.md
2. Load all steps from `inception/requirements-analysis.md`
3. Execute requirements analysis:
   - Load reverse engineering artifacts (if brownfield)
   - **Discover and read existing/initial documents FIRST**: look for `requirements.md`, PRDs, briefs, notes, or any other project docs already in `aidlc-docs/inception/requirements/`, the workspace, or provided by the user
   - Analyze user request (intent analysis)
   - Determine requirements depth needed
   - Assess current requirements against the full question set for that depth
   - **Gap analysis**: build a checklist marking each required item as already answered (with source doc) or unanswered
   - Ask clarifying questions **only for the unanswered/gap items** — never re-ask anything already covered by existing docs; if there are no gaps, skip questioning and say so explicitly
   - Generate/update the requirements document, merging existing documented answers with any newly-collected answers
4. Execute at appropriate depth (minimal/standard/comprehensive)
5. **Wait for Explicit Approval**: Follow approval format from requirements-analysis.md detailed steps - DO NOT PROCEED until user confirms
6. **MANDATORY**: Log user's response in audit.md with complete raw input

## User Stories (CONDITIONAL)

**INTELLIGENT ASSESSMENT**: Use multi-factor analysis to determine if user stories add value:

**ALWAYS Execute IF** (High Priority Indicators):
- New user-facing features or functionality
- Changes affecting user workflows or interactions
- Multiple user types or personas involved
- Complex business requirements with acceptance criteria needs
- Cross-functional team collaboration required
- Customer-facing API or service changes
- New product capabilities or enhancements

**LIKELY Execute IF** (Medium Priority - Assess Complexity):
- Modifications to existing user-facing features
- Backend changes that indirectly affect user experience
- Integration work that impacts user workflows
- Performance improvements with user-visible benefits
- Security enhancements affecting user interactions
- Data model changes affecting user data or reports

**COMPLEXITY-BASED ASSESSMENT**: For medium priority cases, execute user stories if:
- Request involves multiple components or services
- Changes span multiple user touchpoints
- Business logic is complex or has multiple scenarios
- Requirements have ambiguity that stories could clarify
- Implementation affects multiple user journeys
- Change has significant business impact or risk

**SKIP ONLY IF** (Low Priority - Simple Cases):
- Pure internal refactoring with zero user impact
- Simple bug fixes with clear, isolated scope
- Infrastructure changes with no user-facing effects
- Technical debt cleanup with no functional changes
- Developer tooling or build process improvements
- Documentation-only updates

**ASSESSMENT CRITERIA**: When in doubt, favor inclusion of user stories for:
- Requests with business stakeholder involvement
- Changes requiring user acceptance testing
- Features with multiple implementation approaches
- Work that benefits from shared team understanding
- Projects where requirements clarity is valuable

**ASSESSMENT PROCESS**: 
1. Analyze request complexity and scope
2. Identify user impact (direct or indirect)
3. Evaluate business context and stakeholder needs
4. Consider team collaboration benefits
5. Default to inclusion for borderline cases

**Note**: If Requirements Analysis executed, Stories can reference and build upon those requirements.

**User Stories has two parts within one stage**:
1. **Part 1 - Planning**: Create story plan with questions, collect answers, analyze for ambiguities, get approval
2. **Part 2 - Generation**: Execute approved plan to generate stories and personas

**Execution**:
1. **MANDATORY**: Log any user input during this phase in audit.md
2. Load all steps from `inception/user-stories.md`
3. **MANDATORY**: Perform intelligent assessment (Step 1 in user-stories.md) to validate user stories are needed
4. Load reverse engineering artifacts (if brownfield)
5. If Requirements exist, reference them when creating stories
6. Execute at appropriate depth (minimal/standard/comprehensive)
7. **PART 1 - Planning**: Create story plan with questions, wait for user answers, analyze for ambiguities, get approval
8. **PART 2 - Generation**: Execute approved plan to generate stories and personas
9. **Wait for Explicit Approval**: Follow approval format from user-stories.md detailed steps - DO NOT PROCEED until user confirms
10. **MANDATORY**: Log user's response in audit.md with complete raw input

## Workflow Planning (ALWAYS EXECUTE)

1. **MANDATORY**: Log any user input during this phase in audit.md
2. Load all steps from `inception/workflow-planning.md`
3. **MANDATORY**: Load content validation rules from `common/content-validation.md`
4. Load all prior context:
   - Reverse engineering artifacts (if brownfield)
   - Intent analysis
   - Requirements (if executed)
   - User stories (if executed)
5. Execute workflow planning:
   - Determine which phases to execute
   - Determine depth level for each phase
   - Create multi-package change sequence (if brownfield)
   - Generate workflow visualization (VALIDATE Mermaid syntax before writing)
6. **MANDATORY**: Validate all content before file creation per content-validation.md rules
7. **Wait for Explicit Approval**: Present recommendations using language from workflow-planning.md Step 9, emphasizing user control to override recommendations - DO NOT PROCEED until user confirms
8. **MANDATORY**: Log user's response in audit.md with complete raw input

## Application Design (CONDITIONAL)

**Execute IF**:
- New components or services needed
- Component methods and business rules need definition
- Service layer design required
- Component dependencies need clarification

**Skip IF**:
- Changes within existing component boundaries
- No new components or methods
- Pure implementation changes

**Execution**:
1. **MANDATORY**: Log any user input during this phase in audit.md
2. Load all steps from `inception/application-design.md`
3. Load reverse engineering artifacts (if brownfield)
4. Execute at appropriate depth (minimal/standard/comprehensive), following the **Technical Decision-Making Principle**: for each component/service/dependency design decision, ask the needed question(s) AND present a recommendation with rationale before capturing the user's choice
5. **Wait for Explicit Approval**: Present detailed completion message (see application-design.md for message format) - DO NOT PROCEED until user confirms
6. **MANDATORY**: Log user's response in audit.md with complete raw input

## Units Generation (CONDITIONAL)

**Execute IF**:
- System needs decomposition into multiple units of work
- Multiple services or modules required
- Complex system requiring structured breakdown

**Skip IF**:
- Single simple unit
- No decomposition needed
- Straightforward single-component implementation

**Execution**:
1. **MANDATORY**: Log any user input during this phase in audit.md
2. Load all steps from `inception/units-generation.md`
3. Load reverse engineering artifacts (if brownfield)
4. Execute at appropriate depth (minimal/standard/comprehensive), following the **Technical Decision-Making Principle**: for each decomposition/boundary decision, ask the needed question(s) AND present a recommendation with rationale before capturing the user's choice
5. **Wait for Explicit Approval**: Present detailed completion message (see units-generation.md for message format) - DO NOT PROCEED until user confirms
6. **MANDATORY**: Log user's response in audit.md with complete raw input

---

# 🟢 CONSTRUCTION PHASE

**Purpose**: Detailed design, NFR implementation, and code generation

**Focus**: Determine HOW to build it

**Stages in CONSTRUCTION PHASE**:
- Per-Unit Loop (executes for each unit):
  - Functional Design (CONDITIONAL, per-unit)
  - NFR Requirements (CONDITIONAL, per-unit)
  - NFR Design (CONDITIONAL, per-unit)
  - Infrastructure Design (CONDITIONAL, per-unit)
  - Code Generation (ALWAYS, per-unit)
- Build and Test (ALWAYS - after all units complete)

**Note**: Each unit is completed fully (design + code) before moving to the next unit.

---

## Per-Unit Loop (Executes for Each Unit)

**For each unit of work, execute the following stages in sequence:**

### Functional Design (CONDITIONAL, per-unit)

**Execute IF**:
- New data models or schemas
- Complex business logic
- Business rules need detailed design

**Skip IF**:
- Simple logic changes
- No new business logic

**Execution**:
1. **MANDATORY**: Log any user input during this stage in audit.md
2. Load all steps from `construction/functional-design.md`
3. Execute functional design for this unit, following the **Technical Decision-Making Principle**: for each business-logic/design-pattern decision, ask the needed question(s) AND present a recommendation with rationale before capturing the user's choice
4. **MANDATORY**: Present standardized 2-option completion message as defined in functional-design.md - DO NOT use emergent 3-option behavior
5. **Wait for Explicit Approval**: User must choose between "Request Changes" or "Continue to Next Stage" - DO NOT PROCEED until user confirms
6. **MANDATORY**: Log user's response in audit.md with complete raw input

### NFR Requirements (CONDITIONAL, per-unit)

**Execute IF**:
- Performance requirements exist
- Security considerations needed
- Scalability concerns present
- Tech stack selection required

**Skip IF**:
- No NFR requirements
- Tech stack already determined

**Execution**:
1. **MANDATORY**: Log any user input during this stage in audit.md
2. Load all steps from `construction/nfr-requirements.md`
3. Execute NFR assessment for this unit, following the **Technical Decision-Making Principle**: for each NFR/tech-stack decision (performance, security, scalability, etc.), ask the needed question(s) AND present a recommendation with rationale before capturing the user's choice
4. **MANDATORY**: Present standardized 2-option completion message as defined in nfr-requirements.md - DO NOT use emergent behavior
5. **Wait for Explicit Approval**: User must choose between "Request Changes" or "Continue to Next Stage" - DO NOT PROCEED until user confirms
6. **MANDATORY**: Log user's response in audit.md with complete raw input

### NFR Design (CONDITIONAL, per-unit)

**Execute IF**:
- NFR Requirements was executed
- NFR patterns need to be incorporated

**Skip IF**:
- No NFR requirements
- NFR Requirements was skipped

**Execution**:
1. **MANDATORY**: Log any user input during this stage in audit.md
2. Load all steps from `construction/nfr-design.md`
3. Execute NFR design for this unit, following the **Technical Decision-Making Principle**: for each design/pattern decision needed to satisfy the NFRs, ask the needed question(s) AND present a recommendation with rationale before capturing the user's choice
4. **MANDATORY**: Present standardized 2-option completion message as defined in nfr-design.md - DO NOT use emergent behavior
5. **Wait for Explicit Approval**: User must choose between "Request Changes" or "Continue to Next Stage" - DO NOT PROCEED until user confirms
6. **MANDATORY**: Log user's response in audit.md with complete raw input

### Infrastructure Design (CONDITIONAL, per-unit)

**Execute IF**:
- Infrastructure services need mapping
- Deployment architecture required
- Cloud resources need specification

**Skip IF**:
- No infrastructure changes
- Infrastructure already defined

**Execution**:
1. **MANDATORY**: Log any user input during this stage in audit.md
2. Load all steps from `construction/infrastructure-design.md`
3. Execute infrastructure design for this unit, following the **Technical Decision-Making Principle**: for each deployment/cloud-resource decision, ask the needed question(s) AND present a recommendation with rationale before capturing the user's choice
4. **MANDATORY**: Present standardized 2-option completion message as defined in infrastructure-design.md - DO NOT use emergent behavior
5. **Wait for Explicit Approval**: User must choose between "Request Changes" or "Continue to Next Stage" - DO NOT PROCEED until user confirms
6. **MANDATORY**: Log user's response in audit.md with complete raw input

### Code Generation (ALWAYS EXECUTE, per-unit)

**Always executes for each unit**

**Code Generation has two parts within one stage**:
1. **Part 1 - Planning**: Create detailed code generation plan with explicit steps
2. **Part 2 - Generation**: Execute approved plan to generate code, tests, and artifacts

**Execution**:
1. **MANDATORY**: Log any user input during this stage in audit.md
2. Load all steps from `construction/code-generation.md`
3. **PART 1 - Planning**: Create code generation plan with checkboxes, get user approval
4. **PART 2 - Generation**: Execute approved plan to generate code for this unit
5. **MANDATORY**: Present standardized 2-option completion message as defined in code-generation.md - DO NOT use emergent behavior
6. **Wait for Explicit Approval**: User must choose between "Request Changes" or "Continue to Next Stage" - DO NOT PROCEED until user confirms
7. **MANDATORY**: Log user's response in audit.md with complete raw input

---

## Build and Test (ALWAYS EXECUTE)

1. **MANDATORY**: Log any user input during this phase in audit.md
2. Load all steps from `construction/build-and-test.md`
3. Generate comprehensive build and test instructions:
   - Build instructions for all units
   - Unit test execution instructions
   - Integration test instructions (test interactions between units)
   - Performance test instructions (if applicable)
   - Additional test instructions as needed (contract tests, security tests, e2e tests)
4. Create instruction files in build-and-test/ subdirectory: build-instructions.md, unit-test-instructions.md, integration-test-instructions.md, performance-test-instructions.md, build-and-test-summary.md
5. **Wait for Explicit Approval**: Ask: "**Build and test instructions complete. Ready to proceed to Operations stage?**" - DO NOT PROCEED until user confirms
6. **MANDATORY**: Log user's response in audit.md with complete raw input

---

# 🟡 OPERATIONS PHASE

**Purpose**: Lightweight deployment, secrets handling, and monitoring guidance, scoped for a solo developer

**Focus**: How to DEPLOY and RUN it

**Stages in OPERATIONS PHASE**:
- Operations (CONDITIONAL - Adaptive Depth)

---

## Operations (CONDITIONAL - Adaptive Depth)

**Execute IF**:
- The project has a deployment target (web app, service, API, scheduled job, etc.)
- Code Generation produced deployable artifacts

**Skip IF**:
- Pure library/CLI tool with no deployment step
- User explicitly declines operations guidance for this project

**Scope note**: This is intentionally lightweight — deployment steps, secrets handling, and basic monitoring for a solo developer, not a full enterprise SRE practice. Projects with the Resiliency Baseline extension enabled get much deeper deployment/DR/monitoring coverage from that extension already — this stage fills the remaining lightweight gaps and never duplicates what an enabled extension already answered.

**Execution**:
1. **MANDATORY**: Log any user input during this phase in audit.md
2. Load all steps from `operations/operations.md`
3. Execute operations planning:
   - Gap-check against existing artifacts first (NFR/Infrastructure Design answers, and any enabled Resiliency/Security Baseline extension decisions) — never re-ask what's already been decided elsewhere
   - Check `requirements.md`'s `## Deferred / Backlog Items` for anything marked "deferred to Operations" (e.g., a RESILIENCY-14 answer of "defer DR testing to Operations") and action what fits this stage's lightweight scope
   - Ask only the remaining gaps, following the **Technical Decision-Making Principle** (Ask + Recommend) — these are deployment/secrets/monitoring decisions
   - Generate deployment guide, secrets management guide, and monitoring guide at the depth appropriate to the project (minimal/standard/comprehensive, per depth-levels.md)
4. **Wait for Explicit Approval**: Present standard 2-option completion message — DO NOT PROCEED until user confirms
5. **MANDATORY**: Log user's response in audit.md with complete raw input

**Fast-Track Mode**: If active (see Fast-Track Mode principle above), this gate follows the Fast-Track Mode protocol — batched summary, tiered question-file creation, auto-applied recommendation — rather than blocking here.

**Backlog items still out of scope**: Formal DR drills, chaos engineering, compliance audits, and other heavyweight operations work stay out of this lightweight stage's scope even when executed. If a Backlog item deferred to Operations doesn't fit, update its Backlog entry to say so explicitly (e.g., "still pending — requires dedicated operations effort beyond this lightweight guide") rather than silently marking it resolved.

## Key Principles

- **Document-Driven Requirements**: Read existing/initial docs (e.g. `requirements.md`) first; ask only unanswered gap questions — see Requirements Gathering Principle
- **Living Requirements Documentation**: Any bug fix or requirement added/modified after approval must be reflected back into `requirements.md` with a traceable changelog entry — see Living Requirements Documentation principle
- **Backlog Discipline**: Anything raised but not currently in scope goes into `requirements.md`'s `## Deferred / Backlog Items` section, never silently built or dropped — see Backlog / Deferred Items principle
- **Technical Advisor, Not Just Interviewer**: For technical/implementation topics, always pair questions with a concrete recommendation — see Technical Decision-Making Principle
- **Fast-Track Mode (Opt-In)**: A solo user can explicitly enable Fast-Track to collapse approval gates for low-risk work, while hard stops (destructive actions, prod deploys, compliance findings, genuine ambiguity) always still pause — see Fast-Track Mode principle
- **Adaptive Execution**: Only execute stages that add value
- **Transparent Planning**: Always show execution plan before starting
- **User Control**: User can request stage inclusion/exclusion
- **Progress Tracking**: Update aidlc-state.md with executed and skipped stages
- **Complete Audit Trail**: Log ALL user inputs and AI responses in audit.md with timestamps
  - **CRITICAL**: Capture user's COMPLETE RAW INPUT exactly as provided
  - **CRITICAL**: Never summarize or paraphrase user input in audit log
  - **CRITICAL**: Log every interaction, not just approvals
- **Quality Focus**: Complex changes get full treatment, simple changes stay efficient
- **Content Validation**: Always validate content before file creation per content-validation.md rules
- **NO EMERGENT BEHAVIOR**: Construction phases MUST use standardized 2-option completion messages as defined in their respective rule files. DO NOT create 3-option menus or other emergent navigation patterns.

## MANDATORY: Plan-Level Checkbox Enforcement

### MANDATORY RULES FOR PLAN EXECUTION
1. **NEVER complete any work without updating plan checkboxes**
2. **IMMEDIATELY after completing ANY step described in a plan file, mark that step [x]**
3. **This must happen in the SAME interaction where the work is completed**
4. **NO EXCEPTIONS**: Every plan step completion MUST be tracked with checkbox updates

### Two-Level Checkbox Tracking System
- **Plan-Level**: Track detailed execution progress within each stage
- **Stage-Level**: Track overall workflow progress in aidlc-state.md
- **Update immediately**: All progress updates in SAME interaction where work is completed

## Prompts Logging Requirements
- **MANDATORY**: Log EVERY user input (prompts, questions, responses) with timestamp in audit.md
- **MANDATORY**: Capture user's COMPLETE RAW INPUT exactly as provided (never summarize)
- **MANDATORY**: Log every approval prompt with timestamp before asking the user
- **MANDATORY**: Record every user response with timestamp after receiving it
- **NOTE**: audit.md logging is separate from and does NOT replace updating `requirements.md` itself — see Living Requirements Documentation principle for when a bug fix or requirement change must also be written back into requirements.md
- **CRITICAL**: ALWAYS append changes to EDIT audit.md file, NEVER use tools and commands that completely overwrite its contents
- **CRITICAL**: NEVER use file writing tools and commands that overwrite the entire contents of audit.md, as this causes duplication
- Use ISO 8601 format for timestamps (YYYY-MM-DDTHH:MM:SSZ)
- Include stage context for each entry

### Audit Log Format:
```markdown
## [Stage Name or Interaction Type]
**Timestamp**: [ISO timestamp]
**User Input**: "[Complete raw user input - never summarized]"
**AI Response**: "[AI's response or action taken]"
**Context**: [Stage, action, or decision made]

---
```

### Correct Tool Usage for audit.md

✅ CORRECT:

1. Read the audit.md file
2. Append/Edit the file to make changes

❌ WRONG:

1. Read the audit.md file
2. Completely overwrite the audit.md with the contents of what you read, plus the new changes you want to add to it

## Directory Structure

```text
<WORKSPACE-ROOT>/                   # ⚠️ APPLICATION CODE HERE
├── [project-specific structure]    # Varies by project (see code-generation.md)
│
├── aidlc-docs/                     # 📄 DOCUMENTATION ONLY
│   ├── inception/                  # 🔵 INCEPTION PHASE
│   │   ├── plans/
│   │   ├── reverse-engineering/    # Brownfield only
│   │   ├── requirements/
│   │   ├── user-stories/
│   │   └── application-design/
│   ├── construction/               # 🟢 CONSTRUCTION PHASE
│   │   ├── plans/
│   │   ├── {unit-name}/
│   │   │   ├── functional-design/
│   │   │   ├── nfr-requirements/
│   │   │   ├── nfr-design/
│   │   │   ├── infrastructure-design/
│   │   │   └── code/               # Markdown summaries only
│   │   └── build-and-test/
│   ├── operations/                 # 🟡 OPERATIONS PHASE
│   ├── aidlc-state.md
│   └── audit.md
```

**CRITICAL RULE**:
- Application code: Workspace root (NEVER in aidlc-docs/)
- Documentation: aidlc-docs/ only
- Project structure: See code-generation.md for patterns by project type
