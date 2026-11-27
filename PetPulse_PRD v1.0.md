# Product Requirements Document (PRD)

## PetPulse — Trend-Driven Content Generator for Pet Lovers (Internal Tool)

| Field | Detail |
|---|---|
| Document version | 1.5 (Draft) |
| Date | 27 November 2026 |
| Status | For review |
| Product type | Internal tool for the in-house content creation team (single team, single shared workspace) |
| Working name | PetPulse (placeholder) |

### Document History

| Version | Summary of changes |
|---|---|
| 1.0 | Initial draft. |
| 1.1 | Non-goals reframed as future requirements; vet-clinic persona removed; three-stage roadmap (manual posting → automated video/audio → automated posting). |
| 1.2 | P6 Cute & Entertainment pillar; Top ~50 with multi-factor scoring; 3-day select-and-schedule queue with rollover and discard; content-creation approach (Section 9). |
| 1.3 | Repositioned as an internal tool (SaaS overhead removed); automated sources changed to Reddit, blogs/RSS, YouTube and Google Trends; Quick Add URL for Instagram/Facebook links, auto-pinned to the Top 10; Top 10 daily brief plus Explore More; smart rollovers (Evergreen vs Time-Sensitive); Markdown-only export; lean Phase 1 pipeline (clustering and LLM-as-judge deferred). |
| 1.4 | X, Instagram and Facebook restored as automated MVP sources, using a tiered integration approach (official API → licensed data provider → public web-page scraping); no cap on Manual Picks; content sourced globally but localised for an Indian audience (Section 7.12). |
| 1.5 | Scraping SOP approved by the product owner; Tier 3 can be enabled per platform under the SOP (Appendix A). |

---

## 1. Executive Summary

PetPulse is an **internal tool for our content creators**. Every day it automatically scans **X, Instagram, Facebook, Reddit, YouTube and pet blogs/RSS feeds** worldwide, and uses **Google Trends (India)** as a signal of what Indian pet owners are searching for. It finds and scores about 50 trending pet posts for the pets the team has chosen (dogs, cats, birds), and presents a curated **Top 10 Daily Brief**. Creators can also paste any link they spot themselves (**Quick Add URL**); these are pinned to the top of the brief as **Manual Picks**, with no limit on how many.

Creators pick the posts they want to use and schedule them for **today, tomorrow or the day after**. PetPulse then writes ready-to-use **video scripts/transcripts and text posts for Instagram and X**, **customised for an Indian audience** (local context, climate, festivals, breeds, units, prices and laws), each linking back to its original source.

The content helps pet owners:

- Understand their pet better (behaviour, body language, needs)
- Raise their pets well (training, nutrition, grooming, life stages)
- Enjoy life with their pets (activities, travel, play, bonding)
- Recognise pet problems and learn about treatments (with safety guardrails)
- Use practical pet hacks (DIY, cost-saving, time-saving tips)
- Simply enjoy cute, funny and heart-warming pet moments (entertainment)

### 1.1 How the Output Will Be Used

The generated content is used by our team to publish on **Instagram and X**. The product will grow in three stages:

| Stage | How content reaches the audience |
|---|---|
| **Stage 1 – Now (in scope)** | The tool generates scripts, transcripts and text posts. Creators review them and **post manually** on Instagram and X. |
| **Stage 2 – Future** | The tool **automatically creates the video and audio** (voice-over, visuals, edited reels) from the generated scripts and transcripts. |
| **Stage 3 – Future** | The tool **automatically publishes** approved content to our Instagram and X accounts on a schedule. |

Because of this roadmap, Stage 1 outputs are stored internally in a **structured, machine-readable JSON format** (scenes, timed narration, on-screen text, captions, hashtags, metadata), so Stages 2 and 3 can use them without rework (FR-5.12).

---

## 2. Problem Statement

Our content creators need to publish fresh, relevant pet content on Instagram and X every day. Today they:

1. Spend hours each day manually browsing platforms to spot what is trending.
2. Struggle to decide whether a topic works best as a Reel, a carousel, an X post or a thread.
3. Lose track of where an idea came from, which creates attribution and credibility problems.
4. Risk publishing inaccurate or unsafe pet-health information.
5. Have no single place to collect good posts they spot by chance alongside automatically discovered trends.
6. Find that most trending pet content is made for Western audiences (snow, US brands, imperial units, different laws) and has to be reworked by hand for Indian followers.

---

## 3. Goals, Future Requirements and Exclusions

### 3.1 Goals

| # | Goal |
|---|---|
| G1 | Deliver a daily, ready-to-act **Top 10 brief** of trend-backed pet content opportunities, with no manual research needed. |
| G2 | Let the team choose which pets (dog, cat, bird, etc.) to target, with the choice saved for all future runs. |
| G3 | Score about 50 trending posts per day on usefulness, entertainment and other factors. |
| G4 | Let creators add posts they find themselves (Quick Add URL) and treat them as top priority. |
| G5 | Generate Instagram- and X-ready scripts and posts on demand for the posts creators select. |
| G6 | Include a link to the original source content in every output. |
| G7 | Keep content within the six content pillars (Section 6), with a healthy share of entertainment. |
| G8 | Make sure health-related content is safe, carries disclaimers and never replaces veterinary advice. |
| G9 | Source trends globally, but make every output relevant and accurate for an **Indian audience**. |

### 3.2 Out of Scope for Now (Future Requirements)

These are **planned future requirements**. They are not part of the current release, but the current design must not block them.

| # | Future Requirement | Planned Stage / Phase | Notes |
|---|---|---|---|
| F1 | **Automated video and audio creation**: AI voice-over, visuals/B-roll, burned-in captions, edited reels. | Stage 2 | Scripts are already structured by scene and timing. |
| F2 | **Automated posting** to Instagram and X. | Stage 3 | Needs connected business/creator accounts and official publishing APIs. |
| F3 | Post-publish performance tracking fed back into scoring and format choice. | Stage 3 | Depends on F2. |
| F4 | Image generation for carousels and thumbnails. | Stage 2 | |
| F5 | **Topic clustering** (grouping related posts into trend topics). | Phase 2 | Deferred from Phase 1 (was FR-3.7). |
| F6 | **LLM-as-judge quality scoring with automatic retries.** | Phase 2 | Deferred from Phase 1 (Section 9). |
| F7 | Output formats for other platforms (Facebook, YouTube long-form, blogs, Reddit). | Later | Instagram and X only for now. |
| F8 | Additional pets beyond dog, cat and bird. | Later | The pet list is configuration-driven (FR-1.2). |
| F9 | Additional export formats (DOCX, PDF, CSV). | Only if needed | Markdown export only for now (FR-9.5). |

### 3.3 Permanent Exclusions

These will **not** be built at any stage:

- Replacing veterinary diagnosis or giving medication dosing.
- Collecting **private or logged-in-only** data, using fake or bulk accounts, or **getting around access controls** (logins, CAPTCHAs, paywalls, IP blocks). Any web scraping is limited to publicly visible pages and must follow the approved Scraping SOP (Appendix A).
- Downloading and re-publishing other creators' media.
- Commercial SaaS features (subscriptions, billing, self-serve onboarding, multi-tenant workspaces), since this is an internal tool.

---

## 4. Target Users and Personas

PetPulse is used **only by our internal content creators**. All users share one workspace and one set of settings.

| Persona | Description | Key Needs |
|---|---|---|
| **Reels / Video Creator** ("Priya") | Plans and films short-form videos for Instagram (and X). | A daily shortlist of video-worthy trends, scene-by-scene scripts, recreatable concepts for cute/funny trends. |
| **Social Copywriter** ("Rahul") | Writes X posts, threads, Instagram captions and carousel text. | Fast, platform-ready text with correct limits, hashtags and source credits. |
| **Lead Creator / Editor** ("Ananya") | Also creates content; sets pet focus and scoring preferences, keeps the 3-day plan balanced, and reviews health (P4) content before it goes out. | Overview of the queue, balanced mix of useful and fun content, confidence that health content is safe. |

**Access model:** simple sign-in (e.g., company Google Workspace SSO). All users have the same permissions. A user can optionally be flagged as a **Health Reviewer** for the P4 review step (FR-8.8). No complex role-based access control is needed.

---

## 5. User Stories

| ID | As a… | I want to… | So that… |
|---|---|---|---|
| US-01 | Creator | choose which pets to target (e.g., dogs + birds) | I only see content relevant to our audience. |
| US-02 | Creator | have the pet selection saved for future runs | I don't have to set it again every day. |
| US-03 | Creator | change the pet selection at any time | the next run reflects our new focus. |
| US-04 | Creator | open a Top 10 Daily Brief every morning | I can decide what to make in minutes. |
| US-05 | Creator | browse the remaining ~40 scored posts in "Explore More" | I can dig deeper when the Top 10 isn't enough. |
| US-06 | Creator | paste an Instagram or Facebook link I spotted | it goes straight to the top of the brief as a Manual Pick. |
| US-07 | Creator | paste the caption, summary or transcript myself when a link can't be read | Manual Picks still work when Meta blocks access. |
| US-08 | Creator | see each post scored for usefulness, entertainment and other factors | I can judge quickly what is worth making. |
| US-09 | Creator | see cute and funny posts alongside useful ones | we can mix entertainment with education. |
| US-10 | Creator | have each pick mapped to the best Instagram or X format | I publish in the format most likely to work. |
| US-11 | Creator | select posts and schedule them for today, tomorrow or the day after | I can plan a short, rolling content pipeline. |
| US-12 | Creator | have evergreen picks roll over and time-sensitive picks move to "Missed" after 48 hours | Today stays clean and relevant. |
| US-13 | Creator | discard a pick or its content at any time | the queue only holds what we still want. |
| US-14 | Creator | have links to the original posts in every script and post | I can credit creators and verify facts. |
| US-15 | Creator | have health content flagged and carrying disclaimers | we never spread unsafe advice. |
| US-16 | Creator | copy a ready-to-paste caption or thread, or export it as Markdown | I can move it into Instagram or X quickly. |
| US-17 | Creator | set our tone and brand voice | the content sounds like us. |
| US-18 | Creator | rate, edit or regenerate drafts | the output gets better over time. |

