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
    if (button.dataset.room === "sudoku") {
      openSudoku();
      return;
    }
    if (button.dataset.room === "planner") {
      openPlanner();
      return;
    }
    if (button.dataset.room === "inspiration") {
      openInspiration();
      return;
    }
    if (button.dataset.room === "articles") {
      openJournal();
      return;
    }
    if (button.dataset.room === "library") {
      openRomanceLibrary();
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

const islandMap = document.querySelector(".world-map");
const islandTimeNote = document.querySelector("#island-time-note");
const islandSun = document.querySelector(".world-map .sun");
const islandSeasonNote = document.querySelector("#island-season-note");

function updateIslandTime() {
  const hour = new Date().getHours();
  let mood = "day";
  let note = "Солнечный день на острове";
  let skySymbol = "✳";
  if (hour >= 5 && hour < 11) {
    mood = "morning";
    note = "Доброе утро на острове";
    skySymbol = "☼";
  } else if (hour >= 11 && hour < 17) {
    mood = "day";
    note = "Солнечный день на острове";
    skySymbol = "✳";
  } else if (hour >= 17 && hour < 21) {
    mood = "evening";
    note = "Золотой вечер на острове";
    skySymbol = "☼";
  } else {
    mood = "night";
    note = "Тихая ночь на острове";
    skySymbol = "☾";
  }
  islandMap.dataset.timeOfDay = mood;
  islandTimeNote.textContent = note;
  islandSun.textContent = skySymbol;
  islandSun.setAttribute("aria-label", note);
  updateIslandSeason();
}

function updateIslandSeason() {
  const month = new Date().getMonth();
  let season = "winter";
  let seasonName = "Зима";
  if (month >= 2 && month <= 4) {
    season = "spring";
    seasonName = "Весна";
  } else if (month >= 5 && month <= 7) {
    season = "summer";
    seasonName = "Лето";
  } else if (month >= 8 && month <= 10) {
    season = "autumn";
    seasonName = "Осень";
  }
  islandMap.dataset.season = season;
  islandSeasonNote.textContent = seasonName + " на острове";
}
updateIslandTime();
window.setInterval(updateIslandTime, 60 * 1000);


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


/* Tiny pixel companions: a short hello whenever a room opens. */
const roomCompanions = {
  diary: { name: "Пуговка", color: "rose", sprite: ["0011100","0111110","1111111","1101011","1111111","0110110","0100010"], lines: ["Привет! Что сегодня хочется сохранить на бумаге? ♡","Здесь можно быть совершенно честной с собой.","Пусть эта страничка станет маленьким воспоминанием."] },
  sudoku: { name: "Пиксель", color: "sage", sprite: ["0011100","0111110","1111111","1011101","1111111","0100010","0110110"], lines: ["Не торопись — каждая клеточка найдёт своё число.","Маленькая разминка для большого ума!","Я верю в твою логику. У тебя получится."] },
  planner: { name: "Крошка", color: "lavender", sprite: ["0011100","0111110","1111111","1101011","1111111","0111110","0010100"], lines: ["Давай выберем один маленький шаг на сегодня.","Не нужно успевать всё. Начнём с главного?","План пусть помогает, а не торопит тебя."] },
  inspiration: { name: "Бусинка", color: "pink", sprite: ["0001000","0011100","0111110","1111111","1011101","0111110","0010100"], lines: ["О, сколько красивого можно здесь собрать!","Сохраняй то, от чего внутри становится тепло.","Твоя доска — твой маленький музей вдохновения."] },
  articles: { name: "Читти", color: "cream", sprite: ["0011100","0111110","1111111","1011101","1111111","0111110","0100010"], lines: ["Сегодня найдём что-нибудь любопытное?","Каждая новая мысль — маленькое открытие.","Выбирай тему, и отправимся узнавать новое."] },
  library: { name: "Ромашка", color: "mauve", sprite: ["0011100","0111110","1111111","1101011","1111111","0111110","0100010"], lines: ["У меня припасена история с хорошим финалом.","Устраивайся поуютнее — впереди романтика.","Пусть сегодня случится хотя бы одна красивая история."] }
};
let roomGreetingTimer = null;
const roomGreetingTurns = {};

function showRoomCompanion(roomId, dialog) {
  const companion = roomCompanions[roomId];
  if (!companion || !dialog) return;
  let card = dialog.querySelector(".room-greeting");
  if (!card) {
    card = document.createElement("aside");
    card.className = "room-greeting";
    card.setAttribute("aria-live", "polite");
    card.innerHTML = '<div class="room-greeting-sprite" aria-hidden="true"></div><div class="room-greeting-copy"><strong></strong><p></p></div><button type="button" class="room-greeting-close" aria-label="Скрыть приветствие">×</button>';
    dialog.append(card);
    card.querySelector(".room-greeting-close").addEventListener("click", () => card.classList.remove("is-visible"));
  }
  const turn = roomGreetingTurns[roomId] || 0;
  roomGreetingTurns[roomId] = turn + 1;
  const line = companion.lines[turn % companion.lines.length];
  const sprite = card.querySelector(".room-greeting-sprite");
  sprite.className = "room-greeting-sprite " + companion.color;
  sprite.replaceChildren();
  companion.sprite.join("").split("").forEach((pixel) => {
    const cell = document.createElement("i");
    if (pixel !== "0") cell.className = "pixel pixel-" + pixel;
    sprite.append(cell);
  });
  card.querySelector(".room-greeting-copy strong").textContent = companion.name;
  card.querySelector(".room-greeting-copy p").textContent = line;
  card.classList.add("is-visible");
  if (roomGreetingTimer) window.clearTimeout(roomGreetingTimer);
  roomGreetingTimer = window.setTimeout(() => card.classList.remove("is-visible"), 5200);
}

function openDiary() {
  resetEditor(true);
  renderEntries();
  showRoomCompanion("diary", diaryDialog);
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


// Sudoku v1: generated puzzles, pencil notes, checks, hints and a simple timer.
const sudokuDialog = document.querySelector("#sudoku-dialog");
const sudokuBoard = document.querySelector("#sudoku-board");
const sudokuNumberPad = document.querySelector("#sudoku-number-pad");
const sudokuMessage = document.querySelector("#sudoku-message");
const sudokuDifficulty = document.querySelector("#sudoku-difficulty");
const sudokuTime = document.querySelector("#sudoku-time");
const sudokuMistakes = document.querySelector("#sudoku-mistakes");
const sudokuProgress = document.querySelector("#sudoku-progress");
const sudokuNotesButton = document.querySelector("#sudoku-notes");
let sudokuSolution = [];
let sudokuPuzzle = [];
let sudokuValues = [];
let sudokuNotes = [];
let sudokuSelected = -1;
let sudokuNotesMode = false;
let sudokuErrorCount = 0;
let sudokuSeconds = 0;
let sudokuTimer = null;
let sudokuFinished = false;

function shuffle(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function makeSudokuSolution() {
  const pattern = (row, col) => (row * 3 + Math.floor(row / 3) + col) % 9;
  const bands = shuffle([0, 1, 2]);
  const rows = bands.flatMap((band) => shuffle([0, 1, 2]).map((row) => band * 3 + row));
  const stacks = shuffle([0, 1, 2]);
  const cols = stacks.flatMap((stack) => shuffle([0, 1, 2]).map((col) => stack * 3 + col));
  const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  return rows.map((row) => cols.map((col) => digits[pattern(row, col)]));
}

function countSudokuSolutions(board, limit = 2) {
  let bestRow = -1;
  let bestCol = -1;
  let bestOptions = null;
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] !== 0) continue;
      const used = new Set();
      for (let i = 0; i < 9; i++) {
        used.add(board[row][i]);
        used.add(board[i][col]);
        used.add(board[Math.floor(row / 3) * 3 + Math.floor(i / 3)][Math.floor(col / 3) * 3 + i % 3]);
      }
      const options = [1,2,3,4,5,6,7,8,9].filter((value) => !used.has(value));
      if (!bestOptions || options.length < bestOptions.length) {
        bestRow = row;
        bestCol = col;
        bestOptions = options;
      }
      if (options.length === 0) return 0;
      if (options.length === 1) break;
    }
    if (bestOptions && bestOptions.length === 1) break;
  }
  if (!bestOptions) return 1;
  let count = 0;
  for (const value of bestOptions) {
    board[bestRow][bestCol] = value;
    count += countSudokuSolutions(board, limit - count);
    board[bestRow][bestCol] = 0;
    if (count >= limit) return count;
  }
  return count;
}

function startSudoku() {
  const targetHoles = { easy: 34, medium: 43, hard: 49 };
  sudokuSolution = makeSudokuSolution();
  sudokuPuzzle = sudokuSolution.map((row) => [...row]);
  const cells = shuffle(Array.from({ length: 81 }, (_, index) => index));
  let removed = 0;
  for (const index of cells) {
    if (removed >= targetHoles[sudokuDifficulty.value]) break;
    const row = Math.floor(index / 9);
    const col = index % 9;
    const saved = sudokuPuzzle[row][col];
    sudokuPuzzle[row][col] = 0;
    if (countSudokuSolutions(sudokuPuzzle.map((line) => [...line])) === 1) removed += 1;
    else sudokuPuzzle[row][col] = saved;
  }
  sudokuValues = sudokuPuzzle.flat();
  sudokuNotes = Array.from({ length: 81 }, () => new Set());
  sudokuSelected = -1;
  sudokuNotesMode = false;
  sudokuErrorCount = 0;
  sudokuSeconds = 0;
  sudokuFinished = false;
  sudokuNotesButton.textContent = "✎ Заметки: выкл.";
  sudokuNotesButton.classList.remove("active");
  sudokuMessage.textContent = "Выбери клетку, а затем цифру.";
  sudokuMessage.className = "sudoku-message";
  updateSudokuStats();
  renderSudokuBoard();
  if (sudokuTimer) clearInterval(sudokuTimer);
  sudokuTimer = setInterval(() => {
    if (sudokuFinished) return;
    sudokuSeconds += 1;
    updateSudokuStats();
  }, 1000);
}

function updateSudokuStats() {
  const minutes = String(Math.floor(sudokuSeconds / 60)).padStart(2, "0");
  const seconds = String(sudokuSeconds % 60).padStart(2, "0");
  sudokuTime.textContent = minutes + ":" + seconds;
  sudokuMistakes.textContent = sudokuErrorCount + " / 3";
  const filled = sudokuValues.filter((value) => value !== 0).length;
  sudokuProgress.textContent = filled + " / 81";
}

