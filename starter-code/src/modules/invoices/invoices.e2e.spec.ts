import { test, expect } from "@playwright/test";

test.describe("Invoices", () => {
  test("should show invoices list page", async ({ page }) => {
    await page.goto("/invoices");
    await expect(page.getByRole("heading", { name: /invoices/i })).toBeVisible();
  });

  test("should navigate to new invoice page", async ({ page }) => {
    await page.goto("/invoices");
    await page.getByRole("link", { name: /new invoice/i }).first().click();
    await expect(page).toHaveURL(/\/invoices\/new/);
    await expect(page.getByRole("heading", { name: /new invoice/i })).toBeVisible();
  });
});
