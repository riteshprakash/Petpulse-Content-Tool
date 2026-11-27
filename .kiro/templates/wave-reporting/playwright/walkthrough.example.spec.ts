// Example walkthrough for one wave. Name the file wave-<n>.spec.ts inside the
// walkthrough folder. One test per feature in the wave feature map.
import { expect, test } from "@playwright/test";
import { feature, step } from "../reporting";

test("W1-F1 Sign up and sign in", async ({ page }) => {
  feature("W1-F1", "Users can create an account and return to it.", ["FR-1", "FR-2"]);
  await page.goto("/signup");
  await step(page, "1. The sign-up form");
  await page.getByLabel("Email").fill("walkthrough@example.com");
  await page.getByLabel("Password").fill("Walkthrough1!");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Check your email")).toBeVisible();
  await step(page, "2. After submitting: verification email requested");
});

// Waves without a UI: demonstrate the API through its interactive docs page.
test("W0-F1 Health check endpoint", async ({ page, request }) => {
  feature("W0-F1", "Operators can confirm the service and its dependencies are up.", ["NFR-1"]);
  const res = await request.get("http://localhost:8000/health");
  expect(res.ok()).toBeTruthy();
  await page.goto("http://localhost:8000/docs");
  await step(page, "1. Interactive API docs listing the health endpoint");
});