function renderSudokuBoard() {
  sudokuBoard.replaceChildren();
  sudokuValues.forEach((value, index) => {
    const row = Math.floor(index / 9);
    const col = index % 9;
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "sudoku-cell";
    cell.setAttribute("role", "gridcell");
    cell.setAttribute("aria-label", "Строка " + (row + 1) + ", столбец " + (col + 1) + (value ? ", " + value : ", пусто"));
    if (sudokuPuzzle[index] !== 0) cell.classList.add("given");
    if (index === sudokuSelected) cell.classList.add("selected");
    if (sudokuSelected >= 0) {
      const selectedValue = sudokuValues[sudokuSelected];
      if (row === Math.floor(sudokuSelected / 9) || col === sudokuSelected % 9) cell.classList.add("related");
      if (selectedValue && value === selectedValue) cell.classList.add("same-number");
    }
    if (col === 2 || col === 5) cell.classList.add("thick-right");
    if (row === 2 || row === 5) cell.classList.add("thick-bottom");
    if (value) {
      cell.textContent = String(value);
      if (sudokuPuzzle[index] === 0) cell.classList.add("user-value");
      if (sudokuPuzzle[index] === 0 && value !== sudokuSolution[row][col]) cell.classList.add("wrong-value");
    } else if (sudokuNotes[index].size) {
      const notes = document.createElement("span");
      notes.className = "cell-notes";
      for (let digit = 1; digit <= 9; digit++) {
        const note = document.createElement("i");
        note.textContent = sudokuNotes[index].has(digit) ? String(digit) : "";
        notes.append(note);
      }
      cell.append(notes);
    }
    cell.addEventListener("click", () => {
      if (sudokuFinished) return;
      sudokuSelected = index;
      renderSudokuBoard();
    });
    sudokuBoard.append(cell);
  });
  updateSudokuStats();
  renderSudokuNumberPad();
}

function renderSudokuNumberPad() {
  sudokuNumberPad.replaceChildren();
  for (let digit = 1; digit <= 9; digit++) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(digit);
    button.className = "number-button";
    const count = sudokuValues.filter((value) => value === digit).length;
    if (count >= 9) button.classList.add("used-up");
    button.disabled = sudokuFinished;
    button.addEventListener("click", () => enterSudokuDigit(digit));
    sudokuNumberPad.append(button);
  }
}

function enterSudokuDigit(digit) {
  if (sudokuFinished || sudokuSelected < 0) {
    sudokuMessage.textContent = "Сначала выбери пустую клетку.";
    return;
  }
  if (sudokuPuzzle[sudokuSelected] !== 0) {
    sudokuMessage.textContent = "Эту цифру изначально дала игра — её нельзя менять.";
    return;
  }
  if (sudokuNotesMode) {
    if (sudokuNotes[sudokuSelected].has(digit)) sudokuNotes[sudokuSelected].delete(digit);
    else sudokuNotes[sudokuSelected].add(digit);
  } else {
    sudokuValues[sudokuSelected] = digit;
    sudokuNotes[sudokuSelected].clear();
    if (digit === sudokuSolution[Math.floor(sudokuSelected / 9)][sudokuSelected % 9]) {
      sudokuMessage.textContent = "Верно! Так держать ♡";
      sudokuMessage.className = "sudoku-message success";
    } else {
      sudokuMessage.textContent = "Не совсем. Можно исправить или проверить позже.";
      sudokuMessage.className = "sudoku-message warning";
    }
    checkSudokuComplete();
  }
  renderSudokuBoard();
}

function checkSudokuComplete() {
  if (sudokuValues.every((value, index) => value === sudokuSolution[Math.floor(index / 9)][index % 9])) {
    sudokuFinished = true;
    clearInterval(sudokuTimer);
    sudokuMessage.textContent = "Ура! Судоку решено. Ты большая умница! ♡";
    sudokuMessage.className = "sudoku-message success";
    renderSudokuNumberPad();
  }
}

function openSudoku() {
  if (!sudokuSolution.length) startSudoku();
  showRoomCompanion("sudoku", sudokuDialog);
  sudokuDialog.showModal();
}

document.querySelector("#sudoku-home").addEventListener("click", () => sudokuDialog.close());
document.querySelector("#sudoku-close").addEventListener("click", () => sudokuDialog.close());
sudokuDialog.addEventListener("click", (event) => {
  if (event.target === sudokuDialog) sudokuDialog.close();
});
document.querySelector("#sudoku-new").addEventListener("click", () => {
  if (!sudokuFinished && sudokuValues.length && !window.confirm("Начать новую игру? Текущая партия закончится.")) return;
  startSudoku();
});
sudokuDifficulty.addEventListener("change", startSudoku);
sudokuNotesButton.addEventListener("click", () => {
  sudokuNotesMode = !sudokuNotesMode;
  sudokuNotesButton.textContent = sudokuNotesMode ? "✎ Заметки: вкл." : "✎ Заметки: выкл.";
  sudokuNotesButton.classList.toggle("active", sudokuNotesMode);
  sudokuMessage.textContent = sudokuNotesMode ? "Режим заметок: выбери цифры-кандидаты." : "Режим заметок выключен.";
});
document.querySelector("#sudoku-erase").addEventListener("click", () => {
  if (sudokuSelected < 0 || sudokuPuzzle[sudokuSelected] !== 0 || sudokuFinished) return;
  sudokuValues[sudokuSelected] = 0;
  sudokuNotes[sudokuSelected].clear();
  renderSudokuBoard();
});
document.querySelector("#sudoku-check").addEventListener("click", () => {
  if (sudokuFinished) return;
  const hasWrong = sudokuValues.some((value, index) => value !== 0 && sudokuPuzzle[index] === 0 && value !== sudokuSolution[Math.floor(index / 9)][index % 9]);
  if (hasWrong) {
    sudokuErrorCount += 1;
    sudokuMessage.textContent = "Есть неверные цифры. Попробуй ещё раз.";
    sudokuMessage.className = "sudoku-message warning";
    if (sudokuErrorCount >= 3) {
      sudokuFinished = true;
      clearInterval(sudokuTimer);
      sudokuMessage.textContent = "Три ошибки — эта партия завершена. Начни новую, когда захочешь.";
    }
  } else {
    sudokuMessage.textContent = "Пока всё верно! Продолжай в своём темпе.";
    sudokuMessage.className = "sudoku-message success";
  }
  updateSudokuStats();
});
document.querySelector("#sudoku-hint").addEventListener("click", () => {
  if (sudokuFinished) return;
  let index = sudokuSelected;
  if (index < 0 || sudokuPuzzle[index] !== 0 || sudokuValues[index] === sudokuSolution[Math.floor(index / 9)][index % 9]) {
    index = sudokuValues.findIndex((value, i) => sudokuPuzzle[i] === 0 && value !== sudokuSolution[Math.floor(i / 9)][i % 9]);
  }
  if (index < 0) return;
  sudokuSelected = index;
  sudokuValues[index] = sudokuSolution[Math.floor(index / 9)][index % 9];
  sudokuNotes[index].clear();
  sudokuMessage.textContent = "Маленькая подсказка готова ♡";
  sudokuMessage.className = "sudoku-message success";
  checkSudokuComplete();
  renderSudokuBoard();
});
document.addEventListener("keydown", (event) => {
  if (!sudokuDialog.open || sudokuFinished) return;
  if (/^[1-9]$/.test(event.key)) enterSudokuDigit(Number(event.key));
  if ((event.key === "Backspace" || event.key === "Delete") && sudokuSelected >= 0) {
    if (sudokuPuzzle[sudokuSelected] === 0) {
      sudokuValues[sudokuSelected] = 0;
      sudokuNotes[sudokuSelected].clear();
      renderSudokuBoard();
    }
  }
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
    event.preventDefault();
    const current = sudokuSelected < 0 ? 0 : sudokuSelected;
    const delta = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[event.key];
    sudokuSelected = Math.max(0, Math.min(80, current + delta));
    renderSudokuBoard();
  }
});


// Planner v1: date-based tasks and daily habit check-ins, stored locally.
const plannerDialog = document.querySelector("#planner-dialog");
const plannerDateInput = document.querySelector("#planner-date");
const plannerTaskForm = document.querySelector("#planner-task-form");
const plannerHabitForm = document.querySelector("#planner-habit-form");
const plannerTaskList = document.querySelector("#planner-task-list");
const plannerHabitList = document.querySelector("#planner-habit-list");
const plannerTaskEmpty = document.querySelector("#planner-task-empty");
const plannerHabitEmpty = document.querySelector("#planner-habit-empty");
const plannerStorageKey = "my-little-world-planner-v1";
let plannerData = loadPlannerData();

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function loadPlannerData() {
  try {
    const saved = JSON.parse(localStorage.getItem(plannerStorageKey) || "{}");
    return {
      tasks: Array.isArray(saved.tasks) ? saved.tasks : [],
      habits: Array.isArray(saved.habits) ? saved.habits : []
    };
  } catch {
    return { tasks: [], habits: [] };
  }
}

function savePlannerData() {
  try {
    localStorage.setItem(plannerStorageKey, JSON.stringify(plannerData));
    return true;
  } catch {
    const note = document.querySelector(".planner-storage-note");
    note.textContent = "Не получилось сохранить изменения: возможно, в браузере закончилось место.";
    return false;
  }
}

function selectedPlannerDate() {
  return plannerDateInput.value || localDateKey();
}

function openPlanner() {
  if (!plannerDateInput.value) plannerDateInput.value = localDateKey();
  renderPlanner();
  showRoomCompanion("planner", plannerDialog);
  plannerDialog.showModal();
}

