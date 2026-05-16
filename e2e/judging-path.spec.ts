import { expect, test } from "@playwright/test";

test("3-minute judging path reaches one-click dispatch", async ({ page }) => {
  await page.goto("/portal");
  await page.getByRole("button", { name: /Reset the stage/i }).click();
  await expect(page.getByRole("button", { name: /Reset the stage/i })).toBeEnabled();
  await expect(page.getByRole("heading", { name: /Today's guest operations/i })).toBeVisible();
  await expect(page.getByText(/Room 4101 · Harbour Suite/i).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Sarah Smith/i })).toBeVisible();
  await expect(page.getByText("B10", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("91%").first()).toBeVisible();
  await expect(page.getByText(/In house/i).first()).toBeVisible();
  const todayNote = "Hold the birthday amenity until Sarah confirms departure timing.";
  await page.getByLabel(/Today service notes/i).fill(todayNote);
  await page.keyboard.press("Enter");
  await expect(page.getByText(`Staff note: ${todayNote}`)).toBeVisible();

  const apiPosts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().includes("/api/")) {
      apiPosts.push(request.url());
    }
  });

  await expect(page.getByRole("button", { name: /Push to Front desk queue/i })).toHaveCount(0);
  await expect(page.getByText("Desk owned", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: /Restaurants \/ Bars/i }).click();
  await page.getByRole("button", { name: /Push to DarkSide manager/i }).click();
  await expect(page.getByText(/Memory packet delivered/i)).toBeVisible();
  await expect(page.getByText(/DarkSide, live jazz/i).first()).toBeVisible();
  await expect(page.getByText(/delivered now/i)).toBeVisible();
  await page.getByRole("tab", { name: /Spa/i }).click();
  await page.getByRole("button", { name: /Push to Spa desk/i }).click();
  await expect(page.getByRole("button", { name: /Check out Sarah/i })).toHaveCount(0);
  await page.getByRole("tab", { name: /Housekeeping/i }).click();
  await page.getByRole("button", { name: /Push to Housekeeping coordinator/i }).click();
  await expect(page.getByRole("button", { name: /Check out Sarah/i })).toHaveCount(0);

  await page.getByRole("tab", { name: /Front Desk/i }).click();
  await page.getByRole("button", { name: /Check out Sarah/i }).first().click();
  await expect
    .poll(() => apiPosts.some((url) => url.includes("/api/guests/guest_first_timer/events/checkout")))
    .toBe(true);
  await expect(page.getByText(/Post-stay/i).first()).toBeVisible();

  await page.getByRole("button", { name: /Booking \/ Sales/i }).click();
  await expect(page.getByRole("heading", { name: /Booking and sales follow-up/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /Check out first/i })).toHaveCount(0);
  const memoryNote =
    "Reference Sarah's birthday stay warmly, add a private V&A design morning, and keep outreach anchored to Hong Kong, DarkSide, and Scarfes.";
  await page.getByLabel(/Relationship memory notes/i).fill(memoryNote);
  await page.keyboard.press("Enter");
  await expect(page.getByText(/Preview regenerated/i).first()).toBeVisible();
  await expect(page.getByText(memoryNote).first()).toBeVisible();
  await page.getByRole("button", { name: /Draft personalized communication/i }).click();
  await expect
    .poll(() => apiPosts.some((url) => url.includes("/api/guests/guest_first_timer/recommendation-email")))
    .toBe(true);
  await expect(page.getByText(/Your next Rosewood moment: London awaits/i)).toBeVisible();
  await expect(page.locator(".email-card").getByText(/Scarfes Bar/i).first()).toBeVisible();
  await expect(page.locator(".email-card").getByText(/Paris|Crillon/i)).toHaveCount(0);

  await page.getByRole("button", { name: "×" }).click();
});
