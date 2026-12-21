const rooms = {
  diary: { title: "Личный дневник", icon: "📔", description: "Место для мыслей, воспоминаний, красивых страниц и маленьких историй." },
  sudoku: { title: "Судоку", icon: "▦", description: "Небольшая тренировка для ума: спокойные партии, разные уровни и личная статистика." },
  articles: { title: "Журнал открытий", icon: "📚", description: "Короткие интересные материалы, новые темы и коллекция того, что хочется сохранить." },
  planner: { title: "Планер", icon: "🗓", description: "Календарь, планы на день, задачи и привычки — без лишней суеты." },
  inspiration: { title: "Комната вдохновения", icon: "🎀", description: "Твои мудборды, подборки образов, интерьеров, причёсок и красивых идей." },
  library: { title: "Романтическая библиотека", icon: "♡", description: "Истории, закладки, любимые цитаты и уютное место для чтения." }
};

const roomDialog = document.querySelector("#room-dialog");
const roomTitle = document.querySelector("#room-title");
const roomIcon = document.querySelector("#room-icon");
const roomDescription = document.querySelector("#room-description");
const diaryDialog = document.querySelector("#diary-dialog");

document.querySelectorAll("[data-room]").forEach((button) => {
  button.addEventListener("click", () => {
    const room = rooms[button.dataset.room];
    if (!room) return;
    if (button.dataset.room === "diary") {
      openDiary();
      return;
    }
    roomTitle.textContent = room.title;
    roomIcon.textContent = room.icon;
    roomDescription.textContent = room.description;
    roomDialog.showModal();
  });
});

document.querySelector("#dialog-close").addEventListener("click", () => roomDialog.close());
document.querySelector("#back-button").addEventListener("click", () => roomDialog.close());
roomDialog.addEventListener("click", (event) => {
  if (event.target === roomDialog) roomDialog.close();
});

const today = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", weekday: "long" });
document.querySelector("#today-label").textContent = today.format(new Date());

const soundToggle = document.querySelector("#sound-toggle");
soundToggle.addEventListener("click", () => {
  const enabled = soundToggle.dataset.enabled === "true";
  soundToggle.dataset.enabled = String(!enabled);
  soundToggle.textContent = enabled ? "♫" : "♪";
  soundToggle.title = enabled ? "Звук выключен" : "Звук включён (звуки пока не подключены)";
});

// Diary v1: entries are stored locally in this browser on this device.
const STORAGE_KEY = "my-little-world-diary-v1";
const templates = {
  free: { title: "", body: "" },
  day: { title: "Мой день", body: "Сегодня произошло...\n\nБольше всего мне понравилось...\n\nСейчас я чувствую себя...\n\nЗавтра я хочу..." },
  gratitude: { title: "За что я благодарна", body: "Сегодня я благодарна за:\n1. \n2. \n3. \n\nМаленькая радость этого дня..." },
  memory: { title: "Хочу запомнить", body: "Этот момент:\n\nГде и когда это было:\n\nКто был рядом:\n\nПочему я хочу сохранить это воспоминание..." }
};

const entryList = document.querySelector("#entry-list");
const entryTitle = document.querySelector("#entry-title");
const entryBody = document.querySelector("#entry-body");
const pageTheme = document.querySelector("#page-theme");
const paperPage = document.querySelector("#paper-page");
const paperDate = document.querySelector("#paper-date");
const photoPreview = document.querySelector("#photo-preview");
const saveState = document.querySelector("#save-state");
const saveButton = document.querySelector("#save-entry");
const deleteButton = document.querySelector("#delete-entry");
const searchInput = document.querySelector("#entry-search");
let entries = loadEntries();
let currentEntryId = null;
let currentPhoto = "";
let dirty = false;

function loadEntries() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function persistEntries() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    return true;
  } catch {
    saveState.textContent = "Не удалось сохранить";
    return false;
  }
}

function formatDate(value) {
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
}

function markDirty() {
  dirty = true;
  saveState.textContent = "Есть изменения";
}

function setTheme(theme) {
  paperPage.dataset.theme = theme;
  pageTheme.value = theme;
}

function renderEntries() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = entries
    .filter((entry) => (entry.title + " " + entry.body).toLowerCase().includes(query))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  entryList.replaceChildren();
  if (!visible.length) {
    const empty = document.createElement("p");
    empty.className = "entries-empty";
    empty.textContent = query ? "Ничего не нашлось ♡" : "Пока здесь тихо. Создай свою первую запись.";
    entryList.append(empty);
    return;
  }
  visible.forEach((entry) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "entry-list-item" + (entry.id === currentEntryId ? " active" : "");
    const title = document.createElement("strong");
    title.textContent = entry.title || "Без названия";
    const preview = document.createElement("span");
    preview.textContent = (entry.body || "Пустая страница").slice(0, 64);
    const date = document.createElement("small");
    date.textContent = formatDate(entry.updatedAt);
    button.append(title, preview, date);
    button.addEventListener("click", () => loadEntry(entry.id));
    entryList.append(button);
  });
}