function renderPlanner() {
  const date = selectedPlannerDate();
  const dateObject = new Date(date + "T12:00:00");
  const prettyDate = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", weekday: "long" }).format(dateObject);
  document.querySelector("#planner-date-title").textContent = prettyDate.charAt(0).toUpperCase() + prettyDate.slice(1) + " ♡";
  const tasks = plannerData.tasks.filter((task) => task.date === date);
  const completedTasks = tasks.filter((task) => task.done).length;
  document.querySelector("#planner-task-count").textContent = completedTasks + " / " + tasks.length;
  plannerTaskList.replaceChildren();
  plannerTaskEmpty.hidden = tasks.length > 0;
  tasks.sort((a, b) => Number(a.done) - Number(b.done)).forEach((task) => {
    const item = document.createElement("div");
    item.className = "planner-task-item" + (task.done ? " is-done" : "");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = Boolean(task.done);
    check.setAttribute("aria-label", "Отметить задачу выполненной");
    check.addEventListener("change", () => {
      task.done = check.checked;
      savePlannerData();
      renderPlanner();
    });
    const label = document.createElement("span");
    label.className = "planner-task-text";
    label.textContent = task.title;
    const priority = document.createElement("span");
    priority.className = "planner-priority " + task.priority;
    priority.textContent = task.priority === "urgent" ? "срочно" : task.priority === "important" ? "важно" : "";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "planner-remove";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Удалить задачу");
    remove.addEventListener("click", () => {
      plannerData.tasks = plannerData.tasks.filter((entry) => entry.id !== task.id);
      savePlannerData();
      renderPlanner();
    });
    item.append(check, label, priority, remove);
    plannerTaskList.append(item);
  });

  const completedHabits = plannerData.habits.filter((habit) => Array.isArray(habit.days) && habit.days.includes(date)).length;
  document.querySelector("#planner-habit-count").textContent = completedHabits + " / " + plannerData.habits.length;
  plannerHabitList.replaceChildren();
  plannerHabitEmpty.hidden = plannerData.habits.length > 0;
  plannerData.habits.forEach((habit) => {
    const item = document.createElement("label");
    item.className = "planner-habit-item";
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = Array.isArray(habit.days) && habit.days.includes(date);
    check.addEventListener("change", () => {
      if (!Array.isArray(habit.days)) habit.days = [];
      if (check.checked && !habit.days.includes(date)) habit.days.push(date);
      if (!check.checked) habit.days = habit.days.filter((day) => day !== date);
      savePlannerData();
      renderPlanner();
    });
    const name = document.createElement("span");
    name.textContent = habit.title;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "planner-remove";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Удалить привычку");
    remove.addEventListener("click", (event) => {
      event.preventDefault();
      plannerData.habits = plannerData.habits.filter((entry) => entry.id !== habit.id);
      savePlannerData();
      renderPlanner();
    });
    item.append(check, name, remove);
    plannerHabitList.append(item);
  });
}

plannerTaskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#planner-task-input");
  const title = input.value.trim();
  if (!title) return;
  plannerData.tasks.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    title,
    date: selectedPlannerDate(),
    priority: document.querySelector("#planner-task-priority").value,
    done: false
  });
  input.value = "";
  savePlannerData();
  renderPlanner();
  input.focus();
});

plannerHabitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#planner-habit-input");
  const title = input.value.trim();
  if (!title) return;
  plannerData.habits.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    title,
    days: []
  });
  input.value = "";
  savePlannerData();
  renderPlanner();
  input.focus();
});

plannerDateInput.addEventListener("change", renderPlanner);
document.querySelector("#planner-home").addEventListener("click", () => plannerDialog.close());
document.querySelector("#planner-close").addEventListener("click", () => plannerDialog.close());
plannerDialog.addEventListener("click", (event) => {
  if (event.target === plannerDialog) plannerDialog.close();
});


// Inspiration room: personal image boards with local uploads.
const inspirationDialog = document.querySelector("#inspiration-dialog");
const inspirationTabs = document.querySelector("#inspiration-board-tabs");
const inspirationGrid = document.querySelector("#inspiration-grid");
const inspirationEmpty = document.querySelector("#inspiration-empty");
const inspirationImageInput = document.querySelector("#inspiration-image");
const inspirationCaptionInput = document.querySelector("#inspiration-caption");
const inspirationStorageKey = "my-little-world-inspiration-v1";
const starterBoards = [
  { id: "outfits", title: "Образы", items: [] },
  { id: "beauty", title: "Красота", items: [] },
  { id: "interiors", title: "Интерьеры", items: [] },
  { id: "little-things", title: "Маленькие радости", items: [] }
];
let inspirationData = loadInspirationData();
let activeInspirationBoard = inspirationData.boards[0]?.id || "outfits";
let pendingInspirationImage = "";

function loadInspirationData() {
  try {
    const saved = JSON.parse(localStorage.getItem(inspirationStorageKey) || "null");
    if (saved && Array.isArray(saved.boards) && saved.boards.length) {
      return { boards: saved.boards.map((board) => ({
        id: String(board.id),
        title: String(board.title || "Моя доска"),
        items: Array.isArray(board.items) ? board.items : []
      })) };
    }
  } catch {}
  return { boards: starterBoards.map((board) => ({ ...board, items: [] })) };
}

function saveInspirationData() {
  try {
    localStorage.setItem(inspirationStorageKey, JSON.stringify(inspirationData));
    document.querySelector(".inspiration-storage-note").textContent = "Все изменения сохранены ♡";
    return true;
  } catch {
    document.querySelector(".inspiration-storage-note").textContent = "Не хватило места в браузере. Попробуй добавить изображение меньшего размера.";
    return false;
  }
}

function activeInspiration() {
  return inspirationData.boards.find((board) => board.id === activeInspirationBoard);
}

function openInspiration() {
  if (!activeInspiration()) activeInspirationBoard = inspirationData.boards[0].id;
  renderInspiration();
  showRoomCompanion("inspiration", inspirationDialog);
  inspirationDialog.showModal();
}

function renderInspiration() {
  inspirationTabs.replaceChildren();
  inspirationData.boards.forEach((board) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "inspiration-tab" + (board.id === activeInspirationBoard ? " active" : "");
    tab.textContent = board.title;
    tab.addEventListener("click", () => {
      activeInspirationBoard = board.id;
      pendingInspirationImage = "";
      inspirationImageInput.value = "";
      inspirationCaptionInput.value = "";
      renderInspiration();
    });
    inspirationTabs.append(tab);
  });

  const board = activeInspiration();
  if (!board) return;
  document.querySelector("#inspiration-board-title").textContent = board.title;
  document.querySelector("#inspiration-delete-board").disabled = inspirationData.boards.length <= 1;
  inspirationGrid.replaceChildren();
  inspirationEmpty.hidden = board.items.length > 0;
  board.items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "inspiration-card";
    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.caption || "Изображение из коллекции";
    image.loading = "lazy";
    const footer = document.createElement("div");
    footer.className = "inspiration-card-footer";
    const caption = document.createElement("span");
    caption.textContent = item.caption || "Без подписи";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Удалить изображение");
    remove.addEventListener("click", () => {
      board.items = board.items.filter((entry) => entry.id !== item.id);
      saveInspirationData();
      renderInspiration();
    });
    footer.append(caption, remove);
    card.append(image, footer);
    inspirationGrid.append(card);
  });
}

document.querySelector("#inspiration-add-board").addEventListener("click", () => {
  const title = window.prompt("Как назовём новую доску?");
  if (!title || !title.trim()) return;
  const cleanTitle = title.trim().slice(0, 32);
  if (inspirationData.boards.some((board) => board.title.toLocaleLowerCase() === cleanTitle.toLocaleLowerCase())) {
    window.alert("Доска с таким названием уже есть.");
    return;
  }
  const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
  inspirationData.boards.push({ id, title: cleanTitle, items: [] });
  activeInspirationBoard = id;
  saveInspirationData();
  renderInspiration();
});

document.querySelector("#inspiration-delete-board").addEventListener("click", () => {
  if (inspirationData.boards.length <= 1) return;
  const board = activeInspiration();
  if (!window.confirm('Удалить доску «' + board.title + '» вместе со всеми изображениями?')) return;
  inspirationData.boards = inspirationData.boards.filter((entry) => entry.id !== board.id);
  activeInspirationBoard = inspirationData.boards[0].id;
  saveInspirationData();
  renderInspiration();
});

inspirationImageInput.addEventListener("change", () => {
  const file = inspirationImageInput.files?.[0];
  pendingInspirationImage = "";
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    window.alert("Пожалуйста, выбери файл изображения.");
    inspirationImageInput.value = "";
    return;
  }
  if (file.size > 1_500_000) {
    window.alert("Изображение слишком большое. Выбери файл до 1,5 МБ, чтобы не переполнять хранилище.");
    inspirationImageInput.value = "";
    return;
  }
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    pendingInspirationImage = String(reader.result || "");
    document.querySelector(".inspiration-hint").textContent = "Изображение выбрано. Добавь подпись и нажми «Сохранить».";
  });
  reader.addEventListener("error", () => {
    window.alert("Не получилось прочитать этот файл.");
    pendingInspirationImage = "";
  });
  reader.readAsDataURL(file);
});

document.querySelector("#inspiration-item-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!pendingInspirationImage) {
    window.alert("Сначала выбери изображение.");
    return;
  }
  const board = activeInspiration();
  if (!board) return;
  board.items.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    image: pendingInspirationImage,
    caption: inspirationCaptionInput.value.trim()
  });
  if (saveInspirationData()) {
    pendingInspirationImage = "";
    inspirationImageInput.value = "";
    inspirationCaptionInput.value = "";
    document.querySelector(".inspiration-hint").textContent = "Добавляй собственные изображения с устройства. Они останутся в этой коллекции на текущем устройстве.";
    renderInspiration();
  } else {
    board.items.shift();
  }
});

document.querySelector("#inspiration-home").addEventListener("click", () => inspirationDialog.close());
document.querySelector("#inspiration-close").addEventListener("click", () => inspirationDialog.close());
inspirationDialog.addEventListener("click", (event) => {
  if (event.target === inspirationDialog) inspirationDialog.close();
});


