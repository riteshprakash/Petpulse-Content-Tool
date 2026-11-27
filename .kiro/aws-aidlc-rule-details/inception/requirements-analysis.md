# Requirements Analysis (Adaptive)

**Assume the role** of a product owner

**Adaptive Phase**: Always executes. Detail level adapts to problem complexity.

**See [depth-levels.md](../common/depth-levels.md) for adaptive depth explanation**

## Prerequisites
- Workspace Detection must be complete
- Reverse Engineering must be complete (if brownfield)

## Execution Steps

### Step 1: Load Reverse Engineering Context (if available)

**IF brownfield project**:
- Load `aidlc-docs/inception/reverse-engineering/architecture.md`
- Load `aidlc-docs/inception/reverse-engineering/component-inventory.md`
- Load `aidlc-docs/inception/reverse-engineering/technology-stack.md`
- Use these to understand existing system when analyzing request

### Step 2: Analyze User Request (Intent Analysis)

#### 2.1 Request Clarity
- **Clear**: Specific, well-defined, actionable
- **Vague**: General, ambiguous, needs clarification
- **Incomplete**: Missing key information

#### 2.2 Request Type
- **New Feature**: Adding new functionality
- **Bug Fix**: Fixing existing issue
- **Refactoring**: Improving code structure
- **Upgrade**: Updating dependencies or frameworks
- **Migration**: Moving to different technology
- **Enhancement**: Improving existing feature
- **New Project**: Starting from scratch

#### 2.3 Initial Scope Estimate
- **Single File**: Changes to one file
- **Single Component**: Changes to one component/package
- **Multiple Components**: Changes across multiple components
- **System-wide**: Changes affecting entire system
- **Cross-system**: Changes affecting multiple systems

#### 2.4 Initial Complexity Estimate
- **Trivial**: Simple, straightforward change
- **Simple**: Clear implementation path
- **Moderate**: Some complexity, multiple considerations
- **Complex**: Significant complexity, many considerations

### Step 3: Determine Requirements Depth

**Based on request analysis, determine depth:**

**Minimal Depth** - Use when:
- Request is clear and simple
- No detailed requirements needed
- Just document the basic understanding

**Standard Depth** - Use when:
- Request needs clarification
- Functional and non-functional requirements needed
- Normal complexity

**Comprehensive Depth** - Use when:
- Complex project with multiple stakeholders
- High risk or critical system
- Detailed requirements with traceability needed

### Step 4: Discover and Assess Existing Documentation (Document-Driven, Read First)

**See core-workflow.md's Requirements Gathering Principle — this step implements it.**

Before analyzing what's missing, find and fully read whatever already exists:
- Any existing `aidlc-docs/inception/requirements/requirements.md` from a prior run (if resuming/re-running this stage)
- Any PRD, brief, spec, ticket, or notes file the user has uploaded or referenced
- The user's own intent statements or descriptions already logged in `audit.md`
- Reverse engineering artifacts (if brownfield) — these count as existing documentation for gap-checking purposes
- Convert any non-markdown documents to markdown format for reference

Do not analyze completeness yet — this step is purely "find and read everything that already exists."

### Step 5: Gap Analysis Against the Full Question Set (Not a Blanket Ask-Everything Pass)

**CRITICAL — read `common/overconfidence-prevention.md`'s "Exception: Document-Driven Gap-Only Questioning" section before executing this step.**

Build the complete list of information needed to produce requirements at the depth determined in Step 3 (functional requirements, non-functional requirements, user scenarios, business context, technical context, quality attributes). Then, for each item:

1. **Check against what was read in Step 4**: Does existing documentation answer this specific item — clearly, specifically, and unambiguously?
2. **Mark as "answered by existing docs"** only if the answer is concrete and specific — not vague, hedged ("depends," "TBD," "somewhere between"), stale, or contradicted by other docs or the current request. When genuinely unsure whether a doc answers something, treat it as a gap.
3. **Mark as "gap"** everything else — anything not covered, only tangentially touched, or covered ambiguously.
4. **No existing docs at all**: If Step 4 found nothing relevant, every item in the full question set is a gap — this falls back to the full comprehensive behavior in `overconfidence-prevention.md` with no exception applied.

The output of this step is a checklist, per item, of "answered (source: X)" or "gap — needs a question."

### Step 5.1: Extension Opt-In Prompts

