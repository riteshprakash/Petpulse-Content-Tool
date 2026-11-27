# Requirements Verification Questions - PetPulse

**Source read**: `PetPulse_PRD v1.0.md` (the file name says v1.0, but its header and history say document version 1.5, including the Appendix A Scraping SOP approved in v1.5). I am treating the v1.5 content as authoritative.

**How to answer**: put the letter of your choice after each `[Answer]:` tag. If no option fits, choose the last option (Other) and describe what you want. Where I give a recommendation, it is a default you can accept or override.

**Depth**: Comprehensive (many external integrations, LLM generation, pet-health safety, legal/compliance risk).

---

## Already answered by the PRD (not re-asked)

These items are carried forward into `requirements.md` as written in the PRD:

- **Users and access**: one internal team (~5-20 users), single shared workspace, same permissions for everyone, optional Health Reviewer flag (PRD Section 4).
- **Pets, pillars and balancing rules**: Dog/Cat/Bird, configuration-driven list, P1-P6 pillars, 40% pillar cap, P6 share 20-35% and 2-4 Top 10 slots (PRD Sections 6, 7.1).
- **Sources and tiers**: X, Instagram, Facebook (three switchable tiers), Reddit, YouTube, RSS/blogs, Google Trends (India) as a signal only (PRD Section 7.2).
- **Quick Add URL**: hybrid extraction order, manual fallback, no cap on Manual Picks, pinned to top (FR-2.12 to FR-2.19).
- **Scoring**: nine factors, Balanced formula and weights, presets, safety gate (<50 excluded, 50-69 flagged), Google Trends fallback weighting (PRD Section 7.3).
- **Daily Brief, Explore More, 3-day queue, smart rollovers, 48-hour expiry, discard/restore** (PRD Sections 7.3.4, 7.11).
- **Formats, templates and generation pipeline**: one-prompt generation, rules-based validation, no LLM-as-judge in Phase 1 (PRD Sections 7.4, 7.5, 9).
- **Attribution, safety and India localisation rules** (PRD Sections 7.6, 7.8, 7.12).
- **Exports**: Markdown only plus plain-text Copy for Instagram / Copy for X; JSON is internal only (FR-9.5, FR-5.12).
- **NFRs**: run success >= 99% of days, run < 30 min, dashboard < 2 s, Quick Add < 15 s, draft < 1 min (text) / < 2 min (video script), DPDP Act 2023, secrets in a secrets manager (PRD Sections 9.7, 11).
- **Data model and high-level architecture**: single web app with background jobs, one relational database with a vector extension (PRD Sections 12, 13).
- **Section 18 open questions**: the PRD's stated current assumptions are used (Hinglish off by default, India-wide focus, diversity rule kept, Hindi first later, no "never cover" topics in Phase 1, Suggested Picks only added after acceptance). X API budget stays a Phase 0 business decision.

**Platform fact I will apply (not a question)**: Instagram has capped hashtags at 5 per post or Reel since December 2025 ([Social Media Today via MSN](https://www.msn.com/en-in/technology/general/now-you-can-t-use-more-than-5-hashtags-on-instagram-reels-explore-no-longer-work/ar-AA1SEeGP), [postnext.io](https://postnext.io/blog/instagram-hashtag-limit/)). The PRD's FR-5.11 hashtag-count rule will default to 5 for Instagram, stored as a configurable limit. Tell me if you want a different default.

---

## Part A - Scope and contradictions

## Question 1
Which release scope should this AI-DLC build cover? The PRD's phases conflict with some "Must" priorities: Bird is a Must in FR-1.1 but Phase 1 covers only Dogs + Cats; carousels and narration transcripts are Must in FR-4.2 but listed under Phase 2.

A) Phase 1 MVP only, exactly as the release plan says (Dogs + Cats; no carousels, transcripts, notifications, suggested picks, clustering or LLM-as-judge). Bird stays in config but disabled. **(Recommended: smallest coherent release; the configuration-driven pet list means Bird can be switched on later.)**

B) Phase 1 MVP plus the cheap Phase 2 items that the PRD already marks as Must: Bird, carousels and narration transcripts (still no clustering, LLM-as-judge, notifications or suggested picks)