// Discovery journal: a small curated starter collection with search and reading status.
const journalDialog = document.querySelector("#journal-dialog");
const journalArticleDialog = document.querySelector("#journal-article-dialog");
const journalGrid = document.querySelector("#journal-article-grid");
const journalSearch = document.querySelector("#journal-search");
const journalFilter = document.querySelector("#journal-filter");
const journalCategories = document.querySelector("#journal-categories");
const journalStorageKey = "my-little-world-journal-v1";
const journalArticles = [
  { id:"color", category:"Искусство", title:"Почему мы чувствуем цвет", subtitle:"Немного о том, как оттенки влияют на настроение и восприятие.", minutes:4, body:[
    ["Цвет — это не только украшение","Мы встречаем цвета повсюду: в одежде, комнатах, книгах и природе. Один и тот же оттенок может казаться спокойным, торжественным или энергичным — многое зависит от освещения, соседних цветов и личного опыта."],
    ["Контекст меняет впечатление","Мягкий розовый рядом с кремовым выглядит нежно, а рядом с насыщенным красным становится заметнее и драматичнее. Поэтому дизайнеры рассматривают не только отдельный цвет, но и сочетания."],
    ["Попробуй маленький эксперимент","Выбери три оттенка, которые тебе нравятся, и собери из них небольшую палитру. Посмотри, как меняется ощущение, если сделать один цвет главным, а два других оставить акцентами."]
  ]},
  { id:"sleep", category:"Наука", title:"Как мозг отдыхает во сне", subtitle:"Что происходит с памятью, вниманием и впечатлениями за ночь.", minutes:5, body:[
    ["Сон — активная работа","Во время сна мозг не выключается. Сон состоит из повторяющихся циклов, в которых чередуются разные состояния активности."],
    ["Память и впечатления","Исследования связывают сон с обработкой информации и закреплением некоторых воспоминаний. Это одна из причин, почему отдых важен для обучения."],
    ["Небольшой ритуал","Попробуй перед сном записать три мысли о прошедшем дне и убрать яркий экран хотя бы на несколько минут. Это не волшебная формула, а спокойный способ завершить день."]
  ]},
  { id:"architecture", category:"История", title:"Откуда взялись уютные библиотеки", subtitle:"Как менялись пространства для чтения — от древних собраний до читальных залов.", minutes:4, body:[
    ["Книги собирали задолго до привычных библиотек","В разные эпохи тексты хранили при дворцах, храмах, школах и частных домах. Доступ к ним часто был ограничен, а сами собрания отражали знания и интересы своего времени."],
    ["Читальный зал как особое место","Со временем библиотеки стали общественными пространствами. В них появились каталоги, правила хранения и специальные залы для работы с книгами."],
    ["Почему нам нравится библиотечная атмосфера","Тишина, свет, полки и бумага создают ощущение сосредоточенности. Но уютная библиотека может быть и современной: главное — доступ к знаниям и место, где можно спокойно думать."]
  ]},
  { id:"plants", category:"Природа", title:"Как растения тянутся к свету", subtitle:"Маленькое знакомство с фототропизмом и жизнью на подоконнике.", minutes:3, body:[
    ["Растения замечают направление света","Побеги многих растений растут в сторону источника света. Это явление называют фототропизмом."],
    ["Как это происходит","Распределение растительных гормонов, в том числе ауксинов, влияет на удлинение клеток. Из-за неодинакового роста разных сторон побег изгибается."],
    ["Наблюдение дома","Поставь растение в место с боковым освещением и несколько дней наблюдай за направлением роста. Не забывай поворачивать горшок, если хочешь более равномерную форму."]
  ]},
  { id:"language", category:"Язык", title:"Почему слова меняют значение", subtitle:"Как язык хранит историю и подстраивается под жизнь людей.", minutes:4, body:[
    ["Язык постоянно движется","Слова могут получать новые значения, менять оттенки смысла или выходить из употребления. На это влияют технологии, культура и повседневное общение."],
    ["Значение зависит от контекста","Одно слово иногда обозначает разные вещи в зависимости от ситуации. Контекст помогает понять, какой смысл имел в виду говорящий."],
    ["Собери свою коллекцию","Записывай необычные слова, которые встречаются в книгах или разговорах. Через время получится маленький личный словарь."]
  ]},
  { id:"memory", category:"Психология", title:"Почему воспоминания не похожи на видео", subtitle:"Память не просто хранит прошлое — она каждый раз его восстанавливает.", minutes:5, body:[
    ["Воспоминание — это реконструкция","Когда мы вспоминаем событие, мозг собирает его из разных элементов. Поэтому детали могут меняться со временем."],
    ["На память влияет настоящее","Настроение, новые знания и последующие разговоры могут влиять на то, как мы рассказываем о прошлом. Это обычная особенность человеческой памяти."],
    ["Как бережно сохранять моменты","Фотографии, дневник и короткие заметки помогают оставить подсказки для будущих воспоминаний. Они не заменяют память, но могут вернуть детали."]
  ]}
];
const journalCategoryNames = ["Все","Наука","Искусство","История","Природа","Язык","Психология"];
let journalActiveCategory = "Все";
let journalOpenedArticle = null;
let journalState = loadJournalState();

function loadJournalState() {
  try {
    const saved = JSON.parse(localStorage.getItem(journalStorageKey) || "{}");
    return { read: Array.isArray(saved.read) ? saved.read : [], saved: Array.isArray(saved.saved) ? saved.saved : [] };
  } catch {
    return { read: [], saved: [] };
  }
}

function saveJournalState() {
  try {
    localStorage.setItem(journalStorageKey, JSON.stringify(journalState));
    return true;
  } catch {
    return false;
  }
}

function openJournal() {
  renderJournal();
  showRoomCompanion("articles", journalDialog);
  journalDialog.showModal();
}

function renderJournal() {
  journalCategories.replaceChildren();
  journalCategoryNames.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "journal-category" + (journalActiveCategory === category ? " active" : "");
    button.textContent = category;
    button.addEventListener("click", () => {
      journalActiveCategory = category;
      renderJournal();
    });
    journalCategories.append(button);
  });
  const query = journalSearch.value.trim().toLocaleLowerCase();
  const filter = journalFilter.value;
  const filtered = journalArticles.filter((article) => {
    const matchesCategory = journalActiveCategory === "Все" || article.category === journalActiveCategory;
    const matchesQuery = (article.title + " " + article.subtitle + " " + article.category).toLocaleLowerCase().includes(query);
    const matchesFilter = filter === "all" || (filter === "read" && journalState.read.includes(article.id)) || (filter === "unread" && !journalState.read.includes(article.id)) || (filter === "saved" && journalState.saved.includes(article.id));
    return matchesCategory && matchesQuery && matchesFilter;
  });
  const featured = document.querySelector("#journal-featured");
  featured.replaceChildren();
  const featuredArticle = journalArticles[0];
  if (journalActiveCategory === "Все" && filter === "all" && !query) {
    const feature = document.createElement("button");
    feature.type = "button";
    feature.className = "journal-feature-card";
    const label = document.createElement("span");
    label.className = "planner-kicker";
    label.textContent = "ИСТОРИЯ ДНЯ · " + featuredArticle.category.toUpperCase();
    const title = document.createElement("strong");
    title.textContent = featuredArticle.title;
    const description = document.createElement("span");
    description.textContent = featuredArticle.subtitle;
    const link = document.createElement("span");
    link.textContent = "Читать статью →";
    feature.append(label,title,description,link);
    feature.addEventListener("click",()=>openJournalArticle(featuredArticle.id));
    featured.append(feature);
  }
  journalGrid.replaceChildren();
  filtered.forEach((article) => {
    const card = document.createElement("article");
    card.className = "journal-card";
    const top = document.createElement("div");
    top.className = "journal-card-top";
    const category = document.createElement("span");
    category.textContent = article.category;
    const favorite = document.createElement("button");
    favorite.type = "button";
    favorite.textContent = journalState.saved.includes(article.id) ? "♥" : "♡";
    favorite.setAttribute("aria-label", journalState.saved.includes(article.id) ? "Убрать из избранного" : "Добавить в избранное");
    favorite.addEventListener("click", () => {
      journalState.saved = journalState.saved.includes(article.id) ? journalState.saved.filter(id=>id!==article.id) : [...journalState.saved,article.id];
      saveJournalState();
      renderJournal();
    });
    top.append(category,favorite);
    const title = document.createElement("h3");
    title.textContent = article.title;
    const subtitle = document.createElement("p");
    subtitle.textContent = article.subtitle;
    const bottom = document.createElement("div");
    bottom.className = "journal-card-bottom";
    const minutes = document.createElement("span");
    minutes.textContent = article.minutes + " мин чтения";
    const status = document.createElement("span");
    status.textContent = journalState.read.includes(article.id) ? "Прочитано ✓" : "Открыть →";
    bottom.append(minutes,status);
    card.append(top,title,subtitle,bottom);
    card.addEventListener("click",(event) => {
      if (event.target.closest("button")) return;
      openJournalArticle(article.id);
    });
    journalGrid.append(card);
  });
  document.querySelector("#journal-results-count").textContent = filtered.length + " материалов";
  journalEmptyState(filtered.length);
  document.querySelector("#journal-read-count").textContent = journalState.read.length;
}

function journalEmptyState(count) {
  document.querySelector("#journal-empty").hidden = count > 0;
}

function openJournalArticle(id) {
  const article = journalArticles.find((item)=>item.id===id);
  if (!article) return;
  journalOpenedArticle = id;
  const body = document.querySelector("#journal-article-body");
  body.replaceChildren();
  const category = document.createElement("span");
  category.className = "planner-kicker";
  category.textContent = article.category.toUpperCase() + " · " + article.minutes + " МИН ЧТЕНИЯ";
  const title = document.createElement("h1");
  title.textContent = article.title;
  const subtitle = document.createElement("p");
  subtitle.className = "journal-article-subtitle";
  subtitle.textContent = article.subtitle;
  body.append(category,title,subtitle);
  article.body.forEach(([heading,paragraph]) => {
    const section = document.createElement("section");
    const h3 = document.createElement("h3");
    h3.textContent = heading;
    const p = document.createElement("p");
    p.textContent = paragraph;
    section.append(h3,p);
    body.append(section);
  });
  document.querySelector("#journal-article-save").textContent = journalState.saved.includes(id) ? "♥ В избранном" : "♡ В избранное";
  document.querySelector("#journal-article-mark").textContent = journalState.read.includes(id) ? "Уже прочитано ✓" : "Отметить прочитанным ✓";
  journalArticleDialog.showModal();
}

