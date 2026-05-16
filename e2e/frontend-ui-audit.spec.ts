import { expect, type Page, test } from "@playwright/test";

test.describe("frontend production UI audit", () => {
  test("portal day-of and post-stay surfaces render without errors", async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") {
        errors.push(`console: ${message.text()}`);
      }
    });
    page.on("response", (response) => {
      const status = response.status();
      const url = response.url();
      if (status >= 400 && !url.includes("favicon")) {
        errors.push(`network ${status}: ${url}`);
      }
    });

    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Rosewood Living Profile/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Open hotel portal/i })).toBeVisible();

    await page.goto("/portal");
    await page.getByRole("button", { name: /Reset the stage/i }).click();
    await expect(page.getByRole("button", { name: /Reset the stage/i })).toBeEnabled();
    await expect(page.getByRole("heading", { name: /Today's guest operations/i })).toBeVisible();
    await expect(page.getByText(/Saturday · 2026/i)).toBeVisible();
    await expect(page.getByText(/Room 4101 · Harbour Suite/i).first()).toBeVisible();
    await expect(page.getByText(/Reservations/i).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /Sarah Smith/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Front Desk/i })).toBeVisible();
    await expect(page.getByLabel(/Today service notes/i)).toBeVisible();
    await expect(page.getByRole("tab", { name: /Restaurants \/ Bars/i })).toBeVisible();
    await expect(page.getByRole("tab", { name: /Spa/i })).toBeVisible();
    await expect(page.getByRole("tab", { name: /Housekeeping/i })).toBeVisible();
    await expect(page.getByText(/birthday/i).first()).toBeVisible();
    await expect(page.getByText("B10", { exact: true }).first()).toBeVisible();
    await expect(page.getByText(/In house/i).first()).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await page.screenshot({ path: testInfo.outputPath("desktop-portal-today.png"), fullPage: true });

    await expect(page.getByRole("button", { name: /Push to Front desk queue/i })).toHaveCount(0);
    await page.getByRole("tab", { name: /Restaurants \/ Bars/i }).click();
    await expect(page.getByText(/DarkSide manager/i)).toBeVisible();
    await page.getByRole("button", { name: /Push to DarkSide manager/i }).click();
    await expect(page.getByRole("heading", { name: /Restaurants \/ Bars/i })).toBeVisible();
    await expect(page.getByText(/Memory packet delivered/i)).toBeVisible();
    await expect(page.getByText(/DarkSide, live jazz/i).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /Check out Sarah/i })).toHaveCount(0);
    await expect(page.getByText(/delivered now/i)).toBeVisible();
    await page.getByRole("tab", { name: /Spa/i }).click();
    await expect(page.getByRole("heading", { name: /Spa/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Check out Sarah/i })).toHaveCount(0);
    await page.getByRole("tab", { name: /Housekeeping/i }).click();
    await expect(page.getByRole("heading", { name: /Housekeeping/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Push to Housekeeping coordinator/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Check out Sarah/i })).toHaveCount(0);

    await page.getByRole("button", { name: /Booking \/ Sales/i }).click();
    await expect(page.getByRole("heading", { name: /Booking and sales follow-up/i })).toBeVisible();
    await expect(page.getByText(/3 months/i).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /Check out first/i })).toHaveCount(0);
    await expect(page.getByLabel(/Relationship memory notes/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Draft personalized communication/i })).toBeEnabled();
    await page.screenshot({ path: testInfo.outputPath("desktop-portal-post.png"), fullPage: true });

    await page.goto("/console");
    await page.getByRole("button", { name: /Reset the stage/i }).click();
    await expect(page.getByRole("button", { name: /Reset the stage/i })).toBeEnabled();
    await expect(page.getByRole("button", { name: /Demo · skip the wait/i })).toHaveCount(0);
    await expect(page.getByText(/Living profile · \d+ events/)).toBeVisible();
    await expect(page.locator(".rail-card")).toHaveCount(9);
    await expect(page.getByRole("button", { name: /Open the file/i })).toBeEnabled();
    await page.getByRole("button", { name: /Open the file/i }).click();
    await expect(page.getByRole("button", { name: /Prepare staff handoff/i })).toBeEnabled();
    await page.getByRole("button", { name: /Prepare staff handoff/i }).click();
    await expect(page.getByText(/On the desk/i).first()).toBeVisible();
    await page.getByRole("button", { name: /Read the recommendation/i }).click();
    await expect(page.locator(".email-card")).toBeVisible();
    await page.getByRole("button", { name: "×" }).click();

    expect(errors).toEqual([]);
  });
});

async function assertNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const root = document.documentElement;
    const body = document.body;
    return Math.max(root.scrollWidth, body.scrollWidth) - window.innerWidth;
  });
  expect(overflow).toBeLessThanOrEqual(1);
}