---

## 6. Content Pillars

All content must map to at least one pillar. Pillar tags are used for filtering, balancing and analytics.

| Pillar | Description | Example Topics |
|---|---|---|
| **P1 – Understand Your Pet** | Behaviour, body language, communication, psychology. | "Why cats knead", "What tail wagging really means", "Signs your parrot is happy". |
| **P2 – Raising Your Pet** | Training, nutrition, grooming, socialisation, life stages. | Puppy potty training, kitten diet basics, cage setup for budgies. |
| **P3 – Enjoying Life With Pets** | Play, activities, travel, bonding, celebrations. | Dog-friendly hikes, indoor cat games, bird enrichment toys. |
| **P4 – Pet Problems & Treatments** | Common health and behaviour issues, warning signs, when to see a vet. | Ticks and fleas, hairballs, feather plucking, separation anxiety. |
| **P5 – Pet Hacks** | DIY, cost-saving, time-saving, clever tips. | DIY lick mats, fur-removal hacks, homemade bird toys. |
| **P6 – Cute & Entertainment** | Purely for fun: cute, funny, heart-warming or surprising pet moments. It doesn't need to teach anything. | Dogs reacting to their reflection, cats "talking", a parrot singing along, pet-and-baby friendships, funny pet fails (no harm involved). |

**Balancing rules (default, configurable):**
- No single pillar should be more than 40% of the Top ~50, unless the team has turned on "Follow trends strictly".
- **P6 – Cute & Entertainment** should make up roughly **20–35%** of the Top ~50, and **2–4 of the automated slots in the Top 10**.

**Entertainment safety rule:** "Cute" or "funny" content must not show an animal in distress or danger. For example, a cat "hiding" that is actually showing fear, a dog in a costume showing stress signals, pranks that scare pets, or pets near toxic foods or plants. These posts are excluded even if they are trending (FR-8.9).

---

## 7. Functional Requirements

### 7.1 Pet Targeting and Preferences

| ID | Requirement | Priority |
|---|---|---|
| FR-1.1 | The system shall offer a pet selection screen with multi-select options: **Dog, Cat, Bird**. | Must |
| FR-1.2 | The pet list shall be configuration-driven so new pets can be added without code changes. | Should |
| FR-1.3 | The pet selection is a **team-wide setting**, saved and applied to all future runs until changed. | Must |
| FR-1.4 | Optional sub-categories (e.g., Dog → Labrador, Indie; Bird → parrots, budgies, cockatiels). | Should |
| FR-1.5 | Optional weighting per pet (e.g., Dogs 60%, Cats 30%, Birds 10%). If none is set, the split is equal. | Should |
| FR-1.6 | Changes take effect from the **next run**, with a "Run now" option. | Must |

### 7.2 Source Discovery and Ingestion

#### 7.2.1 Automated Sources (MVP)

Content is collected **globally** (no region filter on posts); localisation for India happens at scoring and generation time (Section 7.12).

| Source | Role | Primary access | What we get |
|---|---|---|---|
| **X** | Trending posts, viral clips, conversations | Official X API (paid tier) | Posts, reposts, likes, replies, views, velocity. |
| **Instagram** | Trending Reels and posts (strong for P6 and hacks) | Official Instagram Graph API (hashtag search via a business account; hashtag quota is limited) | Top/recent media for pet hashtags, captions, like/comment counts. |
| **Facebook** | Trending posts from public pet pages and groups | Official Graph API with Page Public Content Access (needs Meta app review) | Public page posts, reactions, shares, comments. |
| **Reddit** | Trending posts (strong for useful and entertaining posts) | Official Reddit Data API | Posts, upvotes, comments, upvote velocity, top comments. |
| **YouTube** | Trending videos and Shorts | Official YouTube Data API | Titles, descriptions, views, likes, comments, view velocity, thumbnails. |
| **Pet blogs / websites** | Useful, in-depth posts (P1–P5) | RSS/Atom feeds, sitemaps, compliant crawling | Articles, titles, publish dates. |
| **Google Trends (India)** | **Search-demand signal, not a post source** | Official Google Trends API (alpha, access by application); fallback: licensed Trends data provider, or run without it | Rising pet-related searches **in India**, by state where useful. |

> **Why Google Trends is a signal and not a source:** Google Trends gives search-interest data for topics and terms. It doesn't return posts, authors or links. A Trends topic can't be turned into content that "links to original content", and it can't be scored for engagement like a post. So PetPulse uses Trends to **boost** posts from other sources that match rising searches in India (e.g., "dog paw balm" searches are spiking in India, so related posts from X, Instagram, Reddit, YouTube and blogs score higher). See the "Search Demand" factor in Section 7.3.2.