journalSearch.addEventListener("input",renderJournal);
journalFilter.addEventListener("change",renderJournal);
document.querySelector("#journal-article-save").addEventListener("click",()=>{
  if (!journalOpenedArticle) return;
  const id=journalOpenedArticle;
  journalState.saved=journalState.saved.includes(id)?journalState.saved.filter(item=>item!==id):[...journalState.saved,id];
  saveJournalState();
  document.querySelector("#journal-article-save").textContent=journalState.saved.includes(id)?"♥ В избранном":"♡ В избранное";
  renderJournal();
});
document.querySelector("#journal-article-mark").addEventListener("click",()=>{
  if (!journalOpenedArticle) return;
  if (!journalState.read.includes(journalOpenedArticle)) journalState.read.push(journalOpenedArticle);
  saveJournalState();
  document.querySelector("#journal-article-mark").textContent="Уже прочитано ✓";
  renderJournal();
});
document.querySelector("#journal-home").addEventListener("click",()=>journalDialog.close());
document.querySelector("#journal-close").addEventListener("click",()=>journalDialog.close());
document.querySelector("#journal-article-close").addEventListener("click",()=>journalArticleDialog.close());
journalDialog.addEventListener("click",(event)=>{if(event.target===journalDialog)journalDialog.close();});
journalArticleDialog.addEventListener("click",(event)=>{if(event.target===journalArticleDialog)journalArticleDialog.close();});


// Romance library: original short stories, chapter progress, bookmarks and notes.
const romanceStories = [
  {
    id:"letters", title:"Письма между парами", subtitle:"Два человека, одна университетская библиотека и записки, которые случайно становятся важнее лекций.",
    genre:"Университет", tropes:["Переписка","Медленное сближение","Счастливый финал"], mood:"Нежная романтика", chapters:[
      {title:"Глава 1. Чужая закладка",text:[
        "В библиотеке всегда пахло бумагой, пылью и чем-то сладким — кажется, кто-то каждый день приносил сюда ванильный кофе. Лера занимала одно и то же место у окна, раскладывала конспекты по цветам и старалась не замечать, что за соседним столом почти всегда сидит один и тот же парень.",
        "В тот вторник между страницами её учебника обнаружилась маленькая записка: «Вы оставили здесь самое важное». Лера нахмурилась, проверила закладки и нашла ещё один листок. На нём было нарисовано смешное облако и написано: «Кажется, это ваше настроение перед экзаменом».",
        "Она подняла глаза. Парень за соседним столом делал вид, что очень увлечён книгой. Но уголки его губ выдавали его с головой."
      ]},
      {title:"Глава 2. Ответ на полях",text:[
        "На следующий день Лера вернулась с ответом. Она вложила записку в книгу, которую оставил сосед: «Моё настроение стало лучше. Но автор облака всё ещё не представился».",
        "Ответ появился через десять минут: «Миша. Архитектура. Плохо рисую облака, зато умею находить свободные места у окна».",
        "Они начали обмениваться короткими посланиями между занятиями. Сначала обсуждали книги и преподавателей, потом — любимые песни, смешные привычки и то, куда каждый мечтает уехать хотя бы на один день."
      ]},
      {title:"Глава 3. Не только записки",text:[
        "В конце семестра библиотека закрывалась раньше обычного. Лера уже собирала вещи, когда Миша подошёл к её столу. В руках у него была та самая первая записка, аккуратно сложенная вчетверо.",
        "«Я подумал, что пора познакомиться не через поля учебников», — сказал он. Лера улыбнулась: «А я подумала, что ты никогда не решишься».",
        "Они вышли вместе в прохладный вечер. На улице моросил дождь, и Миша раскрыл зонт. Лера взяла его под руку, а записку оставила в книге — как начало истории, которую теперь они будут писать вместе."
      ]}
    ]
  },
  {
    id:"summer", title:"Кофе на двоих", subtitle:"Случайная встреча в маленькой кофейне, общий плейлист и лето, которое никто не хотел отпускать.",
    genre:"Современная романтика", tropes:["Случайная встреча","Общие интересы","Счастливый финал"], mood:"Тёплая история", chapters:[
      {title:"Глава 1. Последний столик",text:[
        "В маленькой кофейне у канала оставался только один свободный столик. Аня уже собиралась сесть, когда заметила на стуле чужой шарф и услышала: «Ой, простите, это моё место — точнее, мой шарф. Само место, конечно, общее».",
        "Парень улыбнулся так искренне, что Аня не смогла удержаться от смеха. Его звали Илья, он ждал друга, который опаздывал уже двадцать минут, и совершенно не возражал против компании.",
        "Они заказали кофе, а потом обнаружили, что оба слушают один и тот же маленький музыкальный проект, о котором почти никто не знал."
      ]},
      {title:"Глава 2. Плейлист",text:[
        "На следующий день Илья прислал Ане ссылку на плейлист. В нём были песни для прогулок, для дождя и для тех вечеров, когда хочется смотреть на огни города.",
        "Аня добавила туда три своих любимых трека и подписала один: «Для дороги домой». Илья ответил: «Тогда однажды давай пройдём её вместе».",
        "Они стали встречаться после работы и учёбы. Иногда гуляли часами, иногда просто сидели в кофейне и делились новостями. Лето незаметно стало их общим маленьким секретом."
      ]},
      {title:"Глава 3. Дольше, чем лето",text:[
        "В последний августовский вечер они снова пришли в ту кофейню. За окном шёл тёплый дождь, а в плейлисте играла та самая песня для дороги домой.",
        "«Я не хочу, чтобы это закончилось вместе с летом», — сказал Илья. Аня посмотрела на него и ответила: «Тогда не будем заканчивать».",
        "Они вышли на улицу под одним зонтом. Город пах дождём и свежей выпечкой, а впереди было ещё столько обычных дней, которые вдруг обещали стать особенными."
      ]}
    ]
  }
];
const romanceStorageKey="my-little-world-romance-v1";
const romanceLibraryDialog=document.querySelector("#library-dialog");
const romanceReaderDialog=document.querySelector("#library-reader-dialog");
const romanceGrid=document.querySelector("#library-story-grid");
const romanceSearch=document.querySelector("#library-search");
const romanceFilter=document.querySelector("#library-filter");
let romanceState=loadRomanceState();
let activeRomanceStory=null;
let activeRomanceChapter=0;
let activeRomanceGenre="Все";

