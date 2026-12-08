# Reserve equipment

Reserve equipment lets an employee see free units for a date range, enter a name with borrow and return dates, and save a booking that appears in the saved list and in `localStorage`.

## Sub-features

- `reserve-see-free` shows free units for the chosen date range.
- `reserve-fill` requires name, borrow date, and return date.
- `reserve-book` books a free unit through the `Đặt trước` button.
- `reserve-persist-list` shows the booking in `Đặt trước đã lưu`.

## How to get to it (user POV)

- Open the employee reservation page at `/index.html`.
- Fill `Tên nhân viên`, `Ngày mượn`, and `Ngày trả`.
- Choose `Đặt trước` on a unit marked `Trống`.

## Driving it with cursor-ide-browser

Preconditions:

- Doctor PASS on the verification URL.
- Storage key `pstack.equipment.reservations.v1` is empty after clear + reload.

- **Clear fixture.** Evaluate `localStorage.removeItem("pstack.equipment.reservations.v1"); location.reload();`. Snapshot shows `Chưa có đặt trước nào`.
- **Fill booking fields.** Fill textbox `Tên nhân viên` with `Verify User A`. Keep or set `Ngày mượn` and `Ngày trả` to the same valid day. The catalog enables `Đặt trước` on free units.
- **Book one unit.** Click the first enabled button named `Đặt trước` (targets `notebook-01` when storage is empty and dates are valid). `#form-msg` shows an ok message containing `Đã đặt trước`, and `#reservation-count` reads `1 đặt trước`.
- **Confirm side effect.** Dump storage. `storage.json` contains one object with `name`=`Verify User A`, matching dates, and an `equipmentId`.
- **Proof.** Save `artifacts/reserve/after-book.png` (booked unit with badge `Đã đặt`, disabled `Không khả dụng`, and the ok status), `artifacts/reserve/after-book-saved.png` (the row under `Đặt trước đã lưu`), and `artifacts/reserve/storage.json`.

## Gotchas

- Dates default to today. The form sets `Ngày trả`'s minimum to `Ngày mượn` and, when the return date is earlier, rewrites it to the borrow date. `ReservationService.create` still rejects `returnDate < borrowDate` with `Ngày trả phải từ ngày mượn trở đi.` when that path is called directly.
- Without a name, booking shows an error and must not add a storage row.
- Book through the UI button. A CDP-only `ReservationService.create` call is not sufficient proof for this feature.
