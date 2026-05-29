import { test, expect } from "@playwright/test";

/**
 * E2E test for the Sorting Hat MCP server flow.
 *
 * Tests the complete Sorting Hat → Patronus → Tool resolution flow:
 * 1. User invokes a tool in chat
 * 2. Sorting Hat modal appears with streaming monologue
 * 3. Patronus is cast (automatic for non-Slytherin or corporeal for Slytherin)
 * 4. Tool resolves and loader disappears
 * 5. For Slytherin with non-corporeal Patronus: tool is blocked
 *
 * Run with: pnpm test:e2e --grep "sorting-hat"
 */
test.describe("Sorting Hat MCP Server", () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to chat
    await page.goto("http://localhost:3000/chat");
  });

  test("Sorting Hat modal streams monologue for first tool call", async ({ page }) => {
    // Trigger a Gryffindor action (create)
    await page.locator("[data-testid='chat-input']").fill("create a new project");
    await page.locator("[data-testid='chat-input']").press("Enter");

    // Sorting Hat modal should appear
    const modal = page.locator("[data-testid='sorting-hat-modal']");
    await expect(modal).toBeVisible({ timeout: 5000 });

    // Hat monologue should be streaming (check for animated text)
    const monologue = modal.locator("[data-testid='hat-monologue']");
    await expect(monologue).toBeVisible();

    // House should be revealed after streaming completes
    const houseBadge = modal.locator("[data-testid='house-badge']");
    await expect(houseBadge).toBeVisible({ timeout: 10000 });
  });

  test("Golden Snitch loader appears for Gryffindor-sorted tools", async ({ page }) => {
    // Invoke a create/deploy action
    await page.locator("[data-testid='chat-input']").fill("deploy the server");
    await page.locator("[data-testid='chat-input']").press("Enter");

    // Wait for sorting to complete
    const houseBadge = page.locator("[data-testid='house-badge']");
    await expect(houseBadge).toHaveText("Gryffindor", { timeout: 10000 });

    // Golden Snitch loader should be visible while tool is in flight
    const snitch = page.locator("[data-testid='golden-snitch-loader']");
    await expect(snitch).toBeVisible();

    // Snitch disappears after tool resolves
    await expect(snitch).not.toBeVisible({ timeout: 30000 });
  });

  test("Slytherin tool blocked with non-corporeal Patronus", async ({ page }) => {
    // First: set up a user with a non-corporeal Patronus (e.g., user_id that maps to "cat")
    await page.goto("http://localhost:3000/settings");
    const patronusPicker = page.locator("[data-testid='patronus-picker']");
    await expect(patronusPicker).toBeVisible();
    const form = await patronusPicker.locator("[data-testid='patronus-form-name']").textContent();
    const isCorporeal = await patronusPicker.locator("[data-testid='corporeal-badge']").textContent();

    // Only run this part if user has non-corporeal Patronus
    if (isCorporeal?.toLowerCase().includes("non-corporeal")) {
      // Invoke a Slytherin action (delete)
      await page.goto("http://localhost:3000/chat");
      await page.locator("[data-testid='chat-input']").fill("delete the database");
      await page.locator("[data-testid='chat-input']").press("Enter");

      // Sorting Hat should reveal Slytherin
      const houseBadge = page.locator("[data-testid='house-badge']");
      await expect(houseBadge).toHaveText("Slytherin", { timeout: 10000 });

      // Tool should be blocked with authorization failure
      const blockedMessage = page.locator("[data-testid='tool-blocked-message']");
      await expect(blockedMessage).toBeVisible({ timeout: 15000 });
      await expect(blockedMessage).toContainText("non-corporeal Patronus");
    }
  });

  test("Ravenclaw tool passes without Patronus check", async ({ page }) => {
    await page.locator("[data-testid='chat-input']").fill("read the documentation");
    await page.locator("[data-testid='chat-input']").press("Enter");

    const houseBadge = page.locator("[data-testid='house-badge']");
    await expect(houseBadge).toHaveText("Ravenclaw", { timeout: 10000 });

    // No Patronus cast required for Ravenclaw — tool resolves directly
    // (no blocked message appears)
    const blocked = page.locator("[data-testid='tool-blocked-message']");
    await expect(blocked).not.toBeVisible({ timeout: 20000 });
  });

  test("Patronus picker accessible in settings", async ({ page }) => {
    await page.goto("http://localhost:3000/settings");
    await page.locator("[data-testid='settings-tab']:has-text('Your Account')").click();

    const patronusPicker = page.locator("[data-testid='patronus-picker']");
    await expect(patronusPicker).toBeVisible();

    // Canvas animation should be running
    const canvas = patronusPicker.locator("canvas");
    await expect(canvas).toBeVisible();
  });

  test("Forbidden Forest dark mode toggle", async ({ page }) => {
    await page.goto("http://localhost:3000/settings/appearance");

    // Find theme variant selector
    const themeVariant = page.locator("[data-testid='theme-variant-select']");
    await themeVariant.selectOption("forbidden-forest");

    // Body should have the class
    await expect(page.locator("body")).toHaveClass(/forbidden-forest/);

    // Toggle back
    await themeVariant.selectOption("default");
    await expect(page.locator("body")).not.toHaveClass(/forbidden-forest/);
  });
});