function loadRomanceState() {
  try {
    const saved=JSON.parse(localStorage.getItem(romanceStorageKey)||"{}");
    return { progress:saved.progress&&typeof saved.progress==="object"?saved.progress:{}, favorites:Array.isArray(saved.favorites)?saved.favorites:[], bookmarks:saved.bookmarks&&typeof saved.bookmarks==="object"?saved.bookmarks:{}, notes:saved.notes&&typeof saved.notes==="object"?saved.notes:{} };
  } catch { return {progress:{},favorites:[],bookmarks:{},notes:{}}; }
}
function saveRomanceState() {
  try {
    localStorage.setItem(romanceStorageKey,JSON.stringify(romanceState));
    return true;
  } catch {
    window.alert("Не получилось сохранить изменения: возможно, в браузере закончилось место.");
    return false;
  }
}
function romanceProgress(story) {
  const saved=romanceState.progress[story.id];
  return saved&&Number.isInteger(saved.chapter)?saved.chapter:0;
}
function romanceIsFinished(story) {
  const saved=romanceState.progress[story.id];
  return Boolean(saved&&saved.finished);
}
function openRomanceLibrary() {
  renderRomanceLibrary();
  showRoomCompanion("library", romanceLibraryDialog);
  romanceLibraryDialog.showModal();
}
function renderRomanceLibrary() {
  const genres=["Все",...new Set(romanceStories.map(story=>story.genre))];
  const genreWrap=document.querySelector("#library-genres");
  genreWrap.replaceChildren();
  genres.forEach(genre=>{
    const button=document.createElement("button");
    button.type="button";
    button.className="library-genre"+(genre===activeRomanceGenre?" active":"");
    button.textContent=genre;
    button.addEventListener("click",()=>{activeRomanceGenre=genre;renderRomanceLibrary();});
    genreWrap.append(button);
  });
  const query=romanceSearch.value.trim().toLocaleLowerCase();
  const filter=romanceFilter.value;
  const filtered=romanceStories.filter(story=>{
    const haystack=[story.title,story.subtitle,story.genre,...story.tropes].join(" ").toLocaleLowerCase();
    const matchesGenre=activeRomanceGenre==="Все"||story.genre===activeRomanceGenre;
    const matchesQuery=haystack.includes(query);
    const progress=romanceState.progress[story.id];
    const matchesFilter=filter==="all"||(filter==="favorites"&&romanceState.favorites.includes(story.id))||(filter==="finished"&&romanceIsFinished(story))||(filter==="reading"&&Boolean(progress)&&!progress.finished);
    return matchesGenre&&matchesQuery&&matchesFilter;
  });
  romanceGrid.replaceChildren();
  filtered.forEach(story=>{
    const card=document.createElement("article");
    card.className="library-story-card";
    const cover=document.createElement("div");
    cover.className="library-story-cover "+(story.id==="letters"?"cover-letters":"cover-summer");
    const ornament=document.createElement("span");
    ornament.textContent=story.id==="letters"?"✉":"☕";
    const coverTitle=document.createElement("strong");
    coverTitle.textContent=story.title;
    const coverSub=document.createElement("small");
    coverSub.textContent=story.mood;
    cover.append(ornament,coverTitle,coverSub);
    const info=document.createElement("div");
    info.className="library-story-info";
    const genre=document.createElement("span");
    genre.className="planner-kicker";
    genre.textContent=story.genre.toUpperCase();
    const title=document.createElement("h3");
    title.textContent=story.title;
    const subtitle=document.createElement("p");
    subtitle.textContent=story.subtitle;
    const tags=document.createElement("div");
    tags.className="library-story-tags";
    story.tropes.forEach(trope=>{const tag=document.createElement("span");tag.textContent=trope;tags.append(tag);});
    const footer=document.createElement("div");
    footer.className="library-story-footer";
    const status=document.createElement("span");
    status.textContent=romanceIsFinished(story)?"Прочитано ✓":romanceState.progress[story.id]?"Продолжить чтение":"3 главы";
    const favorite=document.createElement("button");
    favorite.type="button";
    favorite.textContent=romanceState.favorites.includes(story.id)?"♥":"♡";
    favorite.setAttribute("aria-label","Добавить в избранное");
    favorite.addEventListener("click",event=>{
      event.stopPropagation();
      romanceState.favorites=romanceState.favorites.includes(story.id)?romanceState.favorites.filter(id=>id!==story.id):[...romanceState.favorites,story.id];
      saveRomanceState();renderRomanceLibrary();
    });
    footer.append(status,favorite);
    info.append(genre,title,subtitle,tags,footer);
    card.append(cover,info);
    card.addEventListener("click",()=>openRomanceReader(story.id));
    romanceGrid.append(card);
  });
  document.querySelector("#library-empty").hidden=filtered.length>0;
  document.querySelector("#library-reading-count").textContent=Object.entries(romanceState.progress).filter(([id,value])=>value&&!value.finished).length;
}
function openRomanceReader(id) {
  activeRomanceStory=romanceStories.find(story=>story.id===id);
  if(!activeRomanceStory)return;
  const saved=romanceState.progress[id];
  const bookmark=romanceState.bookmarks[id];
  activeRomanceChapter=bookmark!==undefined?bookmark:(saved&&Number.isInteger(saved.chapter)?saved.chapter:0);
  activeRomanceChapter=Math.max(0,Math.min(activeRomanceStory.chapters.length-1,activeRomanceChapter));
  renderRomanceChapter();
  romanceReaderDialog.showModal();
}
function renderRomanceChapter() {
  const story=activeRomanceStory;
  if(!story)return;
  const chapter=story.chapters[activeRomanceChapter];
  document.querySelector("#library-reader-meta").textContent=story.genre+" · "+story.mood;
  document.querySelector("#library-reader-title").textContent=story.title;
  document.querySelector("#library-reader-subtitle").textContent=story.subtitle;
  document.querySelector("#library-chapter-count").textContent=chapter.title;
  const article=document.querySelector("#library-chapter-text");
  article.replaceChildren();
  chapter.text.forEach(paragraph=>{const p=document.createElement("p");p.textContent=paragraph;article.append(p);});
  document.querySelector("#library-prev-chapter").disabled=activeRomanceChapter===0;
  document.querySelector("#library-next-chapter").textContent=activeRomanceChapter===story.chapters.length-1?"Завершить ♡":"Дальше →";
  document.querySelector("#library-progress-fill").style.width=((activeRomanceChapter+1)/story.chapters.length*100)+"%";
  document.querySelector("#library-bookmark").textContent=romanceState.bookmarks[story.id]===activeRomanceChapter?"♥ Закладка сохранена":"♡ Сохранить закладку";
  document.querySelector("#library-favorite").textContent=romanceState.favorites.includes(story.id)?"♥ В избранном":"♡ В избранное";
  document.querySelector("#library-note-input").value=romanceState.notes[story.id]||"";
  const wasFinished=romanceIsFinished(story);
  romanceState.progress[story.id]={chapter:activeRomanceChapter,finished:wasFinished&&activeRomanceChapter===story.chapters.length-1};
  saveRomanceState();
}
document.querySelector("#library-prev-chapter").addEventListener("click",()=>{
  if(!activeRomanceStory||activeRomanceChapter===0)return;
  activeRomanceChapter--;renderRomanceChapter();
});
document.querySelector("#library-next-chapter").addEventListener("click",()=>{
  if(!activeRomanceStory)return;
  if(activeRomanceChapter<activeRomanceStory.chapters.length-1){activeRomanceChapter++;renderRomanceChapter();}
  else{
    romanceState.progress[activeRomanceStory.id]={chapter:activeRomanceChapter,finished:true};
    saveRomanceState();
    romanceReaderDialog.close();
    renderRomanceLibrary();
  }
});
document.querySelector("#library-bookmark").addEventListener("click",()=>{
  if(!activeRomanceStory)return;
  if(romanceState.bookmarks[activeRomanceStory.id]===activeRomanceChapter)delete romanceState.bookmarks[activeRomanceStory.id];
  else romanceState.bookmarks[activeRomanceStory.id]=activeRomanceChapter;
  saveRomanceState();renderRomanceChapter();
});
document.querySelector("#library-favorite").addEventListener("click",()=>{
  if(!activeRomanceStory)return;
  const id=activeRomanceStory.id;
  romanceState.favorites=romanceState.favorites.includes(id)?romanceState.favorites.filter(item=>item!==id):[...romanceState.favorites,id];
  saveRomanceState();renderRomanceChapter();
});
document.querySelector("#library-save-note").addEventListener("click",()=>{
  if(!activeRomanceStory)return;
  romanceState.notes[activeRomanceStory.id]=document.querySelector("#library-note-input").value;
  saveRomanceState();
  document.querySelector("#library-save-note").textContent="Сохранено ✓";
  window.setTimeout(()=>{document.querySelector("#library-save-note").textContent="Сохранить заметку";},1400);
});
romanceSearch.addEventListener("input",renderRomanceLibrary);
romanceFilter.addEventListener("change",renderRomanceLibrary);
document.querySelector("#library-home").addEventListener("click",()=>romanceLibraryDialog.close());
document.querySelector("#library-close").addEventListener("click",()=>romanceLibraryDialog.close());
document.querySelector("#library-reader-back").addEventListener("click",()=>{romanceReaderDialog.close();renderRomanceLibrary();});
document.querySelector("#library-reader-close").addEventListener("click",()=>romanceReaderDialog.close());
romanceLibraryDialog.addEventListener("click",event=>{if(event.target===romanceLibraryDialog)romanceLibraryDialog.close();});
romanceReaderDialog.addEventListener("click",event=>{if(event.target===romanceReaderDialog)romanceReaderDialog.close();});


// Island mailbox: six little letters, with read status stored on this device.
const mailboxLetters = [
  { id:"pugovka", from:"Пуговка", room:"Дневник", symbol:"♡", subject:"Для твоей тихой страницы", body:"Привет, милая!\n\nСегодня можно оставить одну страницу пустой — и это тоже нормально. Не каждый день обязан становиться историей. Иногда достаточно просто прожить его, заметить что-то хорошее и бережно отнестись к себе.\n\nОбнимаю, Пуговка ♡" },
  { id:"pixel", from:"Пиксель", room:"Судоку", symbol:"▦", subject:"Маленькая пауза", body:"Эй, привет!\n\nЕсли какая-то задачка не решается, отойди на минутку, потянись и посмотри в окно. Иногда правильная цифра находится именно тогда, когда перестаёшь на неё сердиться.\n\nТвой логичный друг, Пиксель" },
  { id:"kroshka", from:"Крошка", room:"Планер", symbol:"✧", subject:"Не планируй всё сразу", body:"Привет!\n\nВыбери на сегодня одну важную вещь и одну приятную. Этого уже достаточно, чтобы день имел направление и маленькую радость. Остальное можно перенести без чувства вины.\n\nТвоя Крошка ୨୧" },
  { id:"businka", from:"Бусинка", room:"Вдохновение", symbol:"🎀", subject:"Охота за красотой", body:"У меня для тебя задание: найди сегодня три красивые детали вокруг. Это может быть сочетание цветов, витрина, узор на чашке или свет на стене. Сохрани их в памяти — вдохновение часто прячется совсем рядом.\n\nЦелую, Бусинка" },
  { id:"chitti", from:"Читти", room:"Журнал", symbol:"✿", subject:"Вопрос на любопытство", body:"А ты замечала, что запахи часто вызывают воспоминания быстрее, чем фотографии? Обоняние тесно связано с областями мозга, участвующими в эмоциях и памяти.\n\nМаленькая идея: вспомни запах, который мгновенно переносит тебя в приятный момент.\n\nТвой Читти" },
  { id:"romashka", from:"Ромашка", room:"Библиотека", symbol:"❀", subject:"Как в начале хорошей истории", body:"Представь: за окном тихий дождь, на столе остывает чай, а в книге кто-то оставил закладку с короткой фразой: «Кажется, мы уже встречались в чьей-то мечте».\n\nНе знаю, что будет дальше, но мне кажется, это начало чего-то очень нежного.\n\nТвоя Ромашка ♡" }
];
const mailboxStorageKey = "my-little-world-mail-v1";
const mailboxDialog = document.querySelector("#mailbox-dialog");
const mailboxList = document.querySelector("#mailbox-list");
const mailboxLetter = document.querySelector("#mailbox-letter");
const mailboxUnread = document.querySelector("#mailbox-unread");
let mailboxRead = [];
try {
  const savedMailbox = JSON.parse(localStorage.getItem(mailboxStorageKey) || "[]");
  mailboxRead = Array.isArray(savedMailbox) ? savedMailbox : [];
} catch { mailboxRead = []; }

function saveMailboxRead() {
  try { localStorage.setItem(mailboxStorageKey, JSON.stringify(mailboxRead)); }
  catch { /* The mailbox remains usable even if local storage is full. */ }
}
function updateMailboxIndicator() {
  const unreadCount = mailboxLetters.filter(letter => !mailboxRead.includes(letter.id)).length;
  mailboxUnread.hidden = unreadCount === 0;
  mailboxUnread.textContent = unreadCount > 9 ? "9+" : String(unreadCount);
  document.querySelector("#island-mailbox").setAttribute("aria-label", unreadCount ? `Открыть почтовый ящик, новых писем: ${unreadCount}` : "Открыть почтовый ящик");
}
function renderMailbox(selectedId = null) {
  mailboxList.replaceChildren();
  mailboxLetters.forEach(letter => {
    const isRead = mailboxRead.includes(letter.id);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mailbox-letter-link" + (letter.id === selectedId ? " active" : "");
    const symbol = document.createElement("span");
    symbol.className = "mailbox-list-symbol";
    symbol.textContent = letter.symbol;
    const copy = document.createElement("span");
    copy.className = "mailbox-list-copy";
    const sender = document.createElement("strong");
    sender.textContent = letter.from;
    const subject = document.createElement("small");
    subject.textContent = letter.subject;
    copy.append(sender, subject);
    const status = document.createElement("i");
    status.className = "mailbox-status" + (isRead ? " is-read" : "");
    status.textContent = isRead ? "✓" : "•";
    button.append(symbol, copy, status);
    button.addEventListener("click", () => openMailboxLetter(letter.id));
    mailboxList.append(button);
  });
  updateMailboxIndicator();
}
function openMailboxLetter(id) {
  const letter = mailboxLetters.find(item => item.id === id);
  if (!letter) return;
  if (!mailboxRead.includes(id)) {
    mailboxRead.push(id);
    saveMailboxRead();
  }
  mailboxLetter.replaceChildren();
  const stamp = document.createElement("div");
  stamp.className = "mailbox-letter-stamp";
  stamp.textContent = letter.symbol;
  const from = document.createElement("p");
  from.className = "mailbox-letter-from";
  from.textContent = letter.from + " · " + letter.room;
  const subject = document.createElement("h3");
  subject.textContent = letter.subject;
  const body = document.createElement("p");
  body.className = "mailbox-letter-body";
  body.textContent = letter.body;
  mailboxLetter.append(stamp, from, subject, body);
  renderMailbox(id);
}
document.querySelector("#island-mailbox").addEventListener("click", () => {
  const firstUnread = mailboxLetters.find(letter => !mailboxRead.includes(letter.id));
  renderMailbox(firstUnread?.id || mailboxLetters[0].id);
  mailboxDialog.showModal();
  openMailboxLetter(firstUnread?.id || mailboxLetters[0].id);
});
document.querySelector("#mailbox-close").addEventListener("click", () => mailboxDialog.close());
mailboxDialog.addEventListener("click", event => {
  if (event.target === mailboxDialog) mailboxDialog.close();
});
renderMailbox();


