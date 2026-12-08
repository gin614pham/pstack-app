# Somu lending list

The general-affairs list shows equipment that is out today, who has it, and the return date. It reads the same saved bookings as the employee page and does not create or edit them.

## Sub-features

- `admin-empty` shows `貸し出し中の備品はありません` when nothing is out today.
- `admin-out-today` lists a booking whose borrow and return dates include today.
- `admin-sort` orders those rows by return date, earliest first.
- `admin-hide-outside` omits bookings that start after today and bookings whose return date is already past.

## How to get to it (user POV)

- Book on `/index.html` with a name and dates that include today.
- Open `/admin.html` on the same origin.
- Read the heading `貸し出し中の備品` and the table under `#lending-view`.

## Driving it with cursor-ide-browser

Preconditions:

- Doctor PASS on the verification URL.
- Storage key `pstack.equipment.reservations.v1` is empty after clear + reload.
- Both pages stay on `http://127.0.0.1:$VERIFY_PORT`.

- **Empty list.** After the clear, open `/admin.html`. `#lending-view` reads `貸し出し中の備品はありません` and has no table. Save `artifacts/admin-lending/empty.png`.
- **Book two loans that include today.** On `/index.html`, leave `Ngày mượn` at today. Book `projector-01` (`Máy chiếu #01`) as `Verify Today` with `Ngày trả` still today. Then set `Ngày trả` to tomorrow and book `notebook-02` (`Máy tính xách tay #02`) as `Verify Tomorrow`. Both saves go through `Đặt trước`.
- **Book one future loan.** Set both dates to the day after tomorrow and book `camera-01` (`Máy ảnh #01`) as `Verify Later`.
- **Open the list.** Navigate to `/admin.html` (the page reads storage only on load). Expect two rows, return date ascending: `Máy chiếu #01` / `Verify Today` / today's `DD/MM/YYYY`, then `Máy tính xách tay #02` / `Verify Tomorrow` / tomorrow's `DD/MM/YYYY`. `Verify Later` is absent. Column headers are `備品`, `借りている人`, `返す日`. Save `artifacts/admin-lending/out-today.png` and `artifacts/admin-lending/storage.json`.
- **Proof.** The screenshot shows the two rows and not `Verify Later`. Storage from the employee origin contains all three bookings.

## Gotchas

- `/admin.html` does not refresh itself. Reopen or reload it after a new booking.
- A different port is a different origin, so the list stays empty even when the employee page has rows.
- Date inputs refuse a borrow date before today, so a loan that started yesterday cannot be created from the form. A booking whose return date is already past is the same empty-list case as "not out today"; do not invent one for this feature.
- Inclusive range: borrow and return both equal to today is out today.
