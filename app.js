const rooms = {
  diary: { title: "Личный дневник", icon: "📔", description: "Место для мыслей, воспоминаний, красивых страниц и маленьких историй." },
  sudoku: { title: "Судоку", icon: "▦", description: "Небольшая тренировка для ума: спокойные партии, разные уровни и личная статистика." },
  articles: { title: "Журнал открытий", icon: "📚", description: "Короткие интересные материалы, новые темы и коллекция того, что хочется сохранить." },
  planner: { title: "Планер", icon: "🗓", description: "Календарь, планы на день, задачи и привычки — без лишней суеты." },
  inspiration: { title: "Комната вдохновения", icon: "🎀", description: "Твои мудборды, подборки образов, интерьеров, причёсок и красивых идей." },
  library: { title: "Романтическая библиотека", icon: "♡", description: "Истории, закладки, любимые цитаты и уютное место для чтения." }
};

const dialog = document.querySelector("#room-dialog");
const title = document.querySelector("#room-title");
const icon = document.querySelector("#room-icon");
const description = document.querySelector("#room-description");

document.querySelectorAll("[data-room]").forEach((button) => {
  button.addEventListener("click", () => {
    const room = rooms[button.dataset.room];
    if (!room) return;
    title.textContent = room.title;
    icon.textContent = room.icon;
    description.textContent = room.description;
    dialog.showModal();
  });
});

document.querySelector("#dialog-close").addEventListener("click", () => dialog.close());
document.querySelector("#back-button").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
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
