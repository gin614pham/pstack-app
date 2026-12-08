const { test, expect } = require("@playwright/test");

test.use({ baseURL: "http://127.0.0.1:8900" });

test("a second person cannot reserve the same equipment for an overlapping period after reload", async ({ page }) => {
  await page.goto("/index.html");
  await page.evaluate(() => localStorage.removeItem("reservations"));
  await page.reload();

  await page.locator("#name").fill("田中");
  await page.locator("#start").fill("2026-12-10");
  await page.locator("#end").fill("2026-12-12");
  await page.getByRole("button", { name: "予約する" }).click();
  await expect(page.locator("#message")).toHaveText("ノート PC 1 を予約しました。");

  await page.reload();

  await page.locator("#name").fill("鈴木");
  await page.locator("#start").fill("2026-12-10");
  await page.locator("#end").fill("2026-12-12");
  await page.getByRole("button", { name: "予約する" }).click();
  await expect(page.locator("#message")).toHaveText("この期間は、すでに予約があります。予約できません。");

  await expect(page.locator("#items")).toContainText("田中");
  await expect(page.locator("#items")).not.toContainText("鈴木");

  await page.reload();
  await expect(page.locator("#items")).toContainText("田中");
  await expect(page.locator("#items")).not.toContainText("鈴木");

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("reservations") || "[]"));
  expect(stored).toHaveLength(1);
  expect(stored[0].name).toBe("田中");

  await page.locator("#name").fill("佐藤");
  await page.locator("#start").fill("2026-12-13");
  await page.locator("#end").fill("2026-12-14");
  await page.getByRole("button", { name: "予約する" }).click();
  await expect(page.locator("#message")).toHaveText("ノート PC 1 を予約しました。");
});