function updatePaperDate() {
  paperDate.textContent = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" }).format(new Date());
}

function confirmDiscardChanges() {
  return !dirty || window.confirm("У тебя есть несохранённые изменения. Закрыть их без сохранения?");
}

function resetEditor(force = false) {
  if (!force && !confirmDiscardChanges()) return;
  currentEntryId = null;
  currentPhoto = "";
  entryTitle.value = "";
  entryBody.value = "";
  photoPreview.replaceChildren();
  setTheme("paper");
  updatePaperDate();
  document.querySelector("#editor-heading").textContent = "Новая страница";
  saveState.textContent = "Новая запись";
  deleteButton.disabled = true;
  dirty = false;
  renderEntries();
}

function openDiary() {
  resetEditor(true);
  renderEntries();
  diaryDialog.showModal();
}

function loadEntry(id) {
  if (!confirmDiscardChanges()) return;
  const entry = entries.find((item) => item.id === id);
  if (!entry) return;
  currentEntryId = entry.id;
  entryTitle.value = entry.title || "";
  entryBody.value = entry.body || "";
  currentPhoto = entry.photo || "";
  photoPreview.replaceChildren();
  if (currentPhoto) {
    const image = document.createElement("img");
    image.src = currentPhoto;
    image.alt = "Фото в записи дневника";
    photoPreview.append(image);
  }
  setTheme(entry.theme || "paper");
  paperDate.textContent = formatDate(entry.createdAt || entry.updatedAt);
  document.querySelector("#editor-heading").textContent = entry.title || "Моя запись";
  saveState.textContent = "Сохранено";
  deleteButton.disabled = false;
  dirty = false;
  renderEntries();
}

function saveEntry() {
  const now = Date.now();
  const existing = entries.find((entry) => entry.id === currentEntryId);
  const entry = {
    id: currentEntryId || (crypto.randomUUID ? crypto.randomUUID() : String(now)),
    title: entryTitle.value.trim(),
    body: entryBody.value,
    theme: pageTheme.value,
    photo: currentPhoto,
    createdAt: existing ? existing.createdAt : now,
    updatedAt: now
  };
  if (existing) entries = entries.map((item) => item.id === currentEntryId ? entry : item);
  else {
    entries.push(entry);
    currentEntryId = entry.id;
  }
  if (persistEntries()) {
    dirty = false;
    saveState.textContent = "Сохранено ♡";
    deleteButton.disabled = false;
    document.querySelector("#editor-heading").textContent = entry.title || "Моя запись";
    renderEntries();
  }
}

document.querySelector("#new-entry").addEventListener("click", resetEditor);
document.querySelector("#diary-home").addEventListener("click", () => {
  if (confirmDiscardChanges()) diaryDialog.close();
});
document.querySelector("#diary-close").addEventListener("click", () => {
  if (confirmDiscardChanges()) diaryDialog.close();
});
diaryDialog.addEventListener("click", (event) => {
  if (event.target === diaryDialog && confirmDiscardChanges()) diaryDialog.close();
});
[entryTitle, entryBody].forEach((field) => field.addEventListener("input", markDirty));
pageTheme.addEventListener("change", () => { setTheme(pageTheme.value); markDirty(); });
saveButton.addEventListener("click", saveEntry);
searchInput.addEventListener("input", renderEntries);

document.querySelectorAll("[data-template]").forEach((button) => {
  button.addEventListener("click", () => {
    const template = templates[button.dataset.template];
    if (!template) return;
    entryTitle.value = template.title;
    entryBody.value = template.body;
    markDirty();
  });
});

document.querySelectorAll("[data-insert]").forEach((button) => {
  button.addEventListener("click", () => {
    const sticker = button.dataset.insert;
    const start = entryBody.selectionStart;
    const end = entryBody.selectionEnd;
    entryBody.setRangeText(sticker, start, end, "end");
    entryBody.focus();
    markDirty();
  });
});

document.querySelector("#page-photo").addEventListener("change", (event) => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) return;
  if (file.size > 1200000) {
    saveState.textContent = "Фото великовато — выбери до 1,2 МБ";
    event.target.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    currentPhoto = String(reader.result || "");
    photoPreview.replaceChildren();
    const image = document.createElement("img");
    image.src = currentPhoto;
    image.alt = "Фото для записи";
    photoPreview.append(image);
    markDirty();
  };
  reader.readAsDataURL(file);
  event.target.value = "";
});

deleteButton.addEventListener("click", () => {
  if (!currentEntryId) return;
  const confirmed = window.confirm("Удалить эту запись дневника? Это действие нельзя отменить.");
  if (!confirmed) return;
  entries = entries.filter((entry) => entry.id !== currentEntryId);
  persistEntries();
  resetEditor();
});
renderEntries();
