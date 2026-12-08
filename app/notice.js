(() => {
const STORAGE_KEY = "pstack.equipment.reservations.v1";

const TYPE_LABEL = {
  notebook: "Máy tính xách tay",
  projector: "Máy chiếu",
  camera: "Máy ảnh",
  mic: "Micro hội nghị",
};

const COPY = {
  "due-tomorrow": "Ngày mai phải trả",
  overdue: "Đã quá hạn trả",
};

const ITEM_CLASS = {
  "due-tomorrow": "notice-due",
  overdue: "notice-overdue",
};

function isoFromDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function todayIso() {
  const now = new Date();
  return isoFromDate(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
}

function tomorrowIso(today) {
  const [y, m, d] = today.split("-").map(Number);
  return isoFromDate(new Date(y, m - 1, d + 1));
}

function isRecord(item) {
  return (
    !!item &&
    typeof item === "object" &&
    typeof item.id === "string" &&
    typeof item.equipmentId === "string" &&
    typeof item.name === "string" &&
    typeof item.borrowDate === "string" &&
    typeof item.returnDate === "string"
  );
}

function readRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isRecord);
  } catch {
    return [];
  }
}

function classify(record, today, tomorrow) {
  if (record.returnDate < record.borrowDate) return null;
  if (record.returnDate === tomorrow) return "due-tomorrow";
  if (record.returnDate < today) return "overdue";
  return null;
}

function equipmentLabel(id) {
  const match = /^([a-z]+)-(\d+)$/.exec(id);
  if (!match || !TYPE_LABEL[match[1]]) return id;
  return `${TYPE_LABEL[match[1]]} #${match[2]}`;
}

function collectNotices(records, today, tomorrow) {
  const notices = [];
  for (const record of records) {
    const kind = classify(record, today, tomorrow);
    if (!kind) continue;
    notices.push({
      kind,
      label: equipmentLabel(record.equipmentId),
      name: record.name,
    });
  }
  return notices;
}

function injectStyles() {
  if (document.getElementById("return-notice-style")) return;
  const style = document.createElement("style");
  style.id = "return-notice-style";
  style.textContent = `
    .return-notices { margin: 0 0 1.25rem; }
    .return-notices h2 {
      margin: 0 0 0.45rem;
      font-family: "Be Vietnam Pro", sans-serif;
      font-size: 0.95rem;
      letter-spacing: -0.01em;
    }
    .return-notices ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 0.5rem;
    }
    .return-notices li {
      border-radius: 10px;
      padding: 0.75rem 1rem;
      line-height: 1.45;
    }
    .return-notices li.notice-due {
      background: var(--warn-soft);
      color: var(--warn);
    }
    .return-notices li.notice-overdue {
      background: var(--busy-soft);
      color: var(--busy);
    }
    .return-notices .notice-label,
    .return-notices .notice-name { font-weight: 600; }
  `;
  document.head.appendChild(style);
}

function renderItem(notice) {
  const item = document.createElement("li");
  item.className = ITEM_CLASS[notice.kind];

  const sentence = document.createElement("span");
  sentence.className = "notice-sentence";
  sentence.textContent = COPY[notice.kind];

  const label = document.createElement("span");
  label.className = "notice-label";
  label.textContent = notice.label;

  const name = document.createElement("span");
  name.className = "notice-name";
  name.textContent = notice.name;

  item.append(sentence, document.createTextNode(": "), label, document.createTextNode(" — "), name);
  return item;
}

function renderRegion(notices) {
  const region = document.createElement("section");
  region.className = "return-notices";
  region.setAttribute("role", "region");
  region.setAttribute("aria-label", "Nhắc ngày trả");

  const title = document.createElement("h2");
  title.textContent = "Nhắc ngày trả";
  region.append(title);

  const list = document.createElement("ul");
  for (const notice of notices) list.append(renderItem(notice));
  region.append(list);
  return region;
}

function paint() {
  const shell = document.querySelector(".shell");
  if (!shell) return;

  const existing = shell.querySelector(":scope > .return-notices");
  if (existing) existing.remove();

  const today = todayIso();
  const notices = collectNotices(readRecords(), today, tomorrowIso(today));
  if (!notices.length) return;

  shell.insertBefore(renderRegion(notices), shell.firstChild);
}

function start() {
  injectStyles();
  paint();

  const view = document.getElementById("reservations-view");
  if (!view) return;
  const observer = new MutationObserver(() => {
    paint();
  });
  observer.observe(view, { childList: true });
}

start();
})();
