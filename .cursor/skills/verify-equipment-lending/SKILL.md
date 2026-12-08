---
name: verify-equipment-lending
description: Verify the company equipment lending web UI in app/ (static HTML). Use when proving reservation booking, overlap rejection, persistence after reload, the general-affairs lending list, or return-day notices.
---

# Verify equipment lending

Surfaces, all static files under `app/` on one local server:

- Employee reservation at `app/index.html`.
- General-affairs lending list at `app/admin.html` (reads the same `localStorage` key; no writes).
- Return-day notices from `app/notice.js`, loaded at the end of `app/index.html`.

No CLI and no API server.

## Launch

From the repo root, start the server in a **long-lived shell** (do not let the parent exit immediately after backgrounding, or the child can be reaped):

```bash
VERIFY_PORT="${VERIFY_PORT:-8891}"
VERIFY_RUN_ID="${VERIFY_RUN_ID:-$(date +%s)}"
export VERIFY_PORT VERIFY_RUN_ID
.cursor/skills/verify-equipment-lending/helpers/serve.sh
```

Agent tip: run `python3 -m http.server "$VERIFY_PORT" --bind 127.0.0.1 --directory app` with `block_until_ms: 0`, then write the listen PID into `.cursor/skills/verify-equipment-lending/.run/server.pid` and matching `meta.env`, or call `serve.sh` from that same persistent shell.

Ready when `curl -fsS "http://127.0.0.1:${VERIFY_PORT}/index.html"` returns HTML containing `<title>Đặt trước thiết bị</title>`. The same origin also serves `/admin.html` and `/notice.js`.

`serve.sh` prints the URL and writes the PID to `.cursor/skills/verify-equipment-lending/.run/server.pid`.

Teardown:

```bash
.cursor/skills/verify-equipment-lending/helpers/cleanup.sh
```

Isolation: each run owns one port. Prefer a free `VERIFY_PORT` (default `8891`). Do not drive a shared instance you did not start. `localStorage` is origin-scoped (`http://127.0.0.1:$PORT`), so a dedicated port keeps fixture data out of the user's other tabs.

## Doctor

```bash
.cursor/skills/verify-equipment-lending/helpers/doctor.sh
```

Pass means: PID file points at a live process, that process listens on `VERIFY_PORT`, `/index.html` returns `<title>Đặt trước thiết bị</title>` and loads `notice.js`, `/admin.html` returns `<title>貸し出し中の備品</title>`, and `/notice.js` contains `Nhắc ngày trả`. Fail means stop and relaunch. Never drive a page that doctor rejects.

## Drive

Harness: Cursor browser MCP (`cursor-ide-browser`). Prefer accessible names and element ids over coordinates.

Stable handles:

| Control | Handle |
|---|---|
| Name | textbox `Tên nhân viên` / `#employee-name` |
| Borrow date | textbox `Ngày mượn` / `#borrow-date` |
| Return date | textbox `Ngày trả` / `#return-date` |
| Status | `#form-msg` (classes `msg show ok` or `msg show error`) |
| Catalog | `#catalog-view` buttons `Đặt trước` with `data-reserve="<unitId>"` |
| Busy unit | button name `Không khả dụng` (disabled) |
| Saved list | `#reservations-view` |
| Count | `#reservation-count` |
| Storage | `localStorage["pstack.equipment.reservations.v1"]` |
| Somu list | `/admin.html`, heading `貸し出し中の備品`, `#lending-view` |
| Empty lending | text `貸し出し中の備品はありません` |
| Lending columns | `備品`, `借りている人`, `返す日` |
| Return notices | region `Nhắc ngày trả` (`.return-notices`), inserted as the first child of `.shell` |
| Due tomorrow | text `Ngày mai phải trả` |
| Overdue | text `Đã quá hạn trả` |

Before every proof run, clear fixture storage on the verification origin:

```js
localStorage.removeItem("pstack.equipment.reservations.v1");
location.reload();
```

Use `browser_cdp` → `Runtime.evaluate` for that clear, then `browser_navigate` / reload and `browser_snapshot`.

Recipe index: read `features/README.md`, then drive one mapped feature file.

## Evidence

Write proof under:

`.cursor/skills/verify-equipment-lending/artifacts/<feature-id>/`

Required for a pass:

1. Action evidence: screenshot or ARIA snapshot taken right after the user action (book, reload, or rejected book).
2. Resulting state: visible status text and/or reservation table row, plus a second observation of side effect.
3. Side effect: `localStorage` JSON for `pstack.equipment.reservations.v1` via `Runtime.evaluate`, saved as `storage.json`.
4. For persistence journeys: evidence after a full page reload of the same origin.

Do not treat CDP-only writes to `ReservationService` as user-path proof unless the feature file says that path is allowed for a negative case already blocked in the UI.

## Cleanup

```bash
.cursor/skills/verify-equipment-lending/helpers/cleanup.sh
```

Kills only the PID recorded by `serve.sh`. Does not delete `artifacts/`. Optionally clear the verification-origin `localStorage` before exit when the browser tab is still open.

## Helpers

| Script | Invocation |
|---|---|
| Serve | `.cursor/skills/verify-equipment-lending/helpers/serve.sh` |
| Doctor | `.cursor/skills/verify-equipment-lending/helpers/doctor.sh` |
| Cleanup | `.cursor/skills/verify-equipment-lending/helpers/cleanup.sh` |
| Dump storage | `.cursor/skills/verify-equipment-lending/helpers/dump-storage.sh` (prints curl-less reminder; agents dump via CDP) |

Keep helpers executable (`chmod +x`).
