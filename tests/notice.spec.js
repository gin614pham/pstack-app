const { test, expect } = require("@playwright/test");

const STORAGE_KEY = "pstack.equipment.reservations.v1";

async function calendarDates(page) {
  return page.evaluate(() => {
    function isoFrom(date) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    function shift(days) {
      return isoFrom(new Date(today.getFullYear(), today.getMonth(), today.getDate() + days));
    }

    return {
      today: isoFrom(today),
      tomorrow: shift(1),
      yesterday: shift(-1),
      dayAfterTomorrow: shift(2),
    };
  });
}

async function seedReservations(page, records) {
  await page.evaluate(
    ({ key, records }) => {
      localStorage.setItem(key, JSON.stringify(records));
    },
    { key: STORAGE_KEY, records }
  );
  await page.reload();
}

function booking(id, equipmentId, name, borrowDate, returnDate) {
  return { id, equipmentId, name, borrowDate, returnDate };
}

test.describe("nhắc ngày trả", () => {
  test("1. đặt trước đến hạn ngày mai nêu tên thiết bị và người mượn", async ({ page }) => {
    await page.goto("/index.html");
    const dates = await calendarDates(page);
    await seedReservations(page, [
      booking("res-1733612345678-k3f9ab", "notebook-03", "Nguyễn Văn A", dates.today, dates.tomorrow),
    ]);

    const region = page.getByRole("region", { name: "Nhắc ngày trả" });
    await expect(region).toBeVisible();

    const regionBox = await region.boundingBox();
    const titleBox = await page.getByRole("heading", { level: 1, name: "Đặt trước thiết bị" }).boundingBox();
    expect(regionBox.y).toBeLessThan(titleBox.y);

    const item = region.getByRole("listitem");
    await expect(item).toContainText("Máy tính xách tay #03");
    await expect(item).toContainText("Nguyễn Văn A");
  });

  test("2. ngày mai và quá hạn cùng trang có màu nền khác nhau", async ({ page }) => {
    await page.goto("/index.html");
    const dates = await calendarDates(page);
    await seedReservations(page, [
      booking("due-tomorrow", "notebook-01", "Nguyễn Văn A", dates.today, dates.tomorrow),
      booking("overdue", "projector-02", "Trần Thị B", dates.yesterday, dates.yesterday),
    ]);

    const region = page.getByRole("region", { name: "Nhắc ngày trả" });
    await expect(region).toContainText("Máy tính xách tay #01");
    await expect(region).toContainText("Nguyễn Văn A");
    await expect(region).toContainText("Máy chiếu #02");
    await expect(region).toContainText("Trần Thị B");

    const items = region.getByRole("listitem");
    await expect(items).toHaveCount(2);
    const backgrounds = await items.evaluateAll((nodes) =>
      nodes.map((node) => getComputedStyle(node).backgroundColor)
    );
    expect(backgrounds[0]).not.toBe(backgrounds[1]);
  });

  test("3. trả hôm nay hoặc ngày kia không vào nhắc, đặt trước tương lai vẫn nằm trong bảng", async ({ page }) => {
    await page.goto("/index.html");
    const dates = await calendarDates(page);
    await seedReservations(page, [
      booking("due-today", "camera-01", "Lê Văn C", dates.today, dates.today),
      booking("later", "mic-04", "Phạm Thị D", dates.tomorrow, dates.dayAfterTomorrow),
    ]);

    await expect(page.getByRole("region", { name: "Nhắc ngày trả" })).toHaveCount(0);

    const saved = page.locator("#reservations-view");
    await expect(saved).toContainText("Phạm Thị D");
    await expect(saved).toContainText("Micro hội nghị #04");
  });

  test("4. kho trống hoặc chỉ trả hôm nay thì không có vùng nhắc", async ({ page }) => {
    await page.goto("/index.html");
    await page.evaluate((key) => {
      localStorage.removeItem(key);
    }, STORAGE_KEY);
    await page.reload();
    await expect(page.getByRole("region", { name: "Nhắc ngày trả" })).toHaveCount(0);

    const dates = await calendarDates(page);
    await seedReservations(page, [
      booking("due-today", "notebook-01", "Nguyễn Văn A", dates.today, dates.today),
    ]);
    await expect(page.getByRole("region", { name: "Nhắc ngày trả" })).toHaveCount(0);
    await expect(page.locator("#reservations-view")).toContainText("Nguyễn Văn A");
  });
});
