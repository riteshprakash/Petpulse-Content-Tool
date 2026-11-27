// Playwright helpers for wave-gate reports. Copy next to your Playwright specs.
// Metadata is stored as test annotations and screenshots as test attachments, so
// the standard Playwright JSON reporter carries everything wave-gate needs.
import { Page, test } from "@playwright/test";

export type Meta = {
  /** Requirement or story IDs this test verifies, e.g. ["FR-4.7"]. */
  requirements?: string[];
  /** User type, e.g. "P4 External Reviewer". */
  persona?: string;
  /** UI | UX | Functionality | Role/Security | Safety. */
  category?: string;
  /** unit | property-based | integration | api | ui | regression. */
  type?: string;
  expected?: string;
  actual?: string;
  /** Mark when the test exercises a stub or mock (must be user-approved). */
  stub?: boolean;
  /** Human-readable steps, if not using test.step(). */
  steps?: string[];
};

/** Attach report metadata to the current test. Call at any point in the test. */
export function meta(m: Meta): void {
  const a = test.info().annotations;
  if (m.requirements?.length) a.push({ type: "requirements", description: m.requirements.join(",") });
  if (m.persona) a.push({ type: "persona", description: m.persona });
  if (m.category) a.push({ type: "category", description: m.category });
  if (m.type) a.push({ type: "type", description: m.type });
  if (m.expected) a.push({ type: "expected", description: m.expected });
  if (m.actual) a.push({ type: "actual", description: m.actual });
  if (m.stub) a.push({ type: "stub", description: "true" });
  for (const s of m.steps ?? []) a.push({ type: "step", description: s });
}

let counter = 0;
function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "shot";
}

/** Capture a full-page screenshot from the running app and attach it with a caption. */
export async function evidence(page: Page, caption: string): Promise<string> {
  const info = test.info();
  const file = info.outputPath(`${String(++counter).padStart(2, "0")}-${slug(caption)}.png`);
  await page.screenshot({ path: file, fullPage: true });
  await info.attach(caption, { path: file, contentType: "image/png" });
  return file;
}

// ---------- Walkthrough helpers ----------

/** Declare which feature (from the wave feature map) this walkthrough test demonstrates. */
export function feature(id: string, why?: string, requirements?: string[]): void {
  const a = test.info().annotations;
  a.push({ type: "feature", description: id });
  if (why) a.push({ type: "why", description: why });
  if (requirements?.length) a.push({ type: "requirements", description: requirements.join(",") });
}

/** One walkthrough step: performs nothing itself, captures and captions the current screen. */
export const step = evidence;
