const { test, expect } = require("@playwright/test");

const STORAGE_KEY = "pstack.equipment.reservations.v1";

const notebook = {
  id: "res-1733612345678-k3f9ab",
  equipmentId: "notebook-01",
  name: "Nguyễn Văn A",
  borrowDate: "2026-12-07",
  returnDate: "2026-12-10",
};

const projector = {
  id: "res-1733612345679-m8c2de",
  equipmentId: "projector-02",
  name: "Trần Thị B",
  borrowDate: "2026-12-08",
  returnDate: "2026-12-08",
};

const camera = {
  id: "res-1733612345680-p4n7qx",
  equipmentId: "camera-01",
  name: "Lê Văn C",
  borrowDate: "2026-12-09",
  returnDate: "2026-12-12",
};

const mic = {
  id: "res-1733612345681-a1b2c3",
  equipmentId: "mic-04",
  name: "Phạm D",
  borrowDate: "2026-12-01",
  returnDate: "2026-12-07",
};

async function openSeeded(page, records) {
  await page.clock.install({ time: new Date("2026-12-08T12:00:00Z") });
  await page.goto("/admin.html");
  await page.evaluate(
    ({ key, value }) => {
      localStorage.setItem(key, value);
    },
    { key: STORAGE_KEY, value: JSON.stringify(records) }
  );
  await page.reload();
}

test.describe("総務の一覧 — 完了条件", () => {
  test("今日貸し出し中を返却日の昇順で表示する", async ({ page }) => {
    await openSeeded(page, [notebook, projector, camera, mic]);

    const view = page.locator("#lending-view");
    const rows = view.locator("tbody tr");
    await expect(rows).toHaveCount(2);
    await expect(rows.nth(0)).toContainText("Máy chiếu #02");
    await expect(rows.nth(0)).toContainText("Trần Thị B");
    await expect(rows.nth(0)).toContainText("08/12/2026");
    await expect(rows.nth(1)).toContainText("Máy tính xách tay #01");
    await expect(rows.nth(1)).toContainText("Nguyễn Văn A");
    await expect(rows.nth(1)).toContainText("10/12/2026");
    await expect(view).not.toContainText("Lê Văn C");
    await expect(view).not.toContainText("Phạm D");
    await expect(view.getByRole("columnheader", { name: "備品" })).toBeVisible();
    await expect(view.getByRole("columnheader", { name: "借りている人" })).toBeVisible();
    await expect(view.getByRole("columnheader", { name: "返す日" })).toBeVisible();
  });

  test("保存が空なら貸し出し中の備品はない", async ({ page }) => {
    await openSeeded(page, []);
    await expect(page.locator("#lending-view")).toHaveText("貸し出し中の備品はありません");
    await expect(page.locator("#lending-view table")).toHaveCount(0);
  });

  test("未来の予約と返却済みは今日の一覧に出ない", async ({ page }) => {
    await openSeeded(page, [camera, mic]);
    await expect(page.locator("#lending-view")).toHaveText("貸し出し中の備品はありません");
    await expect(page.locator("#lending-view")).not.toContainText("Lê Văn C");
    await expect(page.locator("#lending-view")).not.toContainText("Phạm D");
  });
});
