import { expect, test } from "@playwright/test";

test("3-minute judging path reaches one-click dispatch", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Reset the stage/i }).click();
  await expect(page.getByRole("heading", { name: /Sarah Smith/i })).toBeVisible();
  await expect(page.getByText("B01", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Primary").first()).toBeVisible();
  await expect(page.getByText("52%").first()).toBeVisible();

  const apiPosts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().includes("/api/")) {
      apiPosts.push(request.url());
    }
  });

  await page.getByRole("button", { name: /Open the file/i }).click();
  await expect(page.getByText(/A note before next London/i)).toBeVisible();
  await page.getByRole("button", { name: /Demo · skip the wait/i }).click();
  await expect(page.getByRole("button", { name: /Compose a note/i })).toBeEnabled();
  await page.getByRole("button", { name: /Compose a note/i }).click();
  await expect(page.getByText(/When London brings you back/i)).toBeVisible();
  await page.getByRole("button", { name: /Brief in voice/i }).click();
  await expect(page.getByText(/First-time guest, two nights/i)).toBeVisible();
  await page.getByRole("button", { name: /Clear the desk/i }).click();
  await expect(page.getByRole("button", { name: /Hand to the team/i })).toBeEnabled();
  await page.getByRole("button", { name: /Hand to the team/i }).click();
  await expect(page.getByText(/With the team/i).first()).toBeVisible();
  expect(apiPosts).toEqual([]);

  await page.getByRole("button", { name: /Elena Marquez/i }).click();
  await page.getByRole("button", { name: /Open the file/i }).click();
  await expect
    .poll(() => apiPosts.some((url) => url.includes("/api/guests/guest_jazz_design/events/checkout")))
    .toBe(true);
  await expect(page.getByText(/What we carry · 2 on file/i)).toBeVisible();

  await page.getByRole("button", { name: /Demo · skip the wait/i }).click();
  await expect(page.getByRole("button", { name: /Compose a note/i })).toBeEnabled();
  await page.getByRole("button", { name: /Compose a note/i }).click();
  await expect(page.getByText(/Cleared, with notes/i)).toBeVisible();

  await page.getByRole("button", { name: /Brief in voice/i }).click();
  await expect(page.getByText(/Brief for the team/i)).toBeVisible();
  await page.getByRole("button", { name: /Clear the desk/i }).click();
  await expect(page.getByRole("button", { name: /Hand to the team/i })).toBeEnabled();
  await page.getByRole("button", { name: /Hand to the team/i }).click();
  await expect(page.getByText(/With the team/i).first()).toBeVisible();

  await page.getByRole("button", { name: /Read the recommendation/i }).click();
  await expect(page.getByText(/A London stay shaped around jazz/i)).toBeVisible();

  await page.getByRole("button", { name: "×" }).click();
  await page.getByRole("button", { name: /Demo · sensitive source/i }).click();
  await expect(page.getByText(/Will not be sent/i)).toBeVisible();
  await expect(page.getByText(/REDACTED/i)).toBeVisible();
});