C) Phase 1 and Phase 2 together (adds Birds, carousels, transcripts, topic clustering, LLM-as-judge with auto-retry, brand-voice learning loop, notifications, suggested picks)

D) All of Stage 1 (Phases 1 to 3, including Hindi, A/B variants and the health-reviewer workflow)

E) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
`robots.txt` handling is contradictory. FR-2.3 says web and blog crawling "shall respect robots.txt", but Appendix A.4 says the team "decides per platform whether to follow it" for Tier 3 scrapers. Which rule applies?

A) Always respect `robots.txt` everywhere: blogs, Tier 3 scrapers and Quick Add page fetches. If `robots.txt` disallows a page, the connector skips it and Quick Add drops to the manual paste fallback. **(Recommended: lowest legal and blocking risk, and it removes the contradiction.)**

B) Always respect it for blog/RSS crawling (FR-2.3); for X/Instagram/Facebook Tier 3 and Quick Add, follow the per-platform setting in ConnectorConfig, with every change logged (Appendix A.4)

C) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
None of the platform APIs (Reddit, YouTube, X, Meta, Google Trends) or an LLM API are reachable from this sandbox, and no credentials exist yet (Phase 0 applications are still pending). What counts as "done" for each connector in this build?

A) Build every connector for real behind the common tier interface (FR-2.20), verify it in automated tests against recorded sample responses, and run it live once you supply credentials and network access. Until then, the app runs end-to-end on a clearly labelled demo data set. **(Recommended: the code is complete and testable now, and nothing fakes live behaviour silently.)**

B) Wait to build each connector until its real API access and credentials are available

C) Build only Reddit, YouTube and RSS/blogs for real now; leave X, Instagram and Facebook connectors as interface placeholders until the Phase 0 tier decision

D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4
Who provides the knowledge-base content that safety and localisation depend on: the trusted vet-reference library, the toxic-items/myths list (FR-8.4, FR-8.6, FR-8.10), the India Localisation Guide and festival calendar (FR-12.2, FR-12.8), and the seed source lists (FR-2.4)?

A) I draft starter versions from well-known public sources, each marked "DRAFT - requires vet / editor review", and your team (ideally with an Indian veterinary advisor) reviews and replaces them. The system loads them as editable config files. **(Recommended: unblocks the build while keeping a human expert as the final authority on health content.)**

B) Your team supplies all of this content; I build only the loaders, editors and an empty structure

C) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5
How should the system alert the team about run failures, connector fallbacks and blocks (FR-2.23, FR-7.5, Appendix A.4 "alert the team")? This applies even if full notifications (FR-9.8) are out of scope.

A) In-app alerts banner plus the run report only. **(Recommended for Phase 1: no extra external service needed.)**

B) In-app plus email

C) In-app plus Slack webhook

D) In-app plus email and Slack

E) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 6
What character limit should X posts be validated against (FR-5.11)?

A) 280 characters per post, the standard limit, so posts work from any account. **(Recommended.)**

B) Our X account has Premium, so allow longer posts (please give the limit after the [Answer]: tag)

C) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 7
The originality check (Section 9.2, step 4c) sends a draft to Needs Review when its similarity to the source text is "above a threshold", but no value is given. Which default should I use (it will be configurable)?

A) Flag when similarity is 0.30 or higher, measured with embedding cosine similarity plus an 8-word n-gram overlap check for copied phrases. **(Recommended: strict enough to catch near-copies, with a phrase check for verbatim lifts.)**

B) A looser threshold of 0.50, to reduce false Needs Review flags

C) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Part B - Technical context (Ask + Recommend)