// A quiet bench for private notes and little promises to yourself.
const benchStorageKey = "my-little-world-bench-v1";
const benchDialog = document.querySelector("#bench-dialog");
const benchForm = document.querySelector("#bench-form");
const benchInput = document.querySelector("#bench-note-input");
const benchList = document.querySelector("#bench-note-list");
const benchEmpty = document.querySelector("#bench-empty");
const benchCount = document.querySelector("#bench-note-total");
const benchCharCount = document.querySelector("#bench-char-count");
let benchNotes = [];
try {
  const savedBenchNotes = JSON.parse(localStorage.getItem(benchStorageKey) || "[]");
  benchNotes = Array.isArray(savedBenchNotes) ? savedBenchNotes.filter(note => note && typeof note.text === "string" && typeof note.id === "string") : [];
} catch { benchNotes = []; }

function saveBenchNotes() {
  try {
    localStorage.setItem(benchStorageKey, JSON.stringify(benchNotes));
    return true;
  } catch {
    window.alert("Не получилось сохранить записку. Возможно, в браузере закончилось место.");
    return false;
  }
}
function formatBenchDate(value) {
  return new Intl.DateTimeFormat("ru-RU", { day:"numeric", month:"long", year:"numeric" }).format(new Date(value));
}
function renderBenchNotes() {
  benchList.replaceChildren();
  benchNotes.slice().sort((a,b) => b.createdAt - a.createdAt).forEach(note => {
    const card = document.createElement("article");
    card.className = "bench-note-card";
    const text = document.createElement("p");
    text.textContent = note.text;
    const footer = document.createElement("div");
    footer.className = "bench-note-footer";
    const date = document.createElement("time");
    date.dateTime = new Date(note.createdAt).toISOString();
    date.textContent = formatBenchDate(note.createdAt);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Убрать";
    remove.setAttribute("aria-label", "Удалить записку");
    remove.addEventListener("click", () => {
      if (!window.confirm("Убрать эту записку со скамейки?")) return;
      benchNotes = benchNotes.filter(item => item.id !== note.id);
      if (saveBenchNotes()) renderBenchNotes();
    });
    footer.append(date, remove);
    card.append(text, footer);
    benchList.append(card);
  });
  benchEmpty.hidden = benchNotes.length > 0;
  benchCount.textContent = String(benchNotes.length);
}
benchInput.addEventListener("input", () => {
  benchCharCount.textContent = benchInput.value.length + " / 280";
});
benchForm.addEventListener("submit", event => {
  event.preventDefault();
  const text = benchInput.value.trim();
  if (!text) return;
  const now = Date.now();
  benchNotes.push({ id: crypto.randomUUID ? crypto.randomUUID() : String(now), text, createdAt: now });
  if (!saveBenchNotes()) {
    benchNotes.pop();
    return;
  }
  benchInput.value = "";
  benchCharCount.textContent = "0 / 280";
  renderBenchNotes();
});
document.querySelector("#island-bench").addEventListener("click", () => {
  renderBenchNotes();
  benchDialog.showModal();
});
document.querySelector("#bench-close").addEventListener("click", () => benchDialog.close());
benchDialog.addEventListener("click", event => {
  if (event.target === benchDialog) benchDialog.close();
});
renderBenchNotes();


// Island calendar: fictional birthdays and seasonal celebrations for the six companions.
const islandCalendarDialog = document.querySelector("#island-calendar-dialog");
const islandCalendarEvents = [
  { month:0, day:12, type:"birthday", title:"День рождения Пуговки", detail:"Пуговка любит бумажные гирлянды, клубничный чай и новые чистые блокноты. Оставь ей маленькое сердечко ♡", giftFrom:"Пуговка", giftTitle:"Набор маленьких сердечек", giftMessage:"Я собрала для тебя немного нежности на каждый день. Пусть даже самая обычная страничка иногда напоминает, что ты заслуживаешь заботы. Обнимаю! ♡", giftReward:"♡ ୨୧ ♡  Маленький набор сердечных наклеек" },
  { month:1, day:8, type:"festival", title:"Фестиваль бумажных фонариков", detail:"Вечером жители зажигают мягкие огоньки и развешивают записки с добрыми пожеланиями." },
  { month:2, day:21, type:"birthday", title:"День рождения Бусинки", detail:"Сегодня остров украшают бантиками и цветами. Бусинка приглашает всех устроить маленький праздник красоты 🎀", giftFrom:"Бусинка", giftTitle:"Бантик на удачу", giftMessage:"Я выбрала для тебя самый нежный бантик! Пусть он напоминает: красота живёт не только в идеальных вещах, но и в маленьких деталях, которые радуют именно тебя.", giftReward:"୨୧  Коллекционный бантик и цветочек  ✿" },
  { month:3, day:14, type:"birthday", title:"День рождения Читти", detail:"День любопытства! Читти предлагает выбрать новую тему, узнать один необычный факт и поделиться им с друзьями.", giftFrom:"Читти", giftTitle:"Карточка любопытства", giftMessage:"Маленький факт для тебя: у осьминога три сердца, а его кровь имеет голубоватый оттенок. Мир такой удивительный — надеюсь, сегодня ты найдёшь ещё что-нибудь, от чего захочется сказать «ого!»", giftReward:"✧  Коллекционная карточка «Ого, вот это факт!»" },
  { month:4, day:1, type:"festival", title:"Первый пикник весны", detail:"На поляне расстилают клетчатые пледы, собирают цветы и встречают тёплые дни." },
  { month:5, day:18, type:"birthday", title:"День рождения Пикселя", detail:"Пиксель устраивает дружеский турнир головоломок. Главное правило — играть в своё удовольствие.", giftFrom:"Пиксель", giftTitle:"Талисман спокойной игры", giftMessage:"Я знаю секрет: хорошая головоломка не обязана решаться с первой попытки. Сделай вдох, посмотри на неё под другим углом — и не забывай хвалить себя за старание!", giftReward:"▦  Талисман «Одна клеточка за раз»" },
  { month:6, day:7, type:"festival", title:"Ночь светлячков", detail:"После заката на острове появляются светлячки. Можно загадать желание и посмотреть на звёзды." },
  { month:7, day:22, type:"birthday", title:"День рождения Крошки", detail:"Крошка любит списки и маленькие планы. Сегодня каждый пишет одно доброе обещание самому себе.", giftFrom:"Крошка", giftTitle:"Список маленьких радостей", giftMessage:"Вот тебе три нежных напоминания на сегодня: выпить что-нибудь вкусное, сделать один маленький шаг к своей цели и оставить время просто для себя. Остальное подождёт!", giftReward:"☑  Мини-чек-лист заботы о себе" },
  { month:8, day:16, type:"festival", title:"Ярмарка осенних находок", detail:"Жители обмениваются книгами, открытками, засушенными листьями и уютными идеями." },
  { month:9, day:5, type:"birthday", title:"День рождения Ромашки", detail:"Ромашка зовёт всех на чай с историями. Каждый приносит любимую цитату или счастливый финал.", giftFrom:"Ромашка", giftTitle:"Закладка для счастливых историй", giftMessage:"«Пусть в твоей истории всегда найдётся место для нежности, случайных чудес и счастливых глав». Береги свои любимые сюжеты — и не забывай, что твоя собственная история тоже продолжается.", giftReward:"♡  Закладка «Ещё одна прекрасная глава»" },
  { month:10, day:19, type:"festival", title:"Вечер тёплых писем", detail:"Самое время написать кому-нибудь несколько добрых строк — даже если отправлять письмо не обязательно." },
  { month:11, day:24, type:"festival", title:"Зимний вечер желаний", detail:"На площади зажигаются огоньки, а жители записывают мечты на следующий год." }
];
const islandCalendarMonth = document.querySelector("#island-calendar-month");
const islandCalendarGrid = document.querySelector("#island-calendar-grid");
const islandCalendarSelectedDate = document.querySelector("#island-calendar-selected-date");
const islandCalendarEventList = document.querySelector("#island-calendar-events");
let islandCalendarView = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let islandCalendarSelected = new Date();

