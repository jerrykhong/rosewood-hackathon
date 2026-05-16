import { expect, type Page, test } from "@playwright/test";

test.describe("frontend production UI audit", () => {
  test("memory console controls, portraits, tabs, and error surfaces", async ({ page }, testInfo) => {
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
    await page.getByRole("button", { name: /Reset the stage/i }).click();
    await expect(page.getByRole("heading", { name: /Sarah Smith/i })).toBeVisible();
    await expect(page.getByText("Living profile · 4 events")).toBeVisible();
    await expect(page.getByText("B01", { exact: true }).first()).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await page.screenshot({ path: testInfo.outputPath("desktop-memory-console.png"), fullPage: true });

    for (const name of [
      "Sarah Smith",
      "Elena Marquez",
      "Marcus Chen",
      "The Whitaker Family",
      "R. Sato Household",
      "Isabel Harding",
      "Priya Nair",
      "Avery Brooks",
      "Nadia Laurent"
    ]) {
      await page.getByRole("button", { name: new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") }).click();
      await expect(page.getByRole("heading", { name: new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") })).toBeVisible();
    }

    await page.getByRole("button", { name: /Sarah Smith/i }).click();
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

    for (const tab of ["On file", "Run sheet", "On the floor", "Permissions"]) {
      await page.getByRole("button", { name: tab }).click();
      await expect(page.getByRole("button", { name: tab })).toHaveClass(/is-active/);
    }

    await page.getByRole("button", { name: /Read the recommendation/i }).click();
    await expect(page.locator(".email-card")).toBeVisible();
    await page.getByRole("button", { name: "×" }).click();

    await page.getByRole("button", { name: /Demo · sensitive source/i }).click();
    await expect(page.getByText(/Will not be sent/i)).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("desktop-complete.png"), fullPage: true });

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