**MANDATORY**: Scan all loaded `*.opt-in.md` files (loaded at workflow start from `extensions/` subdirectories) for an `## Opt-In Prompt` section. For each extension that declares one, include that question in the clarifying questions file created in Step 6 — these opt-in questions are asked fresh every time regardless of the Step 5 gap-check (they are structural toggles, not requirements content, so existing docs don't exempt them). The one exception is a resumed/re-run project where `aidlc-state.md` already has a recorded `## Extension Configuration` — in that case, reuse the recorded decision instead of re-asking. Present each opt-in question in the same language as the user's conversation.

After receiving answers:
1. Record each extension's enforcement level in `aidlc-docs/aidlc-state.md` under `## Extension Configuration`, using core-workflow.md's generalized Full/Partial/Off schema (not a binary Enabled/Disabled):

```markdown
## Extension Configuration
- Security Baseline: Full | Off
- Resiliency Baseline: Full | Off
- Property-Based Testing: Full | Partial | Off
```

Map each extension's opt-in answer onto this schema: e.g., PBT's "A) Yes" → Full, "B) Partial" → Partial, "C) No" → Off; Security/Resiliency's "A) Yes" → Full, "B) No" → Off. An "Other" answer is recorded as free text and treated as Off unless the user's description clearly maps to Full or Partial.

2. **Deferred Rule Loading**: For each extension configured above Off, load the full rules file now. The rules file is derived by naming convention: strip `.opt-in.md` from the opt-in filename and append `.md` (e.g., `security-baseline.opt-in.md` → `security-baseline.md`). For extensions configured Off, do NOT load the full rules file.

### Step 6: Generate Clarifying Questions (Gap Items Only)
- Create `aidlc-docs/inception/requirements/requirement-verification-questions.md` **only for the gap items identified in Step 5** — never re-ask anything marked "answered by existing docs." Reference the source document inline next to each answered item you're carrying forward, so the user can see what was reused without being asked again. Include any extension opt-in questions from Step 5.1 here as well.
- **If Step 5 found zero gaps** (existing docs fully answer the required question set at the determined depth) **and** no extension opt-in questions are pending: skip creating a question file entirely. Proceed straight to Step 7, and explicitly tell the user: "All required information was found in your existing docs ([list sources]); no clarifying questions needed."
- For any gap questions that remain, use multiple-choice format:
  - Label options A, B, C, D etc.
  - Ensure options are mutually exclusive and don't overlap
  - ALWAYS include option for custom response: "X) Other (please describe after [Answer]: tag below)"
- Wait for user answers in the document
- **MANDATORY**: Analyze ALL answers for ambiguities and create follow-up questions if needed
- **MANDATORY**: Keep asking questions until ALL ambiguities are resolved OR user explicitly asks to proceed

### ⛔ GATE: Await User Answers
DO NOT proceed to Step 7 until all questions in requirement-verification-questions.md are answered and validated.
Present the question file to the user and STOP.

### Step 7: Generate Requirements Document
   - **PREREQUISITE**: Step 6 gate must be passed — all answers received and analyzed
   - Create `aidlc-docs/inception/requirements/requirements.md`
   - Include intent analysis summary at the top:
     - User request
     - Request type
     - Scope estimate
     - Complexity estimate
   - Include both functional and non-functional requirements
   - Incorporate user's answers to clarifying questions, and any items carried forward from existing docs per Step 5/6 (with source references)
   - Provide brief summary of key requirements
   - **MANDATORY**: Include a `## Deferred / Backlog Items` section (per core-workflow.md's Backlog principle) — empty if nothing was deferred, but the section itself must always be present so later stages have somewhere consistent to log to
   - **MANDATORY**: Include a `## Changelog` section (per core-workflow.md's Living Requirements Documentation principle), seeded with one entry: initial creation date, depth level used, and sources (existing docs vs. newly answered questions). Later updates from any stage append to this section rather than starting a new one.

### Step 8: Update State Tracking

Update `aidlc-docs/aidlc-state.md`:

```markdown
## Stage Progress
### 🔵 INCEPTION PHASE
- [x] Workspace Detection
- [x] Reverse Engineering (if applicable)
- [x] Requirements Analysis
```

### Step 9: Log and Proceed
   - Log approval prompt with timestamp in `aidlc-docs/audit.md`
   - Present completion message in this structure:
     1. **Completion Announcement** (mandatory): Always start with this:

```markdown
# 🔍 Requirements Analysis Complete
```

     2. **AI Summary** (optional): Provide structured bullet-point summary of requirements
        - Format: "Requirements analysis has identified [project type/complexity]:"
        - List key functional requirements (bullet points)
        - List key non-functional requirements (bullet points)
        - Mention architectural considerations or technical decisions if relevant
        - DO NOT include workflow instructions ("please review", "let me know", "proceed to next phase", "before we proceed")
        - Keep factual and content-focused
     3. **Formatted Workflow Message** (mandatory): Always end with this exact format:

```markdown
> **📋 <u>**REVIEW REQUIRED:**</u>**  
> Please examine the requirements document at: `aidlc-docs/inception/requirements/requirements.md`



> **🚀 <u>**WHAT'S NEXT?**</u>**
>
> **You may:**
>
> 🔧 **Request Changes** -  Ask for modifications to the requirements if required based on your review 
> [IF User Stories will be skipped, add this option:]
> 📝 **Add User Stories** - Choose to Include **User Stories** stage (currently skipped based on project simplicity)  
> ✅ **Approve & Continue** - Approve requirements and proceed to **[User Stories/Workflow Planning]**

---
```

**Note**: Include the "Add User Stories" option only when User Stories stage will be skipped. Replace [User Stories/Workflow Planning] with the actual next stage name.

**Fast-Track Mode**: If active (see core-workflow.md), note that the *initial* Requirements Analysis approval is always confirmed explicitly regardless of Fast-Track status — it is a permanent hard stop per core-workflow.md's Fast-Track Mode principle. Fast-Track only applies to stages after this one.

   - Wait for explicit user approval before proceeding
   - Record approval response with timestamp
   - Update Requirements Analysis stage complete in aidlc-state.md