| ID | Requirement | Priority |
|---|---|---|
| FR-2.1 | Daily automated ingestion shall cover **X, Instagram, Facebook, Reddit, YouTube and pet blogs/RSS feeds** as post sources, and **Google Trends (India)** as a search-demand signal. | Must |
| FR-2.2 | Each platform connector shall follow the **tiered integration strategy** in Section 7.2.2: official API first, then a licensed data provider, then public web-page scraping as a last resort. | Must |
| FR-2.3 | Web and blog crawling shall respect `robots.txt`, rate limits and site Terms of Service. | Must |
| FR-2.4 | The system shall keep a curated, editable list of seed sources per pet: hashtags (global and Indian, e.g., #IndieDogs, #AdoptDontShop, #DogsOfIndia), X accounts and keywords, public Facebook pages/groups, Instagram accounts, subreddits (including r/india pets threads and Indian pet communities), YouTube channels/search terms, blog feeds (including Indian pet blogs and vets) and Google Trends topics. | Must |
| FR-2.5 | Creators can add or remove sources (e.g., a favourite blog or subreddit). | Should |
| FR-2.6 | Creators can turn individual sources on or off. | Must |
| FR-2.7 | Each ingested item shall store: source, original URL, author/handle, publish time, text/description, media type, engagement metrics, language and fetch timestamp. | Must |
| FR-2.8 | The system shall de-duplicate the same or near-identical content across sources (e.g., the same viral video posted on Instagram, X, Reddit and YouTube). | Must |
| FR-2.9 | The system shall classify each item by pet type and drop irrelevant items. | Must |
| FR-2.10 | Ingestion window: content published in the **last 24–72 hours** (configurable). Evergreen blog content may use a longer window (e.g., 14 days). | Must |
| FR-2.11 | If Google Trends access isn't available, the run shall continue without the Search Demand factor and redistribute its weight (Section 7.3.3). | Must |

#### 7.2.2 Tiered Integration Strategy (X, Instagram, Facebook)

All three platforms are **in the MVP**. Because their official APIs are restricted or costly, each connector is built with fallbacks. The team decides per platform in Phase 0 and can switch tiers later without changing the rest of the system.

| Tier | Method | Pros | Cons / conditions |
|---|---|---|---|
| **Tier 1 – Official API** | X API, Instagram Graph API, Facebook Graph API | Stable, allowed, rich metrics | Cost (X), app review and quotas (Meta), limited trending discovery |
| **Tier 2 – Licensed data provider** | Third-party social-listening or social-data provider that licenses this data | Broader coverage, someone else handles access | Subscription cost; coverage varies by provider |
| **Tier 3 – Public web-page scraping** | Fetch publicly visible post pages and URLs (no login) and extract captions, counts and metadata | Works when Tiers 1–2 are unavailable | Against the platforms' terms of use; frequent breakage; IP blocking; possible legal letters or account action. **Allowed under the approved Scraping SOP (Appendix A).** |

| ID | Requirement | Priority |
|---|---|---|
| FR-2.20 | Each platform connector shall support all three tiers behind one common interface, switchable per platform in Settings. | Must |
| FR-2.21 | **Tier 3 guardrails:** every Tier 3 connector shall follow the **Scraping SOP (Appendix A)**: publicly visible, logged-out pages only; no fake or personal accounts; no bypassing of CAPTCHAs, logins or blocks; polite rate limits; minimal data stored; immediate stop on a platform or legal request. | Must |
| FR-2.22 | Tier 3 is **approved** (product owner, v1.5). It is enabled per platform in Settings when Tier 1 or Tier 2 is unavailable, insufficient or not yet set up. Each change of tier is logged with who made it and why. | Must |
| FR-2.23 | The run report shall show which tier each platform used and alert the team when a connector fails or falls back. | Must |
| FR-2.24 | If a platform can't be reached on any tier, the run continues with the other sources and the platform stays covered through Quick Add URL. | Must |

#### 7.2.3 Quick Add URL (Manual Picks)

Creators often spot great posts that the daily run missed. **Quick Add URL** lets them bring any of these into PetPulse, from any platform.

| ID | Requirement | Priority |
|---|---|---|
| FR-2.12 | A **Quick Add URL** box (always visible on the Daily Brief) shall accept links from **Instagram, Facebook, X, YouTube, Reddit, blogs and any other public web page**. | Must |
| FR-2.13 | **Hybrid extraction**, tried in this order: **(1)** the platform's official API or oEmbed endpoint; **(2)** the licensed data provider, if one is used; **(3)** fetching the public web page and extracting caption, counts and metadata (same guardrails as FR-2.21); **(4)** a **manual fallback** form where the creator pastes the caption, a short summary and/or the transcript, and optionally uploads a screenshot for a visual description. | Must |
| FR-2.14 | The system shall tell the creator which extraction level worked (e.g., "Embed data fetched" or "Couldn't read this link — please paste the caption or a summary"). | Must |
| FR-2.15 | The pasted link is always kept as the **source URL for attribution**, even when the content came from the manual fallback. | Must |
| FR-2.16 | Manual Picks shall **skip Trend Momentum ranking** and be **pinned to the top of the Daily Brief**, labelled **"Manual Pick"** with who added it and when. **There is no cap on Manual Picks:** if creators add 10 or more, the brief shows all of them, and the automated posts move to Explore More until Manual Picks are scheduled or discarded. | Must |
| FR-2.17 | Manual Picks shall still be scored for Usefulness, Entertainment, Content Potential and Credibility & Safety (shown for information), and shall **always pass the safety and animal-welfare checks**. A Manual Pick that fails the safety gate is blocked with the reason shown. | Must |
| FR-2.18 | A Manual Pick stays pinned until it is scheduled or discarded. Optional setting (off by default): move unscheduled Manual Picks to Explore More after a set time (e.g., 72 hours). | Could |
| FR-2.19 | Duplicate check: if the pasted URL (or its content) is already in the Top ~50 or the queue, the system shall say so instead of adding a duplicate. | Should |

### 7.3 Trend Detection, Multi-Factor Scoring and Daily Selection

#### 7.3.1 Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-3.1 | The system shall score candidates and keep **about 50 posts** per run (default 50, configurable 30–75), split across the selected pets by their weightings. If fewer good posts pass the filters, it returns fewer rather than padding the list. | Must |
| FR-3.2 | The ~50 shall include **both useful posts (P1–P5) and cute/entertainment posts (P6)**, following the balancing rules in Section 6. | Must |
| FR-3.3 | Every candidate post shall get a **score per factor** (Section 7.3.2), each from 0 to 100. | Must |
| FR-3.4 | Factor scores shall be combined into an **Overall Score (0–100)** using configurable weights (Section 7.3.3). | Must |
| FR-3.5 | Engagement metrics shall be **normalised per source** (Reddit upvotes vs. YouTube views, etc.) so sources can be compared fairly. | Must |
| FR-3.6 | Each post shall be labelled **Useful**, **Entertaining** or **Both**. | Must |
| FR-3.7 | *(Deferred to Phase 2 as F5: full topic clustering.)* | — |
| FR-3.8 | Unsafe, harmful or low-quality items (animal cruelty, distress shown as "cute", dangerous stunts, misinformation, NSFW, spam, engagement bait) shall be excluded. They never enter the ~50, whatever their score. | Must |
| FR-3.9 | Each post shall show its overall score, factor scores, a one-line "why it ranked" explanation, its Useful/Entertaining label and source links. | Must |
| FR-3.10 | Creators can sort and filter by any factor, pet, pillar or source. | Must |
| FR-3.11 | Topics already scheduled or posted in the last N days (default 14) shall be ranked lower. | Should |
| FR-3.12 | Scoring presets: **Balanced** (default), **Education-first**, **Entertainment-first**, or custom weights. | Should |
| FR-3.13 | **Each item shall be classified as Evergreen or Time-Sensitive Trend** (Section 7.11.2). | Must |
| FR-3.14 | **Top 10 diversity rule (lightweight, Phase 1):** no more than **2 posts on the same topic** in the Top 10, using the embedding similarity already computed for de-duplication. Extra same-topic posts go to Explore More. *(A simple stand-in for full clustering; see Section 18.)* | Should |

#### 7.3.2 Scoring Factors

| Factor | What it measures | How it is calculated (suggested) |
|---|---|---|
| **Usefulness** | Practical value for a pet owner: insight, how-to, problem-solving, safety awareness. | LLM judgement against a rubric, checked against the trusted-reference knowledge base for health topics. |
| **Entertainment** | How cute, funny, heart-warming or surprising the post is. | LLM/vision judgement against a rubric (title, description, thumbnail, comments), plus signals such as comment sentiment (lots of 😂 / 😍). |
| **Trend Momentum** | How strongly and quickly the post is gaining attention now. | Normalised engagement volume + velocity + recency decay. *Not applied to Manual Picks.* |
| **Search Demand** | Whether people **in India** are actively searching for this topic. | Match between the post's topic and rising Google Trends (India) topics for the selected pets. |
| **Cross-Source Reach** | Whether the topic shows up in more than one source (Reddit, YouTube, blogs). | Count of distinct sources with semantically similar posts (embedding similarity). |
| **Content Potential** | How easily the post becomes a strong Instagram Reel, carousel or X post. | LLM judgement: clear hook? Can it be recreated or explained without the original footage? |
| **Novelty** | Whether the topic is fresh for our audience. | Penalty for topics scheduled or posted recently. |
| **Credibility & Safety** | Trustworthiness of source and claims; no welfare concerns. | Source authority, fact-check result, safety classifier. A **gate**, not just a weight. |
| **Audience Fit (incl. India Relevance)** | Match with the chosen pets and brand voice, and **how well the topic fits or can be adapted for Indian pet owners**. | Classifier match + feedback history + India-relevance rubric: high for climate-relevant topics (heat, monsoon, ticks), Indian breeds (Indie/desi dogs, Indian Spitz, Rajapalayam), festivals (Diwali, Holi) and common Indian home situations; lower (but not excluded) for topics that need heavy adaptation (snow, products not sold in India). Cute/funny content is rarely penalised, since it travels across cultures. |

#### 7.3.3 Overall Score Formula (Default "Balanced" Preset)

```
Value Score    = max(Usefulness, Entertainment)       # a post can win on either
Overall Score  = 0.30 × Value Score
               + 0.25 × Trend Momentum
               + 0.15 × Content Potential
               + 0.10 × Search Demand
               + 0.05 × Cross-Source Reach
               + 0.05 × Novelty
               + 0.10 × Audience Fit (incl. India Relevance)

If Google Trends is unavailable: Search Demand weight (0.10) is added to Trend Momentum.

Gate: Credibility & Safety < 50  → excluded (not ranked; Manual Picks are blocked with reason)
      Credibility & Safety 50–69 → flagged "Review before use"
```

| Preset | Change from Balanced |
|---|---|
| Education-first | Value Score = 0.75 × Usefulness + 0.25 × Entertainment; P6 share target 10–20%. |
| Entertainment-first | Value Score = 0.25 × Usefulness + 0.75 × Entertainment; P6 share target 40–60%. |

#### 7.3.4 Daily Brief (Top 10) and Explore More

| ID | Requirement | Priority |
|---|---|---|
| FR-3.15 | The default view shall be the **Daily Brief**: **all Manual Picks first** (newest first, no cap), then the **highest-scoring automated posts** until the brief reaches 10 items. If there are 10 or more Manual Picks, the brief shows only Manual Picks. | Must |
| FR-3.16 | The automated part of the Top 10 shall respect the pet weighting, the P6 share (2–4 slots) and the diversity rule (FR-3.14). | Should |
| FR-3.17 | All other scored posts shall appear in an **Explore More** tab with the same scores, filters and Select & Schedule action. | Must |
| FR-3.18 | Each Top 10 card shall show: title/summary, source and link, pet, pillar, Useful/Entertaining label, Overall Score (or "Manual Pick"), Evergreen/Time-Sensitive label, recommended format and a **Select & Schedule** button. | Must |

#### 7.3.5 Example Daily Brief

| # | Post (summary) | Source | Pet | Type | Label | Useful | Entertain | Overall |
|---|---|---|---|---|---|---|---|---|
| 📌 | Indie puppy's first monsoon rain reel | Instagram (Manual Pick) | Dog | Entertaining | Time-Sensitive | 10 | 92 | Manual Pick |
| 1 | Cat "slow blink" trust explainer | Reddit | Cat | Both | Evergreen | 82 | 70 | **84** |
| 2 | Golden retriever confused by a mirror | X (also on YouTube Shorts) | Dog | Entertaining | Time-Sensitive | 15 | 95 | **83** |
| 3 | Signs of heatstroke in dogs (searches rising in India) | US blog + Google Trends (India) boost — adapted to Indian summers | Dog | Useful | Evergreen | 93 | 10 | **80** |
| 4 | Cockatiel whistling a ringtone | Facebook page | Bird | Entertaining | Time-Sensitive | 20 | 88 | **72** |

### 7.4 Format Suitability Analysis

| ID | Requirement | Priority |
|---|---|---|
| FR-4.1 | For each post, the system shall recommend one or more **Instagram or X output formats** with a confidence score. | Must |
| FR-4.2 | Supported output formats (Stage 1): | Must |

| Format | Platform | Output Produced |
|---|---|---|
| Reel script — Useful (15–45 s) | Instagram (also usable on X video) | Hook, scene-by-scene script, narration, on-screen text, shot/B-roll cues, caption, hashtags |
| Reel script — Entertainment (7–20 s) | Instagram (also usable on X video) | Recreatable concept, scenes, caption punchline, audio suggestion |
| Video transcript (narration) | Instagram / X | Full spoken narration in timed segments (voice-over ready, for Stage 2) |
| Carousel text (5–8 slides) | Instagram | Slide-by-slide headline and text, caption, hashtags |
| Caption | Instagram | Hook, body, engagement question, hashtags, credit line |
| Single post | X | One post within the character limit, with credit/link |
| Thread (3–8 posts) | X | Numbered thread with hook, points, summary, sources |
| Quote-post caption | X | Short caption for quoting the original post natively |

| ID | Requirement | Priority |
|---|---|---|
| FR-4.3 | The format decision shall consider topic complexity, visual vs. informational nature, original source format and the team's preferred formats. | Must |
| FR-4.4 | The system shall show a short "Why this format" explanation. | Should |

### 7.5 Content Generation

| ID | Requirement | Priority |
|---|---|---|
| FR-5.1 | The system shall generate **video scripts/transcripts** and **text posts** in the chosen Instagram/X formats. | Must |
| FR-5.2 | Content shall be **original and transformative**. It must not copy source text word for word, and any short quotes must be clearly attributed. | Must |
| FR-5.3 | Each piece shall be tagged with: pet type(s), pillar(s), format, platform, Useful/Entertaining label, Evergreen/Time-Sensitive label, and the source post's scores. | Must |
| FR-5.4 | Each piece shall include a **Sources & Credits section with direct links** to the original content (Section 7.6). | Must |
| FR-5.5 | The team can set brand voice (e.g., friendly, expert, humorous) and reading level. | Should |
| FR-5.6 | Multi-language output (English first; Hindi and others later). | Could |
| FR-5.7 | Each piece shall include platform-appropriate hashtags, a call to action and an optional engagement question. | Should |
| FR-5.8 | Optional A/B mode: 2 variants per piece (e.g., different hooks). | Could |
| FR-5.9 | Content is generated **only for posts a creator selects and schedules** (Section 7.11). Generation starts as soon as a post is selected. | Must |
| FR-5.10 | Creators can regenerate, edit inline, approve or reject any piece. | Must |
| FR-5.11 | Content must respect each platform's limits (e.g., X character limits, Instagram caption length and hashtag count). | Must |
| FR-5.12 | Every piece shall be stored internally in a **structured JSON form** (scenes, timed narration, on-screen text, visual cues, caption, hashtags, source credits, platform, scheduled date) for future Stage 2/3 automation. JSON is **internal storage only**, not a user export. | Must |
| FR-5.13 | For **P6 – Cute & Entertainment** posts, the system shall generate entertainment-specific formats: a recreatable Reel concept, a funny caption or meme-style text post, an X quote-post caption, or a permission-to-repost request message. It shall **not** assume the original video can be re-uploaded (Section 9.6). | Must |
| FR-5.14 | Every piece shall be **localised for an Indian audience** following Section 7.12. | Must |

### 7.6 Source Attribution and Linking *(unchanged)*

| ID | Requirement | Priority |
|---|---|---|
| FR-6.1 | **Every** generated transcript and post shall contain at least one link to the original source content. | Must |
| FR-6.2 | When a piece draws on several sources, all of them shall be listed. | Must |
| FR-6.3 | Attribution shall include: platform, author/handle (where publicly available), post title/snippet, publish date and URL. | Must |
| FR-6.4 | Before delivery, the system shall check that every source link is live. Pieces with broken links are flagged. | Must |
| FR-6.5 | Video scripts shall include an on-screen or description credit line (e.g., "Inspired by @handle on Instagram — link in description"). | Should |
| FR-6.6 | Deleted or private source posts shall be detected on re-check and the related pieces flagged. | Should |

**Attribution block template:**

```
---
Sources & Credits:
1. [Instagram] @handle — "Post snippet…" — 2026-11-26 — https://instagram.com/p/xxxx  (Manual Pick)
2. [Reddit] r/dogs — "Thread title…" — 2026-11-25 — https://reddit.com/r/dogs/comments/xxxx
---
```

### 7.7 Daily Run Scheduling and Orchestration

| ID | Requirement | Priority |
|---|---|---|
| FR-7.1 | The tool shall run **automatically once a day** at a set time (default 05:00 IST). | Must |
| FR-7.2 | The **daily run** shall be: **Ingest (X, Instagram, Facebook, Reddit, YouTube, RSS/blogs — each via its configured tier) → Fetch Google Trends (India) signal → Clean, De-dup & Classify → Safety Pre-filter → Multi-factor Scoring → Select ~50 → Build Top 10 Brief (Manual Picks + top automated) → Format Recommendation → Smart Rollover → Suggested Picks → Deliver**. Generation then runs **on demand** for each selected post (Section 9). | Must |
| FR-7.3 | Creators can trigger a manual run ("Run now"). Quick Add URL works at any time, independent of the daily run. | Should |
| FR-7.4 | Failed steps shall be retried automatically (with backoff). If a source fails, the run continues with the others. | Must |
| FR-7.5 | Each run shall produce a **run report**: items per source and the integration tier used, items filtered, Google Trends status, Top 10 and ~50 with the useful/entertaining split, Manual Picks pending, items rolled over, items moved to Missed, failures and warnings. | Must |
| FR-7.6 | Creators can pause or resume the daily run. | Must |

### 7.8 Safety, Accuracy and Compliance Review

| ID | Requirement | Priority |
|---|---|---|
| FR-8.1 | All **P4 (Problems & Treatments)** content shall carry a veterinary disclaimer: *"This content is for general information only and is not a substitute for professional veterinary advice."* | Must |
| FR-8.2 | The system shall **not** generate medication dosages, prescription advice or instructions for invasive home procedures. | Must |
| FR-8.3 | Content that mentions emergency symptoms (e.g., poisoning, breathing difficulty, seizures, bloat) shall include clear "contact a vet immediately" guidance. | Must |
| FR-8.4 | Health claims shall be checked against a curated list of trusted references (veterinary associations, university vet schools). Claims that can't be supported are flagged. | Should |
| FR-8.5 | Content that promotes animal cruelty, unsafe stunts, toxic foods presented as safe (e.g., chocolate, grapes or xylitol for dogs; avocado for birds; lilies near cats) or illegal wildlife keeping shall be blocked. | Must |
| FR-8.6 | A known-myths / toxic-items knowledge base shall be kept and applied during review. | Must |
| FR-8.7 | Content flagged by safety review shall go to a "Needs Review" queue. | Must |
| FR-8.8 | Optional health-review step: a user flagged as **Health Reviewer** approves P4 content before it can be marked Approved. | Could |
| FR-8.9 | Entertainment (P6) posts, **including Manual Picks**, shall pass an **animal-welfare check** (vision + text). Posts showing fear, stress, pain, restraint, danger or pranks on animals are excluded even if popular. | Must |
| FR-8.10 | **India-specific safety knowledge** shall be part of the safety rules: (a) keeping **Indian native wild birds** (e.g., rose-ringed/Indian ringneck parakeets, munias, mynas) is illegal under the Wildlife (Protection) Act, so content must never encourage buying or caging them, and bird-keeping content shall focus on legally kept species (budgies, cockatiels, lovebirds, etc.); (b) festival hazards: Diwali firecracker noise anxiety and burns, toxic Holi colours, sweets and mithai; (c) common Indian household foods that are dangerous to pets (onion, garlic, grapes/raisins, chocolate, spicy and salty leftovers, xylitol sweeteners); (d) rabies awareness and the importance of vaccination; (e) heatstroke and monsoon tick/fungal risks. | Must |
| FR-8.11 | Content shall respect Indian animal-welfare law (e.g., the Prevention of Cruelty to Animals Act) and must not promote practices it prohibits. Any legal statements in content must be checked against the reference library. | Must |

### 7.9 Dashboard and Delivery

| ID | Requirement | Priority |
|---|---|---|
| FR-9.1 | **Daily Brief** (home view): Top 10 (Manual Picks first) with the Quick Add URL box. | Must |
| FR-9.2 | **Explore More** tab: the remaining scored posts with filters and Select & Schedule. | Must |
| FR-9.3 | **3-Day Queue**: Today, Tomorrow and Day After columns for moving, reordering and discarding picks, with status and Evergreen/Time-Sensitive labels. | Must |
| FR-9.4 | **Missed / Archive** tab: time-sensitive items that expired (with a Reschedule option), plus posted items. | Must |
| FR-9.5 | **Export: Markdown only** (per piece or for a whole day's queue). Each piece also has one-click **"Copy for Instagram"** / **"Copy for X"** buttons that copy **plain text** (no Markdown symbols) ready to paste. JSON stays internal (FR-5.12). | Must |
| FR-9.6 | **Content Detail** view: full script/post, attribution block, tags, "why this format", edit/regenerate/approve/discard actions and validation results. | Must |
| FR-9.7 | **Settings** (team-wide): pets, sources, schedule, scoring preset, brand voice, daily capacity, notifications. | Must |
| FR-9.8 | Notifications (email and/or in-app; optional Slack): Daily Brief ready, drafts ready, reminder for items still not posted today, time-sensitive items about to expire. | Should |
| FR-9.9 | Search across past briefs and posted content. | Should |

### 7.10 Feedback and Learning

| ID | Requirement | Priority |
|---|---|---|
| FR-10.1 | Creators can rate each piece (thumbs up/down) with a reason. | Should |
| FR-10.2 | Feedback, edits and discard reasons shall be used to adjust format choices, tone and topic priorities over time. | Should |
| FR-10.3 | Stage 3: bring in post-publish performance to improve scoring and format choice. | Could |

### 7.11 Content Selection and 3-Day Rolling Schedule

Creators decide which posts become content and plan them over a **rolling three-day window: Today, Tomorrow and Day After Tomorrow**.

#### 7.11.1 Selection and Queue Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-11.1 | From the Daily Brief or Explore More, creators can **select posts** and assign each to **Today**, **Tomorrow** or **Day After Tomorrow**. | Must |
| FR-11.2 | When selecting, the creator picks (or accepts the recommended) **format and platform**. One post can be scheduled more than once for different formats or platforms. | Must |
| FR-11.3 | Selecting a post shall immediately **queue content generation** (Section 9). | Must |
| FR-11.4 | Creators can **move** items between days and reorder within a day. | Must |
| FR-11.5 | **Discard at any time:** a pick can be discarded at any stage before Posted (Selected, Generating, Draft Ready, Approved). A draft can also be discarded on its own. Discarding stops any generation in progress. | Must |
| FR-11.6 | Discarded items go to a **Discarded** list with an optional reason and can be **restored within 7 days**. | Should |
| FR-11.7 | Optional **daily capacity** (e.g., max 3 Instagram and 5 X posts per day), with warnings when a day is over capacity. | Should |
| FR-11.8 | **Suggested picks:** each run suggests a balanced set from the Top 10 (default: 3 for Day After Tomorrow). Suggestions are only added when accepted, unless "Auto-accept suggestions" is on. | Should |
| FR-11.9 | Creators mark an item **Posted** manually (Stage 1), optionally pasting the live post URL. Posted items move to the archive. | Must |
| FR-11.10 | The queue is separate from the daily brief: a new day's brief never overwrites existing picks. | Must |

#### 7.11.2 Smart Rollovers: Evergreen vs Time-Sensitive

| ID | Requirement | Priority |
|---|---|---|
| FR-11.11 | Every queue item shall carry a **type**: **Evergreen** or **Time-Sensitive Trend**. The system sets it automatically (FR-3.13) and the creator can change it. | Must |
| FR-11.12 | **Default classification:** Time-Sensitive = viral moments, memes, challenges, seasonal or news-driven topics, and most P6 entertainment posts. Evergreen = timeless how-tos, behaviour explainers, care guides and hacks (most P1–P5). | Must |
| FR-11.13 | **Evergreen items roll over normally:** at the start of each new day, unposted Evergreen items move forward (Today stays Today, Tomorrow becomes Today, Day After becomes Tomorrow), with a rollover counter. | Must |
| FR-11.14 | **Time-Sensitive items expire 48 hours after the start of their scheduled day.** If still not Posted by then, they move automatically to **Missed / Archive** instead of rolling into Today. In practice, a time-sensitive item gets its scheduled day plus one more day. | Must |
| FR-11.15 | The 48-hour clock starts at the **scheduled day**, not when the item was selected. This keeps items scheduled for Day After Tomorrow from expiring before their day arrives. | Must |
| FR-11.16 | When a creator schedules a Time-Sensitive item for **Day After Tomorrow**, the system shows a soft warning ("This trend may cool before then"). It doesn't block the action. | Should |
| FR-11.17 | Items in Missed / Archive can be **rescheduled** (e.g., if the trend is still alive) or left to expire. Missed reasons are logged for learning. | Should |
| FR-11.18 | On each rollover, source links shall be re-checked and items whose source was deleted or made private shall be flagged. | Must |
| FR-11.19 | Evergreen items that roll over 3+ times (configurable) show a "Rolled over ×N — reschedule or discard?" nudge. They are never removed automatically. | Should |

#### 7.11.3 Item Lifecycle

```
                     ┌────────── Discard (any time before Posted) ──────────┐
                     │                                                      ▼
 Daily Brief /    ─► Selected ─► Generating ─► Draft Ready ─► Approved ─► Posted      Discarded
 Explore More /      (Today /    (on demand)   (review, edit,  (ready)    (archive)   (restorable
 Quick Add           Tmrw /                     regenerate)                             7 days)
                     Day After)
                        ▲                                         │ not posted
                        │                                         ▼
                        │                          ┌──── Evergreen? ────┐
                        │                          │ yes                │ no (Time-Sensitive)
                        └──── Roll over ◄──────────┘                    ▼
                                                     48 h after scheduled day → Missed / Archive
                                                                         (can be rescheduled)
```

#### 7.11.4 Rollover Example

| Day | Today | Tomorrow | Day After |
|---|---|---|---|
| Mon (start) | A (Evergreen), B (Time-Sensitive) | C (Time-Sensitive) | D (Evergreen) |
| Mon (end) | Neither A nor B posted | C | D |
| **Tue** | A (rolled ×1), B (rolled ×1, expires end of Tue), C | D | — |
| Tue (end) | A, B, C not posted | D | — |
| **Wed** | A (rolled ×2), C (rolled ×1, expires end of Wed), D | — | — |
| | **B → Missed / Archive** (48 h after its scheduled Mon) | | |

### 7.12 Localisation for an Indian Audience

PetPulse **collects trending content from everywhere**, but **everything it generates is written for Indian pet owners**. Localisation is applied when scoring (India Relevance, Section 7.3.2) and when generating (Section 9).

#### 7.12.1 Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-12.1 | Source content shall **not** be filtered by region. Global trends are welcome and are adapted for India. | Must |
| FR-12.2 | Every generated piece shall be adapted using the **India Localisation Guide** (Section 7.12.2), stored as a configurable knowledge file that is injected into the generation prompt. | Must |
| FR-12.3 | **Language:** Indian English by default, with an optional **light Hinglish** tone toggle for captions and hooks (e.g., "Aapka doggo bhi aisa karta hai? 🐶"). Full Hindi and other Indian languages come later (FR-5.6). | Must |
| FR-12.4 | **Units, money and time:** metric units, °C, ₹ (INR) for prices, IST for times, Indian date format (DD/MM/YYYY or "27 Nov"). | Must |
| FR-12.5 | **Context adaptation:** when the source assumes a non-Indian context (snow, central heating, US/UK-only products or services, foreign laws or helplines), the content shall be adapted (e.g., snow becomes monsoon rain or summer heat) or include an India-specific note, and shall never present non-applicable advice as if it applies in India. | Must |
| FR-12.6 | **Products and services:** generic product types shall be suggested instead of foreign brands. Where products are named, they should be easily available in India (e.g., through Indian online marketplaces or local pet stores). No paid or affiliate promotion unless the team adds it. | Should |
| FR-12.7 | **Breeds and species:** mention Indian breeds where relevant (Indie/desi dogs, Indian Spitz, Rajapalayam, Mudhol Hound, Kombai, Indian domestic cats) and promote **adopting Indies** where it fits naturally. Bird content shall stick to legally kept species (FR-8.10). | Should |
| FR-12.8 | **Seasonal and festival calendar:** the system shall keep an Indian calendar (summer heat, monsoon, winter in the north, Diwali, Holi, Navratri, Christmas, New Year fireworks, school holidays) and boost or tag relevant content in the weeks around each event. | Should |
| FR-12.9 | **Health guidance:** advice shall reflect Indian conditions (tick fever, rabies, heatstroke, parvovirus prevalence, monsoon skin and fungal infections) and shall always defer vaccination and treatment schedules to a local vet. | Must |
| FR-12.10 | **Hashtags and CTA:** mix global pet hashtags with Indian ones (e.g., #DogsOfIndia, #IndianPets, #AdoptIndies, #CatsOfIndia) and use CTAs that fit Indian audiences. | Should |
| FR-12.11 | **Posting times:** suggested posting times shall follow Indian audience habits (IST evenings and weekends by default; tuned later from performance data). | Should |
| FR-12.12 | **Cultural sensitivity:** avoid content that may offend religious or cultural sentiments (e.g., food references involving beef or pork, mocking festivals) and avoid regional stereotypes. | Must |

#### 7.12.2 India Localisation Guide (excerpt)

| Global source says… | PetPulse writes for India… |
|---|---|
| "Keep your dog warm in the snow" | "Keep your dog cool in 40°C+ heat" or "Monsoon paw care: dry between the toes" (or a north-India winter tip in Dec–Jan) |
| "$25 at Petco" | "Around ₹1,500–2,000 online or at pet stores" (generic, approximate) |
| "Call ASPCA Poison Control" | "Contact your nearest vet or a 24×7 animal hospital immediately" |
| "Thanksgiving foods your dog can't eat" | "Diwali sweets and festive foods your dog can't eat" |
| "4th of July fireworks anxiety" | "Diwali and New Year firecracker anxiety: how to help" |
| "Adopt a Golden Retriever puppy" | Also highlight "Indies are healthy, smart and great family dogs — consider adopting" |
| "How to tame a wild sparrow/parakeet" | Not adapted: native wild birds are protected in India (blocked by FR-8.10) |

---

## 8. End-to-End Workflow

```
 DAILY RUN (automatic, 05:00 IST)
 ┌──────────────────────┐   X · Instagram · Facebook · Reddit · YouTube · Blogs/RSS
 │ 1. Ingest posts      │◄── (Tier 1 API → Tier 2 provider → Tier 3 public pages)
 └──────────┬───────────┘
            │   ┌──────────────────────┐
            │   │ Google Trends signal │  rising pet searches in India (if access)
            │   └──────────┬───────────┘
            ▼              ▼
 ┌────────────────────────────────────┐
 │ 2. Clean, de-dup, classify, safety │  pet, pillar (P1–P6), Evergreen/Time-Sensitive,
 │    & animal-welfare filter         │  misinformation & welfare checks
 └──────────┬─────────────────────────┘
            ▼
 ┌────────────────────────────────────┐
 │ 3. Multi-factor scoring → ~50      │  Usefulness · Entertainment · Momentum · Search
 │                                    │  Demand · Reach · Potential · Novelty · India Fit
 └──────────┬─────────────────────────┘
            ▼
 ┌────────────────────────────────────┐        ┌───────────────────────────┐
 │ 4. Top 10 Daily Brief              │◄───────│ QUICK ADD URL (any time)  │
 │    Manual Picks first (no cap),    │ pinned │ any URL →                 │
 │    then top automated → Explore    │        │ hybrid extraction →       │
 └──────────┬─────────────────────────┘        │ safety & welfare checks   │
            ▼                                  └───────────────────────────┘
 ┌────────────────────────────────────┐
 │ 5. Smart rollover + suggestions    │  Evergreen rolls over · Time-Sensitive → Missed
 └──────────┬─────────────────────────┘  after 48 h · links re-checked
            ▼
 CREATOR ACTIONS
 ┌────────────────────────────────────┐
 │ 6. Select & schedule               │  Today / Tomorrow / Day After · move · discard
 └──────────┬─────────────────────────┘
            ▼
 ON-DEMAND GENERATION (Section 9)
 ┌────────────────────────────────────┐
 │ 7. Create content                  │  source context → grounding + India guide → one
 │                                    │  generation prompt (JSON) → rules → attribution
 └──────────┬─────────────────────────┘
            ▼
 ┌────────────────────────────────────┐
 │ 8. Review & post                   │  edit / regenerate / approve → Copy for IG / X
 │                                    │  → post manually → mark Posted
 └────────────────────────────────────┘
```

---

## 9. How Content Creation Works

Content is created **on demand** when a creator selects a post. Phase 1 uses a **lean pipeline**: gather the source context, ground health facts, run **one strong generation prompt** with structured output, then apply **rules-based validation**. LLM-as-judge scoring and automatic retries are deferred to Phase 2.

### 9.1 Phase 1 Pipeline

```
 Selected post (automated or Manual Pick)
        │
        ▼
 Step 1  GATHER SOURCE CONTEXT   title, text/caption, description, top comments,
                                 creator-pasted caption/summary/transcript, image description
        ▼
 Step 2  GROUND & LOCALISE       retrieve trusted references + toxic-items list (useful/health)
                                 + India Localisation Guide and festival/season context (all posts)
        ▼
 Step 3  GENERATE (one prompt)   angle + India-adapted content in the chosen format → JSON
        ▼
 Step 4  RULES-BASED VALIDATION  schema · platform limits · originality · safety rules
        │      └── any rule fails → "Needs Review" with the reasons shown
        │                           (creator edits or clicks Regenerate; no auto-retry)
        ▼
 Step 5  ATTACH ATTRIBUTION      Sources & Credits block, live link check
        ▼
 Step 6  RENDER                  readable draft + Copy for IG/X + Markdown → Draft Ready
```

### 9.2 Step-by-Step Detail

| Step | What happens | Suggested technology |
|---|---|---|
| **1. Gather source context** | **X / Instagram / Facebook:** post text or caption, top replies/comments, engagement counts and media description (via the platform's configured tier). **Reddit:** post text, top comments, media description. **YouTube:** title, description, tags, top comments, thumbnail description. Transcripts are used only where we're permitted to access them, so the pipeline must work without them. **Blogs:** article text. **Manual Picks:** whatever hybrid extraction returned plus the creator's pasted caption, summary or transcript, and any screenshot description. | Platform APIs; vision-capable LLM for thumbnails and screenshots; cached per post. |
| **2. Ground and localise** | For useful posts, especially **P4**, retrieve matching passages from the curated vet-reference library (including Indian veterinary sources) and the toxic-items/myths list. The prompt may only state health facts these references support. For **all** posts, add the India Localisation Guide, current season/festival context and Indian safety rules (FR-8.10). | Retrieval-augmented generation (RAG): vector database + curated reference library. |
| **3. Generate (one prompt)** | A single, well-structured prompt per format containing: the source context, grounded facts, India Localisation Guide, format template (Section 9.3), brand-voice profile (including the Hinglish toggle), 2–3 approved examples, safety rules and the JSON schema. The model chooses the angle and writes India-adapted content in one pass. | Strong frontier LLM via API (e.g., Claude or similar) with structured/JSON output; prompts versioned. |
| **4. Rules-based validation** | Deterministic checks: (a) valid JSON schema; (b) platform limits (X characters, Instagram caption length, hashtag count, slide count); (c) **originality**: text similarity to the source below a threshold; (d) **safety rules**: P4 disclaimer present, no dosage patterns, no toxic-food errors, emergency guidance present when emergency keywords appear, P6 welfare flag clear, no native-wild-bird keeping; (e) **localisation checks**: no foreign currency or imperial units, no foreign-only helplines or brands; (f) at least one source link present. Any failure sends the draft to **Needs Review** with plain-language reasons. | Schema validator; rules engine (keyword/regex + toxic-items list); embedding or n-gram similarity. |
| **5. Attach attribution** | Add the Sources & Credits block, run a link check, add the credit line for video scripts. | HTTP link checker. |
| **6. Render** | Store the JSON and produce the readable draft, plain-text "Copy for Instagram/X" versions and the Markdown export. | Template renderer. |

**Phase 2 additions (deferred):** LLM-as-judge quality scoring (hook strength, clarity, accuracy, tone), automatic regeneration with judge feedback, and multi-source drafts using topic clusters.

### 9.3 Format Templates (Instagram and X)

| Format | Template structure |
|---|---|
| **Reel — Useful** (15–45 s) | Hook (0–3 s) → 2–4 value beats with on-screen text → payoff → CTA. Narration, on-screen text and shot/B-roll cues per scene. |
| **Reel — Entertainment** (7–20 s) | Setup → the cute/funny moment → caption punchline → loop point. Written as a **recreatable concept** for our own pets or licensed footage, with an audio suggestion. |
| **Carousel** (5–8 slides) | Cover headline → one tip per slide → summary → CTA slide. Caption with hashtags. |
| **Instagram Caption** | Hook line → 2–4 short lines → engagement question → hashtags → credit line. |
| **X Single Post** | One sharp insight or joke within the limit; credit/link. |
| **X Thread** (3–8 posts) | Hook with a promise → one point per post → summary, CTA and sources. |
| **X Quote-Post Caption** | A short caption for **quoting the original post** natively on X. |

### 9.4 Internal JSON Structure (Simplified)

```json
{
  "content_id": "cnt_20261127_0042",
  "source_item_ids": ["rd_xyz789"],
  "manual_pick": false,
  "pet_types": ["cat"],
  "pillars": ["P1"],
  "purpose": "useful",
  "time_sensitivity": "evergreen",
  "locale": "en-IN",
  "tone": "indian_english",
  "localisation_notes": ["adapted US heat tips to Indian summer; °C used"],
  "platform": "instagram",
  "format": "reel_useful",
  "scheduled_for": "2026-11-28",
  "title": "3 Signs Your Cat Actually Trusts You",
  "hook": "Your cat is secretly saying 'I love you'…",
  "scenes": [
    {"start_s": 0, "end_s": 3,  "narration": "…", "on_screen_text": "…", "visual_cue": "close-up of cat slow blinking"},
    {"start_s": 3, "end_s": 10, "narration": "…", "on_screen_text": "Sign 1: The slow blink", "visual_cue": "…"}
  ],
  "caption": "Is your cat saying 'I trust you'? 🐱💛 …",
  "hashtags": ["#CatBehavior", "#CatLovers", "#CatTips"],
  "cta": "Which one does your cat do? Comment below!",
  "disclaimer": null,
  "sources": [
    {"platform": "reddit", "author": "r/cats", "url": "https://…", "published": "2026-11-26", "link_status": "live"}
  ],
  "validation": {"passed": true, "originality_similarity": 0.12, "rule_failures": [], "judge_score": null},
  "meta": {"model": "…", "prompt_version": "reel_useful_v1", "generated_at": "2026-11-27T10:15:00+05:30"}
}
```

`judge_score` stays `null` until Phase 2. In Stage 2, `scenes` feeds text-to-speech and video assembly. In Stage 3, `caption`, `hashtags`, `platform` and `scheduled_for` feed the publishing APIs.

### 9.5 Brand Voice and Learning

- **Brand-voice profile:** set up once from team settings and 3–5 of our best past posts (tone, emoji use, sentence length, words to avoid).
- **Few-shot examples:** the team's top-rated approved drafts are reused as examples per format.
- **Feedback loop:** edits, ratings, discard reasons and missed reasons are logged and periodically summarised into the voice profile and scoring weights.

### 9.6 Handling Entertainment (Cute/Funny) Content Responsibly *(unchanged)*

Most cute and funny trending posts are videos owned by other creators. **Re-uploading them without permission is a copyright and platform-policy risk**, so the tool offers these options instead, in this order of preference:

| Option | Platform | How it works |
|---|---|---|
| **Quote / native share** | X | Quote-post the original with a generated caption. The original stays with its creator and is credited automatically. |
| **Recreate the concept** | Instagram & X | A short script for filming the same idea with our own pets (or licensed/stock, or in Stage 2 AI-generated, footage), credited "Inspired by @creator". |
| **Commentary / text post** | Instagram & X | A funny caption, meme-style text or "top 5 cutest moments this week" roundup that describes and links to the originals rather than embedding their media. |
| **Ask permission to repost** | Instagram | A polite DM/comment draft asking the creator for permission to repost with credit. The item is only marked ready after the creator confirms permission. |

### 9.7 Cost and Performance

- Generating only **selected** posts keeps LLM costs in line with actual usage.
- Phase 1 uses **one generation call per piece** (plus cheap classification and scoring calls in the daily run), with no judge or retry calls.
- Use a smaller, cheaper model for classification and scoring, and a stronger model for generation.
- Cache source context per post, so scheduling the same post in several formats doesn't repeat that work.
- Target: draft ready within **1 minute** of selection for text formats and **2 minutes** for video scripts.

---

## 10. Sample Output

### 10.1 Short-Form Video Script (Instagram Reel)

```
Title: 3 Signs Your Cat Actually Trusts You
Pet: Cat | Pillar: P1 – Understand Your Pet | Format: Reel – Useful (30s) | Evergreen
Source score: Overall 84/100 · Useful 82 · Entertainment 70
Scheduled for: Tomorrow

[0–3s] HOOK (on-screen text): "Your cat is secretly saying 'I love you'…"
[3–10s] Sign 1 — The slow blink. Narration: "When your cat looks at you
        and blinks slowly, that's a sign of trust. Try blinking back!"
[10–18s] Sign 2 — Showing the belly. Narration: "A belly display means
        your cat feels safe — but it's not always an invitation to rub!"
[18–26s] Sign 3 — Head bunting. Narration: "When your cat bumps its head
        on you, it's marking you as family."
[26–30s] CTA: "Which one does your cat do? Comment below!"

Caption: Is your cat saying "I trust you"? 🐱💛 #CatBehavior #CatLovers #CatTips
Credit (description): Inspired by trending posts — see sources below.

Sources & Credits:
1. [Reddit] r/cats — "My cat slow blinks at me every morning" — 2026-11-26 — <URL>
```

### 10.2 Text Post (X Thread)

```
Pet: Dog | Pillar: P5 – Pet Hacks | Format: X thread (5 posts) | Evergreen

1/ 5 dog hacks every pet parent should know 🐶🧵
2/ Freeze a lick mat with plain yoghurt and pumpkin — a calm, mess-free treat
   for bath time.
3/ A rubber glove removes fur from sofas faster than most lint rollers.
4/ Rotate toys weekly so old toys feel "new" again.
5/ Keep a "go bag" with a leash, poop bags, water and treats by the door.

Sources:
- [YouTube] <Channel> — "Budget dog hacks" — <URL>
- [Blog] <Blog name> — "10 dog hacks" — <URL>
```

### 10.3 Entertainment from a Manual Pick (X Quote-Post)

```
Pet: Dog | Pillar: P6 – Cute & Entertainment | Format: X quote-post caption | Time-Sensitive
Source: Manual Pick (Instagram) — added by Priya, 27 Nov 09:12

Caption: Pehli baarish 🌧️ vs. one very confused Indie puppy. The zoomies at the end 😂 #DogsOfIndia #AdoptIndies
Credit: Original by @<handle> on Instagram — <URL>
```

### 10.4 Localised Health Content (P4, Instagram Carousel)

```
Pet: Dog | Pillar: P4 – Pet Problems & Treatments | Format: Carousel (6 slides) | Evergreen
Source: US vet blog on heatstroke (adapted for India) + Google Trends (India) boost

Slide 1: 🌡️ 40°C outside? Your dog feels it more than you do.
Slide 2: Warning signs — heavy panting, drooling, bright red gums, wobbling, vomiting.
Slide 3: Walk before 8 am or after sunset. Test the road with your palm for 5 seconds.
Slide 4: Keep fresh water and shade available. Never leave a dog in a parked car.
Slide 5: Flat-faced breeds (Pugs, Shih Tzus) and older dogs are at higher risk.
Slide 6: 🚨 Collapse or confusion? Go to your nearest vet or 24×7 animal hospital immediately.

Caption: Indian summers are tough on our dogs 🐶☀️ Save this and share with a dog parent.
Disclaimer: This content is for general information only and is not a substitute for
professional veterinary advice.
#DogsOfIndia #DogCare #SummerSafety #IndianPets

Sources & Credits:
1. [Blog] <US vet blog> — "Heatstroke in dogs" — <URL>
```

---

## 11. Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Reliability** | The daily run finishes on ≥ 99% of days. If a source fails, the run completes with the others. |
| **Performance** | The daily run finishes within 30 minutes. The dashboard loads in < 2 s. Quick Add URL returns a result (or the manual fallback prompt) within 15 s. |
| **Scale (internal)** | Sized for one team (~5–20 users) and roughly 5,000–20,000 ingested items per day. No multi-tenant scaling is needed. |
| **Freshness** | Trends come from the last 24–72 hours (evergreen blog content up to 14 days). |
| **Resilience** | A Tier 3 connector breaking (e.g., page layout change) must not fail the daily run; the failure is alerted and the platform is skipped for that run. |
| **Security** | Company SSO sign-in; encryption in transit and at rest; API keys stored in a secrets manager. |
| **Privacy** | Store only public content metadata needed for scoring and attribution, plus creator-pasted text; don't build profiles of individual users from scraped data; comply with India's DPDP Act 2023 and other applicable laws. |
| **Compliance** | Use official APIs or licensed providers where available; Tier 3 public-page scraping only under the approved Scraping SOP (Appendix A); no login-based scraping or access-control circumvention; no downloading or re-publishing of other creators' media. |
| **Auditability** | Every piece can be traced to its source items, scores, prompt version and model version. |
| **Observability** | Logs and alerts per pipeline step; daily run reports. |

---

## 12. System Architecture (High Level)

A single internal web application with background jobs; no multi-tenant layer.

| Layer | Components |
|---|---|
| **Scheduler / Jobs** | Simple scheduled job runner (cron + job queue) for the daily run, rollover job and on-demand generation tasks. |
| **Connectors** | **X, Instagram and Facebook connectors with three switchable tiers** (official API / licensed provider / public-page scraper with polite, rate-limited fetching and parsers); Reddit Data API; YouTube Data API; RSS/Atom reader + crawler; Google Trends API, India (or fallback provider); **Quick Add extractor** (API/oEmbed → provider → public page → manual fallback). |
| **Processing** | Normalisation, de-duplication (hashing + embedding similarity), pet/pillar classifiers, Evergreen/Time-Sensitive classifier, safety and welfare pre-filter. |
| **Scoring & Brief** | Multi-factor scoring, per-source normalisation, Google Trends matching, ~50 selection with pillar balancing, Top 10 builder (Manual Picks + diversity rule). |
| **Queue Service** | 3-day queue, smart rollover (Evergreen roll / Time-Sensitive 48 h expiry), Missed/Archive, discard/restore, capacity checks, generation triggers. |
| **AI Generation** | Source-context builder, RAG grounding, **India Localisation Guide and festival calendar**, one-prompt structured generation, rules-based validator (incl. localisation checks), attribution and link checker. |
| **Storage** | One relational database (e.g., PostgreSQL) with a vector extension for embeddings; small file storage for screenshots and Markdown exports. |
| **Application** | Web dashboard (Daily Brief, Explore More, 3-Day Queue, Missed/Archive, Content Detail, Settings); notifications (email/Slack). |

---

## 13. Data Model (Key Entities)

| Entity | Key Fields |
|---|---|
| **User** | id, name, email, is_health_reviewer |
| **TeamSettings** (single row) | timezone, locale (en-IN), hinglish_tone, pets & weights, sub_categories, scoring_preset, custom_weights, brand_voice, daily_capacity, run_time, notification prefs |
| **Source** | id, type (x/instagram/facebook/reddit/youtube/rss/google_trends), identifier, pet_types[], enabled |
| **ConnectorConfig** | platform, active_tier (api/provider/scrape), tier3_legal_approved, last_status, last_error |
| **LocalisationGuide / FestivalCalendar** | rule_id, global_pattern, india_adaptation; event, start_date, end_date, tags |
| **IngestedItem** | id, source_type, url, author, published_at, text, media_type, metrics{}, pet_type, pillars[], time_sensitivity, language, hash, embedding |
| **ManualPick** | id, item_id, url, platform, added_by, added_at, extraction_level (api/provider/page/manual), pasted_caption, pasted_summary, pasted_transcript, screenshot_ref, pinned_until |
| **TrendSignal** | id, run_id, topic, region, interest_series, rising_flag |
| **ItemScore** | item_id, run_id, overall, usefulness, entertainment, momentum, search_demand, cross_source, content_potential, novelty, credibility_safety, audience_fit, india_relevance, purpose, explanation, rank, in_top10 |
| **Run** | id, started_at, finished_at, status, stats{}, report |
| **QueueItem** | id, item_id, format, platform, scheduled_day, position, time_sensitivity, expires_at, status (selected/generating/draft_ready/needs_review/approved/posted/missed/discarded), rollover_count, posted_url, discard_reason, missed_at |
| **ContentPiece** | id, queue_item_id, content_json, rendered_text, validation{}, status, prompt_version, model_version |
| **Attribution** | content_id, url, platform, author, snippet, link_status, checked_at |
| **Feedback** | content_id, user_id, rating, reason, created_at |

---

## 14. Success Metrics (KPIs)

| Metric | Target (3 months after launch) |
|---|---|
| Daily run success rate | ≥ 99% |
| Content pieces with valid source links | 100% |
| Safety incidents (unsafe health advice published) | 0 |
| Posts published per week on Instagram + X using PetPulse | Team target (to be set; e.g., ≥ 20) |
| Time from opening the Daily Brief to the first scheduled pick | ≤ 10 minutes |
| Creator time saved on research and drafting | ≥ 2 hours per creator per day (self-reported) |
| Drafts passing rules-based validation first time | ≥ 85% |
| Drafts approved without major edits | ≥ 70% |
| Share of selected items that reach "Posted" | ≥ 60% |
| Time-sensitive items moved to Missed | ≤ 20% of time-sensitive picks |
| Share of Top 10 items creators actually schedule | ≥ 40% |
| Entertainment (P6) share of posted content | Within the chosen preset's range |
| Drafts needing no manual localisation fixes | ≥ 85% |
| Days each of X, Instagram and Facebook connectors deliver data | ≥ 90% of runs |

---

## 15. Release Plan

| Phase | Scope | Indicative Timeline |
|---|---|---|
| **Phase 0 – Setup** | Apply for **X API, Instagram Graph API and Facebook Page Public Content Access**; evaluate a licensed social-data provider; **set up Tier 3 scrapers under the Scraping SOP**; Reddit and YouTube API access; apply for Google Trends API alpha; curate global + Indian seed sources; build vet-reference, toxic-items and **India Localisation Guide / festival calendar**. Per-platform tier decision at the end of Phase 0. | Weeks 1–3 |
| **Phase 1 – MVP (Stage 1)** | Dogs + Cats; **X, Instagram, Facebook (tiered connectors), Reddit, YouTube, RSS/blogs** (+ Google Trends India if access is granted); **Quick Add URL with hybrid extraction, pinned with no cap**; **India localisation (Section 7.12)**; multi-factor scoring of ~50; **Top 10 Daily Brief + Explore More**; diversity rule; 3-day queue with **smart rollovers** and discard; **one-prompt generation + rules-based validation**; Reel scripts, captions, X posts/threads, P6 formats; attribution, vet and welfare safety; **Markdown export + Copy for IG/X**; internal JSON storage. | Weeks 4–11 |
| **Phase 2 – v1.0 (Stage 1)** | Add Birds; carousels and narration transcripts; **topic clustering**; **LLM-as-judge with auto-retry**; brand-voice learning loop; notifications; suggested picks. | Weeks 12–18 |
| **Phase 3 – v1.5 (Stage 1)** | More pets, multi-language (Hindi and others), A/B variants, health-reviewer workflow. | Weeks 19–24 |
| **Phase 4 – v2.0 (Stage 2)** | **Automated video and audio creation** from scripts/transcripts; image generation for carousels and thumbnails. | Future |
| **Phase 5 – v3.0 (Stage 3)** | **Automated posting** to Instagram and X; performance feedback into scoring. | Future |

---

## 16. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Google Trends API is alpha and access isn't guaranteed | Medium | Apply early; design scoring to work without it (FR-2.11); optional licensed Trends data provider as fallback. |
| X / Meta API access denied, too costly or too limited | High | Tiered connectors: licensed provider, then Tier 3 public pages (under the Scraping SOP); Quick Add URL as a manual safety net. |
| **Tier 3 scraping: terms-of-use breach, IP blocking, legal letters, account action** | High | Approved Scraping SOP (Appendix A); logged-out public pages only; no login or CAPTCHA bypass; polite rate limits; minimal data stored; immediate stop on any platform or legal request; prefer Tier 1/2 wherever possible. |
| Tier 3 scrapers break when sites change layout | Medium | Monitoring and alerts; run continues without the platform; parser fixes tracked as routine maintenance. |
| Meta blocks Quick Add extraction | Medium | Hybrid extraction with a manual paste fallback; the link is still kept for attribution. |
| Many Manual Picks push automated trends out of the brief (no cap, by design) | Low | Automated posts stay fully visible in Explore More; brief header shows "N Manual Picks · M automated in Explore More". |
| Near-duplicate topics in the Top 10 without clustering | Medium | Lightweight diversity rule (FR-3.14) until clustering arrives in Phase 2. |
| Lower draft quality without LLM-as-judge | Medium | Strong single prompt with examples, strict rules-based validation, Needs Review queue, human review before posting. |
| YouTube transcripts often not available to us | Low | Pipeline works from titles, descriptions, comments and thumbnails; creators can paste transcripts for Manual Picks. |
| Copyright / plagiarism concerns | High | Transformative generation; originality check; mandatory attribution; no re-use of source media. |
| Re-uploading other creators' cute/funny videos | High | Quote-posts, recreated concepts, commentary posts and permission requests (Section 9.6). |
| Inaccurate or harmful pet-health advice | High | Safety rules, toxic-items knowledge base, trusted-reference grounding, disclaimers, Needs Review, optional health reviewer. |
| Poor localisation (foreign advice presented as Indian, cultural missteps) | Medium | India Localisation Guide, localisation rule checks, cultural-sensitivity rules, human review before posting. |
| Time-sensitive items expiring unnoticed | Low | "About to expire" notifications; Missed tab with Reschedule. |
| Source links breaking after delivery | Low | Link re-checks on rollover; flag affected pieces. |

---

## 17. Assumptions and Dependencies

- Reddit Data API and YouTube Data API access can be obtained on terms that suit our internal, business use. Reddit's terms for commercial use must be confirmed in Phase 0.
- Google Trends API alpha access may or may not be granted. The product must work without it.
- X API access needs a paid tier. Meta Graph API access (Instagram hashtag search, Facebook Page Public Content Access) needs a registered Meta app, a business account and app review. Any of these may be refused or limited, which is why tiered connectors exist.
- Tier 3 scraping is approved under the Scraping SOP. The team accepts that it is against the platforms' terms of use and may be blocked at any time.
- An LLM provider is available for classification, scoring and generation.
- A curated veterinary reference set and toxic-items knowledge base will be built and maintained, ideally with a veterinary advisor.
- Creators review every piece and post manually in Stage 1.

---

## 18. Open Questions and Decisions Needed

**Decided:** X, Instagram and Facebook are in the MVP (tiered connectors); no cap on Manual Picks; content is sourced globally and localised for India (v1.4). Tier 3 scraping is approved under the Scraping SOP (v1.5).

| # | Question | Current assumption in this PRD |
|---|---|---|
| 1 | Budget for the **X API** paid tier and/or a **licensed social-data provider**? | To be decided in Phase 0. |
| 2 | Should the **Hinglish tone** be on by default for captions? | Off by default; toggle available. |
| 3 | Should **Indian regional focus** go further (e.g., city-specific content for Mumbai, Delhi, Bengaluru)? | No; India-wide for now. |
| 4 | Keep the **lightweight Top 10 diversity rule** (max 2 per topic) in Phase 1? | Kept as "Should". |
| 5 | Will we work with an **Indian veterinary advisor** for the reference library and P4 review? | Recommended. |
| 6 | Which Indian language comes after English? | Hindi first (Phase 3). |
| 7 | Should creators be able to set "never cover" topics? | Not in Phase 1. |
| 8 | Should Suggested Picks be auto-added to the queue? | No, only after a creator accepts them. |

---

## 19. Glossary

| Term | Definition |
|---|---|
| **Daily Brief / Top 10** | The default daily view: all Manual Picks first (no cap), then the highest-scoring automated posts until it reaches 10 items. |
| **Explore More** | Tab with the remaining scored posts (~40) beyond the Top 10. |
| **Manual Pick** | A post a creator added through Quick Add URL. Pinned to the top of the brief with no cap; skips momentum ranking; still safety-checked. |
| **Integration Tier** | How a platform connector gets data: Tier 1 official API, Tier 2 licensed provider, Tier 3 public-page scraping. |
| **India Localisation Guide** | Rules and examples for adapting global content for Indian pet owners (climate, festivals, breeds, units, money, laws, language). |
| **India Relevance** | Part of the Audience Fit score: how well a topic fits or can be adapted for Indian pet owners. |
| **Quick Add URL** | Feature for pasting a link from any platform, with hybrid extraction and a manual fallback. |
| **Search Demand** | Scoring factor from Google Trends (India) showing rising search interest in a post's topic. |
| **Trend Momentum** | Factor showing how strongly and quickly a post is gaining engagement. |
| **Overall Score** | Weighted combination of factor scores, gated by Credibility & Safety. |
| **Evergreen** | A queue item whose value doesn't depend on timing. It rolls over until posted or discarded. |
| **Time-Sensitive Trend** | A queue item tied to a passing trend. It moves to Missed/Archive 48 h after the start of its scheduled day if not posted. |
| **3-Day Queue** | The rolling plan for Today, Tomorrow and Day After Tomorrow. |
| **Content Pillar** | One of the six thematic categories all content maps to. |
| **Attribution Block** | The section in each output listing and linking the original sources. |
| **Run** | One full execution of the daily pipeline. |

---

## Appendix A – Scraping SOP (Tier 3 Connectors)

**Status:** Approved by the product owner (v1.5). Applies to every Tier 3 connector (X, Instagram, Facebook and any other site), and to Quick Add URL when it falls back to fetching a public page.

### A.1 Scope and Purpose

Tier 3 is used only to collect **publicly visible pet posts** for trend scoring and attribution, when the official API (Tier 1) or a licensed provider (Tier 2) is unavailable, insufficient or not yet set up.

### A.2 Allowed

- Fetching **publicly visible, logged-out** pages: post or reel URLs, public profile/page/hashtag pages.
- Extracting only: post URL, author handle/page name, caption/text, post time, public engagement counts, media type, thumbnail/preview URL, and top public comments for context.
- Identifying ourselves with a consistent user agent and fetching from our own infrastructure.

### A.3 Not Allowed

- Logging in, or using personal, fake, purchased or bulk accounts.
- Bypassing CAPTCHAs, logins, paywalls, rate limits or IP blocks (no CAPTCHA-solving services, no rotating residential proxies to dodge blocks).
- Collecting private content, DMs, private groups, or personal data beyond the handle needed for attribution (no emails, phone numbers or follower lists).
- Building profiles of individual users, or using scraped data for anything other than trend scoring and attribution.
- Downloading, storing or re-publishing other creators' videos or images (thumbnail URLs may be stored, not the media).

### A.4 Operating Rules

| Rule | Default |
|---|---|
| Request rate | Max 1 request every 3–5 seconds per platform, with random jitter; daily request budget per platform (e.g., 2,000). |
| Schedule | Inside the daily run window only (plus on-demand Quick Add fetches). |
| On block / CAPTCHA / HTTP 429 | Stop that platform for the rest of the run, back off for at least 24 hours, and alert the team. No retry tricks. |
| Data retention | Raw page HTML is discarded after parsing (kept max 24 hours for debugging). Parsed fields are kept only as long as needed for scoring, queueing and attribution (default 90 days, then deleted except for items linked to posted content). |
| Logging | Every Tier 3 request is logged (URL, time, status) for audit. |
| `robots.txt` | Checked and recorded; the team decides per platform whether to follow it, and the decision is logged in ConnectorConfig. |

### A.5 Incident Response

1. **Cease-and-desist letter, platform warning or legal notice:** turn off Tier 3 for that platform **immediately**, notify the product owner, keep the logs, and don't turn it back on without written approval.
2. **Takedown or deletion request from a creator:** delete their stored data within 7 days and add them to an exclusion list.
3. **Persistent blocking:** switch the platform to Tier 1/2 or rely on Quick Add URL; don't escalate evasion.

### A.6 Ownership and Review

- **SOP owner:** product owner (approver of v1.5). **Technical owner:** engineering lead for connectors.
- Reviewed **every quarter**, and whenever a platform changes its terms or blocks us, or a Tier 1/2 option becomes available (in which case it should be preferred).

---

*End of document.*
