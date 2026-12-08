# Return-day notice

The employee page shows `Nhắc ngày trả` above the title when a saved booking is due tomorrow or already overdue. A return date of today, or later than tomorrow, does not appear there. The saved-booking table still lists those rows.

## Sub-features

- `notice-due-tomorrow` shows `Ngày mai phải trả` for a booking whose return date is tomorrow.
- `notice-absent` shows no region when every saved return date is today or later than tomorrow.
- `notice-overdue` shows `Đã quá hạn trả` for a booking whose return date is before today.

## How to get to it (user POV)

- Open `/index.html`.
- The region, when present, is the first block inside the page, with heading `Nhắc ngày trả`.
- Each line reads `Ngày mai phải trả: {equipment} — {name}` or `Đã quá hạn trả: {equipment} — {name}`.

## Driving it with cursor-ide-browser

Preconditions:

- Doctor PASS on the verification URL.
- Storage key `pstack.equipment.reservations.v1` is empty after clear + reload.

- **Return today stays quiet.** Fill `Tên nhân viên`=`Verify Today`, leave both dates on today, and click `Đặt trước` on a free unit. The row appears under `Đặt trước đã lưu`. Region `Nhắc ngày trả` is absent. Save `artifacts/return-notice/absent-today.png`.
- **Due tomorrow.** Set `Ngày trả` to tomorrow, fill `Tên nhân viên`=`Verify Tomorrow`, and click `Đặt trước` on a different free unit (`notebook-02` when `notebook-01` is already booked for today). Region `Nhắc ngày trả` sits above heading `Đặt trước thiết bị`. Its item contains `Ngày mai phải trả`, `Máy tính xách tay #02`, and `Verify Tomorrow`. The today-return row is not in that region. Save `artifacts/return-notice/due-tomorrow.png` and `artifacts/return-notice/storage.json`.
- **Overdue, seeded.** The date inputs' `min` is today, so the form cannot save a return date before today. After the UI proof, seed one overdue record on this origin and reload:

  ```js
  const key = "pstack.equipment.reservations.v1";
  const rows = JSON.parse(localStorage.getItem(key) || "[]");
  const today = document.getElementById("borrow-date").min;
  const [y, m, d] = today.split("-").map(Number);
  const yesterday = new Date(y, m - 1, d - 1);
  const iso = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
  rows.push({
    id: "res-verify-overdue",
    equipmentId: "projector-02",
    name: "Verify Overdue",
    borrowDate: iso,
    returnDate: iso
  });
  localStorage.setItem(key, JSON.stringify(rows));
  location.reload();
  ```

  Region `Nhắc ngày trả` then has `Đã quá hạn trả` for `Máy chiếu #02` / `Verify Overdue` and still has the due-tomorrow line. The two items use different background colors (`notice-due` vs `notice-overdue`). Save `artifacts/return-notice/overdue.png`. This seed is allowed only for the overdue line.

## Gotchas

- `notice.js` repaints when `#reservations-view` changes, so a `Đặt trước` click updates the region without a manual reload. A seeded overdue row needs a reload.
- Return today and the day after tomorrow produce no line. A booking that starts tomorrow can still be due tomorrow if its return date is tomorrow.
- Do not treat a CDP seed as proof of `Ngày mai phải trả`. That line has to come from the form.