function sameCalendarDate(a,b) {
  return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();
}
function eventsForCalendarDate(date) {
  return islandCalendarEvents.filter(item=>item.month===date.getMonth() && item.day===date.getDate());
}
function formatCalendarDate(date, options={day:"numeric",month:"long",year:"numeric"}) {
  return new Intl.DateTimeFormat("ru-RU",options).format(date);
}
function renderIslandCalendarDay() {
  islandCalendarSelectedDate.textContent = formatCalendarDate(islandCalendarSelected,{weekday:"long",day:"numeric",month:"long"});
  islandCalendarEventList.replaceChildren();
  const events=eventsForCalendarDate(islandCalendarSelected);
  if(!events.length) {
    const quiet=document.createElement("p");
    quiet.className="island-calendar-quiet";
    quiet.textContent="В этот день пока нет особого события. Пусть он станет приятным просто так ♡";
    islandCalendarEventList.append(quiet);
    return;
  }
  events.forEach(event=>{
    const card=document.createElement("article");
    card.className="island-calendar-event "+event.type;
    const icon=document.createElement("span");
    icon.className="island-calendar-event-icon";
    icon.textContent=event.type==="birthday"?"🎂":"✧";
    const copy=document.createElement("div");
    const title=document.createElement("h4");
    title.textContent=event.title;
    const detail=document.createElement("p");
    detail.textContent=event.detail;
    copy.append(title,detail);
    card.append(icon,copy);
    islandCalendarEventList.append(card);
  });
}
function renderIslandCalendar() {
  islandCalendarMonth.textContent = formatCalendarDate(islandCalendarView,{month:"long",year:"numeric"});
  islandCalendarGrid.replaceChildren();
  const year=islandCalendarView.getFullYear();
  const month=islandCalendarView.getMonth();
  const firstDay=new Date(year,month,1);
  const offset=(firstDay.getDay()+6)%7;
  const daysInMonth=new Date(year,month+1,0).getDate();
  const previousMonthDays=new Date(year,month,0).getDate();
  const totalCells=Math.ceil((offset+daysInMonth)/7)*7;
  for(let index=0;index<totalCells;index++) {
    const dayNumber=index-offset+1;
    const date=dayNumber<1
      ? new Date(year,month-1,previousMonthDays+dayNumber)
      : dayNumber>daysInMonth
        ? new Date(year,month+1,dayNumber-daysInMonth)
        : new Date(year,month,dayNumber);
    const inMonth=date.getMonth()===month;
    const events=eventsForCalendarDate(date);
    const button=document.createElement("button");
    button.type="button";
    button.className="island-calendar-date"+(!inMonth?" outside":"")+(sameCalendarDate(date,new Date())?" today":"")+(sameCalendarDate(date,islandCalendarSelected)?" selected":"")+(events.length?" has-event":"");
    button.textContent=String(date.getDate());
    button.setAttribute("aria-label",formatCalendarDate(date,{day:"numeric",month:"long"})+(events.length?", есть событие":""));
    if(events.length) {
      const dots=document.createElement("span");
      dots.className="island-calendar-date-dots";
      dots.setAttribute("aria-hidden","true");
      events.forEach(event=>{const dot=document.createElement("i");dot.className=event.type;dots.append(dot);});
      button.append(dots);
    }
    button.addEventListener("click",()=>{
      islandCalendarSelected=new Date(date.getFullYear(),date.getMonth(),date.getDate());
      if(!inMonth) islandCalendarView=new Date(date.getFullYear(),date.getMonth(),1);
      renderIslandCalendar();
    });
    islandCalendarGrid.append(button);
  }
  renderIslandCalendarDay();
}
document.querySelector("#island-calendar-open").addEventListener("click",()=>{
  islandCalendarView=new Date(islandCalendarSelected.getFullYear(),islandCalendarSelected.getMonth(),1);
  renderIslandCalendar();
  islandCalendarDialog.showModal();
});
document.querySelector("#island-calendar-close").addEventListener("click",()=>islandCalendarDialog.close());
document.querySelector("#island-calendar-prev").addEventListener("click",()=>{
  islandCalendarView=new Date(islandCalendarView.getFullYear(),islandCalendarView.getMonth()-1,1);
  renderIslandCalendar();
});
document.querySelector("#island-calendar-next").addEventListener("click",()=>{
  islandCalendarView=new Date(islandCalendarView.getFullYear(),islandCalendarView.getMonth()+1,1);
  renderIslandCalendar();
});
islandCalendarDialog.addEventListener("click",event=>{if(event.target===islandCalendarDialog)islandCalendarDialog.close();});

// A tiny celebration appears on the map when an island event falls on today's date.
const islandCelebration = document.querySelector("#island-celebration");
const islandCelebrationTitle = document.querySelector("#island-celebration-title");
const islandCelebrationSubtitle = document.querySelector("#island-celebration-subtitle");
const islandPartyDecor = document.querySelector("#island-party-decor");

function updateIslandCelebration() {
  const today = new Date();
  const todaysEvents = eventsForCalendarDate(today);
  islandCelebration.hidden = todaysEvents.length === 0;
  islandPartyDecor.hidden = todaysEvents.length === 0;
  islandMap.dataset.celebration = todaysEvents.length ? todaysEvents[0].type : "none";
  if (!todaysEvents.length) return;
  const event = todaysEvents[0];
  islandCelebrationTitle.textContent = event.title;
  islandCelebrationSubtitle.textContent = event.type === "birthday"
    ? "Сегодня на острове праздник! Заходи поздравить ♡"
    : "Сегодня особенный день. Загляни в календарь ✧";
}
updateIslandCelebration();



// Birthday keepsakes can be collected once per birthday date and year.
const islandGiftDialog = document.querySelector("#island-gift-dialog");
const islandGiftOpen = document.querySelector("#island-gift-open");
const islandGiftClose = document.querySelector("#island-gift-close");
const islandGiftFrom = document.querySelector("#island-gift-from");
const islandGiftTitle = document.querySelector("#island-gift-title");
const islandGiftMessage = document.querySelector("#island-gift-message");
const islandGiftReward = document.querySelector("#island-gift-reward");
const islandGiftClaim = document.querySelector("#island-gift-claim");
const islandGiftStorageKey = "my-little-world-gifts-v1";
let activeIslandGift = null;
let activeIslandGiftKey = "";

function readIslandGifts() {
  try {
    const saved = JSON.parse(localStorage.getItem(islandGiftStorageKey) || "[]");
    return Array.isArray(saved) ? saved.filter(item => typeof item === "string") : [];
  } catch {
    return [];
  }
}
function refreshIslandGiftButton() {
  const today = new Date();
  const birthday = eventsForCalendarDate(today).find(event => event.type === "birthday" && event.giftFrom);
  islandGiftOpen.hidden = !birthday;
  if (!birthday) return;
  const giftKey = today.getFullYear() + "-" + String(today.getMonth()+1).padStart(2,"0") + "-" + String(today.getDate()).padStart(2,"0");
  islandGiftOpen.textContent = readIslandGifts().includes(giftKey) ? "Посмотреть подарок ♡" : "Открыть подарок ♡";
}
function openIslandGift() {
  const today = new Date();
  activeIslandGift = eventsForCalendarDate(today).find(event => event.type === "birthday" && event.giftFrom);
  if (!activeIslandGift) return;
  activeIslandGiftKey = today.getFullYear() + "-" + String(today.getMonth()+1).padStart(2,"0") + "-" + String(today.getDate()).padStart(2,"0");
  islandGiftFrom.textContent = "С любовью, " + activeIslandGift.giftFrom;
  islandGiftTitle.textContent = activeIslandGift.giftTitle;
  islandGiftMessage.textContent = activeIslandGift.giftMessage;
  islandGiftReward.textContent = activeIslandGift.giftReward;
  const alreadyClaimed = readIslandGifts().includes(activeIslandGiftKey);
  islandGiftClaim.disabled = alreadyClaimed;
  islandGiftClaim.textContent = alreadyClaimed ? "Подарок уже сохранён ✧" : "Сохранить подарок ♡";
  islandGiftDialog.showModal();
}
islandGiftOpen.addEventListener("click", openIslandGift);
islandGiftClose.addEventListener("click", () => islandGiftDialog.close());
islandGiftDialog.addEventListener("click", event => {
  if (event.target === islandGiftDialog) islandGiftDialog.close();
});
islandGiftClaim.addEventListener("click", () => {
  if (!activeIslandGift || !activeIslandGiftKey) return;
  const gifts = readIslandGifts();
  if (gifts.includes(activeIslandGiftKey)) return;
  gifts.push(activeIslandGiftKey);
  try {
    localStorage.setItem(islandGiftStorageKey, JSON.stringify(gifts));
    islandGiftClaim.disabled = true;
    islandGiftClaim.textContent = "Подарок сохранён ✧";
    islandGiftOpen.textContent = "Посмотреть подарок ♡";
  } catch {
    islandGiftClaim.textContent = "Не удалось сохранить — попробуй ещё раз";
  }
});
refreshIslandGiftButton();


// Keepsake album: show only birthday gifts the user has actually saved.
const islandAlbumDialog = document.querySelector("#island-album-dialog");
const islandAlbumOpen = document.querySelector("#island-album-open");
const islandAlbumClose = document.querySelector("#island-album-close");
const islandAlbumGrid = document.querySelector("#island-album-grid");
const islandAlbumCount = document.querySelector("#island-album-count");
const islandAlbumEmpty = document.querySelector("#island-album-empty");

function renderIslandAlbum() {
  islandAlbumGrid.replaceChildren();
  const collected = readIslandGifts()
    .map(key => {
      const match = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(key);
      if (!match) return null;
      const year = Number(match[1]);
      const month = Number(match[2]) - 1;
      const day = Number(match[3]);
      const event = islandCalendarEvents.find(item => item.type === "birthday" && item.month === month && item.day === day && item.giftFrom);
      return event ? { ...event, year, key } : null;
    })
    .filter(Boolean)
    .sort((a,b) => b.year-a.year || a.month-b.month || a.day-b.day);

  islandAlbumCount.textContent = collected.length
    ? "Сокровищ в альбоме: " + collected.length
    : "Пока ни одного сокровища";
  islandAlbumEmpty.hidden = collected.length > 0;

  collected.forEach(item => {
    const card = document.createElement("article");
    card.className = "island-album-card";
    const ribbon = document.createElement("div");
    ribbon.className = "island-album-card-ribbon";
    ribbon.textContent = "🎀";
    const from = document.createElement("p");
    from.className = "island-album-card-from";
    from.textContent = "Подарок от " + item.giftFrom + " · " + item.year;
    const title = document.createElement("h3");
    title.textContent = item.giftTitle;
    const reward = document.createElement("p");
    reward.className = "island-album-card-reward";
    reward.textContent = item.giftReward;
    const message = document.createElement("p");
    message.className = "island-album-card-message";
    message.textContent = item.giftMessage;
    card.append(ribbon,from,title,reward,message);
    islandAlbumGrid.append(card);
  });
}
islandAlbumOpen.addEventListener("click", () => {
  renderIslandAlbum();
  islandAlbumDialog.showModal();
});
islandAlbumClose.addEventListener("click", () => islandAlbumDialog.close());
islandAlbumDialog.addEventListener("click", event => {
  if (event.target === islandAlbumDialog) islandAlbumDialog.close();
});
