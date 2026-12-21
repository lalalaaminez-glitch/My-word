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