## Question 8
Which LLM and embedding provider should PetPulse use? The PRD says "Claude or similar", a smaller model for classification and scoring, a stronger model for generation, plus embeddings for de-duplication and similarity. This sandbox has AWS SDK settings configured.

A) Amazon Bedrock: Claude models for classification, scoring and generation, and Amazon Titan Text Embeddings for vectors. **(Recommended if you run on AWS: one account, IAM-based access, no extra API keys to manage.)**

B) Anthropic API directly for the LLM, plus a separate embeddings provider

C) OpenAI API for both the LLM and embeddings

D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 9
Which sign-in provider should be used? The PRD says "e.g., company Google Workspace SSO".

A) Google Workspace sign-in (OIDC), restricted to our company domain. **(Recommended: matches the PRD's example.)**

B) Microsoft Entra ID (Azure AD) OIDC

C) Another OIDC provider (Okta, Auth0, Cognito); please name it

D) Other (please describe after [Answer]: tag below)

[Answer]: D (Other) - No sign in required now

## Question 10
Do you have a preferred tech stack? The PRD only fixes a relational database with a vector extension (e.g., PostgreSQL).

A) Python 3.11 + FastAPI backend, a background job worker for the daily run and generation, PostgreSQL 16 + pgvector, and a React + TypeScript (Vite) dashboard. **(Recommended: Python has the best libraries for scraping, RSS, NLP and LLM work, and the stack is common and easy to hire for.)**

B) TypeScript end to end: Node.js backend (NestJS or Fastify) and Next.js dashboard, with PostgreSQL + pgvector

C) Python full stack: Django + Django templates/HTMX, Celery, PostgreSQL + pgvector

D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 11
Where will PetPulse run?

A) Docker Compose for local development, then deployed to AWS (for example ECS Fargate, RDS PostgreSQL, Secrets Manager, scheduled tasks). Infrastructure design happens later and needs your approval before anything billable is created. **(Recommended: matches the secrets-manager and encryption-at-rest NFRs.)**

B) A single company server or VM running Docker Compose

C) Local / Docker Compose only for now; decide hosting later

D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Part C - Extension opt-ins

## Question: Security Extensions
Should security extension rules be enforced for this project?

A) Yes — enforce all SECURITY rules as blocking constraints (recommended for production-grade applications)

B) No — skip all SECURITY rules (suitable for PoCs, prototypes, and experimental projects)

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question: Resiliency Extensions
Should the resiliency baseline be applied to this project?

**What this extension is.** Enabling it applies a set of **directional, design-time best practices** for building resilient systems, derived from the **AWS Well-Architected Framework (Reliability Pillar)** and resilience-review guidance. It steers requirements, design, and code toward fault tolerance, high availability, observability, and recoverability — covering 15 practice areas across business goals, change management, observability, high availability, disaster recovery, and continuous improvement.

**What this extension is NOT.** Enabling it does **not** make your workload production-ready, nor does it certify or guarantee any availability, RTO, or RPO target. It is a **starting point** that scaffolds good resiliency decisions early — it is not a substitute for a formal **AWS Well-Architected Review** of the built system.

Treat the output as a well-grounded **first draft of your resiliency posture** to build on and validate — not a finished, production-certified result.

A) Yes — apply the resiliency baseline as directional best practices and design-time guidance (recommended for business-critical workloads, as an informed starting point that you can validate and harden before go-live)

B) No — skip the resiliency baseline (suitable for PoCs, prototypes, and experimental projects where rapid iteration matters more than reliability)

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question: Property-Based Testing Extension
Should property-based testing (PBT) rules be enforced for this project?

A) Yes — enforce all PBT rules as blocking constraints (recommended for projects with business logic, data transformations, serialization, or stateful components)

B) Partial — enforce PBT rules only for pure functions and serialization round-trips (suitable for projects with limited algorithmic complexity)

C) No — skip all PBT rules (suitable for simple CRUD applications, UI-only projects, or thin integration layers with no significant business logic)

X) Other (please describe after [Answer]: tag below)

[Answer]: B
