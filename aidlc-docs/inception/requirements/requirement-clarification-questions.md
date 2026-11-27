# Requirements Clarification Questions - PetPulse

Your answers to `requirement-verification-questions.md` are recorded. Three points need clarifying before I write `requirements.md`. They all come from the Q9 answer ("No sign in required now") combined with other answers.

**How to answer**: put the letter after each `[Answer]:` tag, or reply in chat (for example "C1 A, C2 A, C3 A").

---

## Ambiguity 1: How is the app protected without sign-in?
You chose no sign-in for now (Q9), deployment to AWS (Q11: A) and no Security Baseline (Part C: B). Without sign-in, anyone who can reach the URL could read drafts, change settings, switch scraping tiers, and start runs that spend LLM money. The PRD's security NFR assumed company SSO (PRD Section 11).

### Clarification Question 1
Until sign-in is added, how should access to PetPulse be limited?

A) Network-restricted only: the app runs locally (Docker Compose) and, when deployed to AWS, is reachable only from the company network or VPN (private network or IP allow-list). Sign-in is added to the backlog and must be in place before any internet-facing deployment. **(Recommended: no login friction for the team, and the app is never open to the public.)**

B) A single shared team passcode for the whole app, plus the network restriction from option A

C) No restriction at all, publicly reachable (not recommended)

D) Other (please describe after [Answer]: tag below)

[Answer]: 

## Ambiguity 2: How do we record who did what?
Several PRD requirements name a person: Manual Picks show "who added it and when" (FR-2.16), every tier change logs "who made it and why" (FR-2.22), feedback stores a user (FR-10.1), and the User entity has a Health Reviewer flag (Section 13). Without sign-in there is no verified user.

### Clarification Question 2
How should PetPulse identify the person taking an action?

A) A "Who are you?" picker: each creator chooses their name from a team-member list kept in Settings (no password). The browser remembers the choice, and it is used for "added by", tier-change logs and feedback. This is self-declared, not verified. **(Recommended: keeps the PRD's attribution features working and maps directly onto SSO users later.)**

B) A free-text name box on each action that needs attribution

C) No per-person attribution until sign-in exists. Actions are recorded as "Team". This changes FR-2.16, FR-2.22 and FR-10.1, and I would log it as a requirements change.

D) Other (please describe after [Answer]: tag below)

[Answer]: 

## Ambiguity 3: Do the PRD's security NFRs still apply with the Security Baseline off?
Turning off the Security Baseline extension removes its blocking rule set. The PRD also has its own security requirements: encryption in transit and at rest, and API keys kept in a secrets manager (PRD Section 11), plus DPDP Act 2023 privacy rules.

### Clarification Question 3
Should those PRD security and privacy requirements stay in scope?

A) Yes. Keep the PRD's encryption, secrets-manager and privacy requirements as normal requirements (not as blocking extension rules). Only the SSO part is deferred, per Clarification Question 1. **(Recommended: they cost little and protect the API keys and scraped data.)**

B) No. Defer all of them to the backlog for now

C) Other (please describe after [Answer]: tag below)

[Answer]: 
