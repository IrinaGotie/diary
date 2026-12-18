const STORAGE_ANIMALS = "animal_diary_animals_v3";
const STORAGE_ENTRIES = "animal_diary_entries_v3";

const DEFAULT_ANIMALS = [
  { id: "1", speciesRu: "Маисовый полоз", speciesLat: "Pantherophis guttatus", name: "Рубин", isColony: false, feedingDays: 7, moltingDays: 60, temp: "26–28°C" },
  { id: "2", speciesRu: "Свиноносый уж", speciesLat: "Heterodon nasicus", name: "Жора", isColony: false, feedingDays: 7, moltingDays: 60, temp: "26–28°C" },
  { id: "3", speciesRu: "Бычья змея", speciesLat: "Boa constrictor", name: "Уголёк", isColony: false, feedingDays: 14, moltingDays: 60, temp: "28–30°C" },
  { id: "4", speciesRu: "Лугубрисы (траурные гекконы)", speciesLat: "Coleonyx variegatus", name: "Лугубрисы", isColony: false, feedingDays: 1, moltingDays: 30, temp: "28–30°C" },
  { id: "5", speciesRu: "Паук птицеед Брахепельма вагас", speciesLat: "Brachypelma vagans", name: "Ластик", isColony: false, feedingDays: 6, moltingDays: 180, temp: "24–26°C" },
  { id: "6", speciesRu: "Ахатина ретикулятос Альбино", speciesLat: "Achatina reticulata Albino", name: "Архахатина", isColony: false, feedingDays: 1, moltingDays: 0, temp: "24–26°C" },
  { id: "7", speciesRu: "Виноградная улитка", speciesLat: "Helix pomatia", name: "Виноградная", isColony: false, feedingDays: 1, moltingDays: 0, temp: "20–24°C" },
  { id: "8", speciesRu: "Палочник анамский", speciesLat: "Medauroidea extradentata", name: "Анамский палочник", isColony: false, feedingDays: 1, moltingDays: 30, temp: "24–26°C" },
  { id: "9", speciesRu: "Суббутулина октона", speciesLat: "Subulina octona", name: "Суббутулина", isColony: true, feedingDays: 1, moltingDays: 0, temp: "24–26°C" },
  { id: "10", speciesRu: "Мокрицы морфы Blue Powder", speciesLat: "Porcellionides pruinosus «Blue Powder»", name: "Blue Powder", isColony: true, feedingDays: 1, moltingDays: 30, temp: "22–26°C" },
  { id: "11", speciesRu: "Мокрицы «Коровки»", speciesLat: "Armadillidium sp. «Коровки»", name: "Коровки", isColony: true, feedingDays: 1, moltingDays: 30, temp: "22–26°C" },
  { id: "12", speciesRu: "Мокрицы Панда Кинг", speciesLat: "Cubaris sp. «Panda King»", name: "Панда Кинг", isColony: true, feedingDays: 1, moltingDays: 30, temp: "22–26°C" },
  { id: "13", speciesRu: "Мокрицы Armadillidium gestroi", speciesLat: "Armadillidium gestroi", name: "Gestrai", isColony: true, feedingDays: 1, moltingDays: 30, temp: "22–26°C" },
  { id: "14", speciesRu: "Мокрицы Armadillidium granulatum «Lemon»", speciesLat: "Armadillidium granulatum «Lemon»", name: "Lemon", isColony: true, feedingDays: 1, moltingDays: 30, temp: "22–26°C" },
  { id: "15", speciesRu: "Кормовые дрозофилы вида Хидея", speciesLat: "Drosophila hydei", name: "Дрозофилы", isColony: true, feedingDays: 1, moltingDays: 0, temp: "24–26°C" }
];

const PLANNED_FEED = {
  "Жора": ["2026-12-03","2026-12-14","2026-12-21","2026-12-28"],
  "Рубин": ["2026-12-03","2026-12-16","2026-12-23","2026-12-30"],
  "Ластик": ["2026-12-02","2026-12-05","2026-12-14","2026-12-19","2026-12-26","2026-12-31"],
  "Уголёк": ["2026-12-02","2026-12-07","2026-12-23"]
};

const state = { calMonth: new Date(), calMode: "feed" };

const loadAnimals = () => {
  try {
    const raw = localStorage.getItem(STORAGE_ANIMALS);
    if (!raw) { localStorage.setItem(STORAGE_ANIMALS, JSON.stringify(DEFAULT_ANIMALS)); return [...DEFAULT_ANIMALS]; }
    return JSON.parse(raw);
  } catch { return [...DEFAULT_ANIMALS]; }
};
const saveAnimals = (a) => localStorage.setItem(STORAGE_ANIMALS, JSON.stringify(a));
const loadEntries = () => { try { return JSON.parse(localStorage.getItem(STORAGE_ENTRIES)) || []; } catch { return []; } };
const saveEntries = (e) => localStorage.setItem(STORAGE_ENTRIES, JSON.stringify(e));

const getSpeciesList = (animals) => {
  const seen = new Set(), list = [];
  animals.forEach(a => { if (!seen.has(a.speciesRu)) { seen.add(a.speciesRu); list.push(a.speciesRu); } });
  return list;
};

const dateKey = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;

const getAllFeedMarks = () => {
  const animals = loadAnimals(), entries = loadEntries(), marks = {};
  entries.filter(e => e.eventType === "кормление").forEach(e => {
    (marks[e.date] = marks[e.date] || new Set()).add(e.animalId);
  });
  Object.entries(PLANNED_FEED).forEach(([name, dates]) => {
    const a = animals.find(x => x.name === name);
    if (a) dates.forEach(d => (marks[d] = marks[d] || new Set()).add(a.id));
  });
  return marks;
};

const getAllMoltMarks = () => {
  const marks = {};
  loadEntries().filter(e => e.eventType === "линька").forEach(e => {
    (marks[e.date] = marks[e.date] || new Set()).add(e.animalId);
  });
  return marks;
};

const fillSpeciesSelects = () => {
  const species = getSpeciesList(loadAnimals());
  const entrySel = document.getElementById("species-select");
  const filterSel = document.getElementById("species-filter");
  entrySel.innerHTML = '<option value="">— выбери вид —</option>';
  filterSel.innerHTML = '<option value="">Все виды</option>';
  species.forEach(s => {
    entrySel.insertAdjacentHTML("beforeend", `<option value="${s}">${s}</option>`);
    filterSel.insertAdjacentHTML("beforeend", `<option value="${s}">${s}</option>`);
  });
};

const renderCalendar = () => {
  const container = document.getElementById("calendar");
  const { calMonth: monthDate } = state;
  const year = monthDate.getFullYear(), month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const startWeekday = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthNames = ["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"];
  const todayKey = dateKey(new Date());
  let marks;
  if (state.calMode === "feed") marks = getAllFeedMarks();
  else if (state.calMode === "molt") marks = getAllMoltMarks();
  else marks = getAllIncubationMarks();
  const dotCls = state.calMode === "feed" ? "dot" : "dot molt";

  let html = `<div class="cal-header"><button id="cal-prev">‹</button><span>${monthNames[month]} ${year}</span><button id="cal-next">›</button></div>
    <div class="cal-grid">${["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map(d => `<div class="cal-day-name">${d}</div>`).join("")}`;
  for (let i = 0; i < startWeekday; i++) html += `<div class="cal-cell empty"></div>`;
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
    const set = marks[key] || new Set();
    const dots = [...set].slice(0, 4).map(() => `<span class="${dotCls}"></span>`).join("");
    const more = set.size > 4 ? `<span style="font-size:.55rem;color:#666">+${set.size-4}</span>` : "";
    html += `<div class="cal-cell${key === todayKey ? " today" : ""}" data-date="${key}"><span class="num">${d}</span><div class="cal-dots">${dots}${more}</div></div>`;
  }
  container.innerHTML = html + "</div>";

  document.getElementById("cal-prev").onclick = () => { state.calMonth = new Date(year, month - 1, 1); renderCalendar(); };
  document.getElementById("cal-next").onclick = () => { state.calMonth = new Date(year, month + 1, 1); renderCalendar(); };
  container.querySelectorAll(".cal-cell[data-date]").forEach(cell => { cell.onclick = () => openDayModal(cell.dataset.date); });
};

const openDayModal = (dateStr) => {
  const animals = loadAnimals(), entries = loadEntries();
  const feedSet = new Set(entries.filter(e => e.date === dateStr && e.eventType === "кормление").map(e => e.animalId));
  const moltSet = new Set(entries.filter(e => e.date === dateStr && e.eventType === "линька").map(e => e.animalId));
  Object.entries(PLANNED_FEED).forEach(([name, dates]) => {
    if (dates.includes(dateStr)) { const a = animals.find(x => x.name === name); if (a) feedSet.add(a.id); }
  });

  document.getElementById("day-modal-body").innerHTML = `
    <h3>${dateStr}</h3>
    <p class="entry-meta">Тапни имя — поставить/снять отметку.</p>
    <strong>🍽 Кормление</strong><div class="chips" id="day-feed-chips"></div>
    <strong style="display:block;margin-top:14px">🐍 Линька</strong><div class="chips" id="day-molt-chips"></div>`;
  const feedChips = document.getElementById("day-feed-chips"), moltChips = document.getElementById("day-molt-chips");

  animals.forEach(a => {
    const fc = document.createElement("button");
    fc.type = "button"; fc.className = "chip" + (feedSet.has(a.id) ? " active-feed" : ""); fc.textContent = a.name;
    fc.onclick = () => toggleMark(dateStr, a.id, "кормление", feedSet, fc, "active-feed");
    feedChips.appendChild(fc);

    const mc = document.createElement("button");
    mc.type = "button"; mc.className = "chip" + (moltSet.has(a.id) ? " active-molt" : ""); mc.textContent = a.name;
    mc.onclick = () => toggleMark(dateStr, a.id, "линька", moltSet, mc, "active-molt");
    moltChips.appendChild(mc);
  });
  document.getElementById("day-modal").classList.remove("hidden");
};

const toggleMark = (dateStr, animalId, eventType, setRef, btnEl, activeClass) => {
  const entries = loadEntries();
  const idx = entries.findIndex(e => e.date === dateStr && e.animalId === animalId && e.eventType === eventType);
  if (idx >= 0) { entries.splice(idx, 1); setRef.delete(animalId); btnEl.classList.remove(activeClass); }
  else { entries.push({ animalId, eventType, date: dateStr, note: "" }); setRef.add(animalId); btnEl.classList.add(activeClass); }
  saveEntries(entries);
  renderAll();
};

const renderTodaySummary = () => {
  const animals = loadAnimals().filter(a => !a.isColony), entries = loadEntries();
  const el = document.getElementById("today-summary");
  const today = new Date(), todayStr = dateKey(today);

  el.innerHTML = animals.map(a => {
    const fedToday = entries.some(e => e.animalId === a.id && e.eventType === "кормление" && e.date === todayStr);
    const lastFeed = entries.filter(e => e.animalId === a.id && e.eventType === "кормление").sort((x,y) => y.date.localeCompare(x.date))[0];
    let text = "нет данных", badge = "warn";
    if (fedToday) { text = "покормлен сегодня"; badge = "ok"; }
    else if (lastFeed) {
      const days = Math.floor((today - new Date(lastFeed.date)) / 86400000);
      text = `${days} дн. назад`;
      badge = (a.feedingDays && days >= a.feedingDays) ? "warn" : "ok";
    }
    return `<div class="summary-row"><span>${a.name}</span><span class="badge ${badge}">${text}</span></div>`;
  }).join("") || "<p class='entry-meta'>Нет животных</p>";
};

const renderAnalytics = () => {
  const animals = loadAnimals(), entries = loadEntries();
  const el = document.getElementById("analytics-content");
  if (!entries.length) { el.textContent = "Пока нет данных"; return; }

  const animalById = Object.fromEntries(animals.map(a => [a.id, a]));
  const byAnimal = {};
  entries.forEach(e => {
    if (!["кормление", "линька"].includes(e.eventType)) return;
    if (!byAnimal[e.animalId]) byAnimal[e.animalId] = { feed: [], molt: [] };
    (e.eventType === "кормление" ? byAnimal[e.animalId].feed : byAnimal[e.animalId].molt).push(e.date);
  });

  const items = Object.entries(byAnimal).map(([id, data]) => {
    const a = animalById[id]; if (!a) return "";
    const avg = (dates) => {
      if (dates.length < 2) return null;
      const sorted = [...dates].sort();
      let sum = 0;
      for (let i = 1; i < sorted.length; i++) sum += (new Date(sorted[i]) - new Date(sorted[i-1])) / 86400000;
      return Math.round(sum / (sorted.length - 1));
    };
    const avgFeed = avg(data.feed), avgMolt = avg(data.molt);
    const parts = [];
    if (avgFeed) parts.push(`кормление ~${avgFeed} дн.`);
    if (avgMolt) parts.push(`линька ~${avgMolt} дн.`);
    return parts.length ? `<div class="analytics-item"><strong>${a.name}</strong>${parts.join(" · ")}</div>` : "";
  }).filter(Boolean);

  el.innerHTML = items.join("") || "<p class='entry-meta'>Пока мало записей для интервалов</p>";
};

const renderSpeciesCards = () => {
  const animals = loadAnimals(), entries = loadEntries();
  const filter = document.getElementById("species-filter").value;
  const container = document.getElementById("species-cards");
  const species = getSpeciesList(animals).filter(s => !filter || s === filter);
  container.innerHTML = "";

  species.forEach(s => {
    const group = animals.filter(a => a.speciesRu === s);
    const ids = group.map(a => a.id);
    const count = entries.filter(e => ids.includes(e.animalId)).length;
    const names = group.map(a => a.name).join(", ");
    const colony = group.some(a => a.isColony);
    const div = document.createElement("div");
    div.className = "species-card";
    div.innerHTML = `<strong>${s}</strong>${colony ? " 🧪" : ""}<span class="entry-meta">${names}</span><span class="entry-meta">Записей: ${count}</span>`;
    div.onclick = () => openSpeciesModal(s);
    container.appendChild(div);
  });
};

const openSpeciesModal = (speciesRu) => {
  const animals = loadAnimals().filter(a => a.speciesRu === speciesRu), entries = loadEntries();
  const ids = animals.map(a => a.id);
  const list = entries.filter(e => ids.includes(e.animalId)).sort((a,b) => b.date.localeCompare(a.date));
  const first = animals[0];
  let html = `<h3>${speciesRu}</h3><div class="meta">${first.speciesLat}</div>
    <div class="regime">🍽 каждые ${first.feedingDays || "?"} дн.<br>🐍 каждые ${first.moltingDays || "?"} дн.<br>🌡 ${first.temp || "—"}</div>
    <strong>Записи (${list.length})</strong>`;
  html += list.length ? `<ul>${list.map(e => `<li><strong>${e.eventType}</strong> · ${e.date}<br><span class="entry-meta">${e.note || ""}</span> <span class="del-entry" data-idx="${entries.indexOf(e)}">🗑</span></li>`).join("")}</ul>` : "<p class='entry-meta'>Пока нет записей</p>";

  document.getElementById("modal-body").innerHTML = html;
  document.getElementById("modal").classList.remove("hidden");
  document.querySelectorAll("#modal-body .del-entry").forEach(btn => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      if (!btn.dataset.armed) { btn.dataset.armed = "1"; btn.textContent = "точно?"; return; }
      const all = loadEntries();
      all.splice(Number(btn.dataset.idx), 1);
      saveEntries(all);
      openSpeciesModal(speciesRu);
      renderAll();
    };
  });
};

const handleEntrySubmit = (ev) => {
  ev.preventDefault();
  const speciesRu = document.getElementById("species-select").value;
  const eventType = document.getElementById("event-type").value;
  const date = document.getElementById("date").value;
  const note = document.getElementById("note").value.trim();
  if (!speciesRu || !eventType || !date) return;
  const animal = loadAnimals().find(a => a.speciesRu === speciesRu);
  if (!animal) return;
  const entries = loadEntries();
  entries.push({ animalId: animal.id, eventType, date, note });
  saveEntries(entries);
  document.getElementById("entry-form").reset();
  document.getElementById("date").valueAsDate = new Date();
  renderAll();
};

const handleAnimalSubmit = (ev) => {
  ev.preventDefault();
  const speciesRu = document.getElementById("new-species-ru").value.trim();
  const speciesLat = document.getElementById("new-species-lat").value.trim();
  const name = document.getElementById("new-name").value.trim();
  const isColony = document.getElementById("new-colony").value === "true";
  const feedingDays = parseInt(document.getElementById("new-feeding-days").value, 10) || 7;
  const moltingDays = parseInt(document.getElementById("new-molting-days").value, 10) || 60;
  const temp = document.getElementById("new-temp").value.trim();
  if (!speciesRu || !speciesLat || !name) return;
  const animals = loadAnimals();
  animals.push({ id: String(Date.now()), speciesRu, speciesLat, name, isColony, feedingDays, moltingDays, temp });
  saveAnimals(animals);
  document.getElementById("animal-form").reset();
  fillSpeciesSelects();
  renderAll();
};

const renderAll = () => {
  renderCalendar();
  renderTodaySummary();
  renderAnalytics();
  renderSpeciesCards();
};

const exportBackup = () => {
  const data = { animals: loadAnimals(), entries: loadEntries() };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `diary_backup_${dateKey(new Date())}.json`;
  a.click();
};

const importBackup = (ev) => {
  const file = ev.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (data.animals && data.entries) {
        saveAnimals(data.animals);
        saveEntries(data.entries);
        fillSpeciesSelects();
        renderAll();
        alert("Бэкап загружен");
      }
    } catch { alert("Ошибка чтения файла"); }
  };
  reader.readAsText(file);
};

const init = () => {
  loadAnimals();
  fillSpeciesSelects();
  document.getElementById("date").valueAsDate = new Date();
  document.getElementById("entry-form").addEventListener("submit", handleEntrySubmit);
  document.getElementById("animal-form").addEventListener("submit", handleAnimalSubmit);
  document.getElementById("species-filter").addEventListener("change", renderSpeciesCards);
  document.getElementById("modal-close").addEventListener("click", () => document.getElementById("modal").classList.add("hidden"));
  document.getElementById("day-modal-close").addEventListener("click", () => document.getElementById("day-modal").classList.add("hidden"));
  document.getElementById("modal").addEventListener("click", (e) => { if (e.target.id === "modal") e.currentTarget.classList.add("hidden"); });
  document.getElementById("day-modal").addEventListener("click", (e) => { if (e.target.id === "day-modal") e.currentTarget.classList.add("hidden"); });
  document.getElementById("export-btn").addEventListener("click", exportBackup);
  document.getElementById("import-file").addEventListener("change", importBackup);

  // Переключатель кормление / линька
  document.querySelectorAll("#cal-mode button").forEach(btn => {
    btn.addEventListener("click", () => {
      state.calMode = btn.dataset.mode;
      document.querySelectorAll("#cal-mode button").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("cal-title").textContent = state.calMode === "feed" ? "🍽 Кормление" : "🐍 Линька";
      renderCalendar();
    });
  });

  renderAll();
};

document.addEventListener("DOMContentLoaded", init);

// ===== Безопасная переинициализация =====
window.addEventListener("load", () => {
  try {
    loadAnimals();
    if (document.getElementById("species-select")) fillSpeciesSelects();
    const dateInput = document.getElementById("date");
    if (dateInput) dateInput.valueAsDate = new Date();
    const calMode = document.getElementById("cal-mode");
    if (calMode) {
      calMode.querySelectorAll("button").forEach(btn => {
        btn.onclick = () => {
          state.calMode = btn.dataset.mode;
          calMode.querySelectorAll("button").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          const title = document.getElementById("cal-title");
          if (title) title.textContent = state.calMode === "feed" ? "🍽 Кормление" : "🐍 Линька";
          renderCalendar();
        };
      });
    }
    renderAll();
  } catch (err) {
    console.error("INIT ERROR:", err);
    const el = document.getElementById("today-summary");
    if (el) el.textContent = "Ошибка: " + err.message;
  }
});

// ===== Инкубация: добавляем виды, если их ещё нет =====
(() => {
  const animals = loadAnimals();
  const has = (ru) => animals.some(a => a.speciesRu === ru);
  let changed = false;

  if (!has("Яйца ахатин (инкубация)")) {
    animals.push({
      id: "inc_achatina",
      speciesRu: "Яйца ахатин (инкубация)",
      speciesLat: "Achatina reticulata (eggs)",
      name: "Инкубация яиц ахатин",
      isColony: false,
      feedingDays: 0,
      moltingDays: 0,
      temp: "24–26°C"
    });
    changed = true;
  }

  if (!has("Яйца палочника неожиданного (инкубация)")) {
    animals.push({
      id: "inc_stick",
      speciesRu: "Яйца палочника неожиданного (инкубация)",
      speciesLat: "Phasmatodea sp. (eggs)",
      name: "Инкубация яиц палочника",
      isColony: false,
      feedingDays: 0,
      moltingDays: 0,
      temp: "24–26°C"
    });
    changed = true;
  }

  // переименовать Архахатину → Ахатина
  const achatina = animals.find(a => a.name === "Архахатина");
  if (achatina) {
    achatina.name = "Ахатина";
    achatina.speciesRu = "Ахатина ретикулятос Альбино";
    changed = true;
  }

  if (changed) {
    saveAnimals(animals);
    if (typeof fillSpeciesSelects === "function") fillSpeciesSelects();
    if (typeof renderAll === "function") renderAll();
  }
})();

function getAllIncubationMarks() {
  const marks = {};
  loadEntries().filter(e => e.eventType === "инкубация").forEach(e => {
    const start = e.incStart || e.date;
    const end = e.incEnd || new Date().toISOString().slice(0, 10);
    let d = new Date(start);
    const last = new Date(end);
    while (d <= last) {
      const key = dateKey(d);
      (marks[key] = marks[key] || new Set()).add(e.animalId);
      d.setDate(d.getDate() + 1);
    }
  });
  return marks;
}
// ===== Инкубация: отдельная логика =====
(function () {
  const speciesSel = document.getElementById("species-select");
  const eventSel = document.getElementById("event-type");
  const incFields = document.getElementById("incubation-fields");
  if (!speciesSel || !eventSel || !incFields) return;

  // Показывать поля инкубации и скрывать лишние события
  const isIncubationSpecies = (speciesRu) => /инкубация/i.test(speciesRu || "");

  const updateFormForSpecies = () => {
    const sp = speciesSel.value || "";
    const isInc = isIncubationSpecies(sp);
    incFields.style.display = isInc ? "block" : "none";

    // в списке событий оставить только Инкубация
    [...eventSel.options].forEach(opt => {
      if (opt.value === "") return;
      const show = isInc ? opt.value === "инкубация" : opt.value !== "инкубация";
      opt.hidden = !show;
      opt.disabled = !show;
    });
    if (isInc && eventSel.value !== "инкубация") {
      eventSel.value = "инкубация";
    }
    if (!isInc && eventSel.value === "инкубация") {
      eventSel.value = "";
    }
  };

  speciesSel.addEventListener("change", updateFormForSpecies);
  updateFormForSpecies();

  // Перехватываем сохранение записи, чтобы сохранить поля инкубации
  const originalSubmit = document.getElementById("entry-form");
  originalSubmit.addEventListener("submit", (ev) => {
    const sp = speciesSel.value || "";
    if (!isIncubationSpecies(sp)) return; // обычная логика
    ev.preventDefault();
    ev.stopImmediatePropagation();

    const date = document.getElementById("date").value;
    if (!sp || !date) return;
    const animal = loadAnimals().find(a => a.speciesRu === sp);
    if (!animal) return;

    const entry = {
      animalId: animal.id,
      eventType: "инкубация",
      date,
      note: document.getElementById("note").value.trim(),
      incStart: document.getElementById("inc-start").value,
      incEnd: document.getElementById("inc-end").value,
      incTemp: document.getElementById("inc-temp").value.trim(),
      incTotal: document.getElementById("inc-total").value,
      incResult: document.getElementById("inc-result").value,
      incHatched: document.getElementById("inc-hatched").value
    };

    const entries = loadEntries();
    entries.push(entry);
    saveEntries(entries);

    document.getElementById("entry-form").reset();
    document.getElementById("date").valueAsDate = new Date();
    updateFormForSpecies();
    if (typeof renderAll === "function") renderAll();
  }, true); // capture=true, чтобы сработать раньше встроенного обработчика
})();


const REP_KEY = "kip_reports_v1";
const $r = (s, r) => (r || document).querySelector(s);
const $$r = (s, r) => Array.from((r || document).querySelectorAll(s));

const ROW_SPECS = {
  "rep-m-animals": [{ ph: "Животное" }, { ph: "23 или 27/24" }],
  "rep-m-cleanup": [{ ph: "№ террариума" }],
  "rep-m-refuse": [{ ph: "№ телеграмма" }],
  "rep-a-cleanup": [{ ph: "Имя" }],
  "rep-a-done": [{ ph: "Что сделали" }, { ph: "Имя" }],
  "rep-a-people": [{ ph: "Название" }, { ph: "Остаток" }, { ph: "+N" }],
  "rep-a-animals": [{ ph: "Название" }, { ph: "Сколько" }]
};

const REP_DEFAULTS = {
  "rep-m-animals": [["Крокодиловый сцинк", "23"], ["Кошачий геккон", "23"], ["Буланже", "27/24"], ["Базилик", "28/24"]], ["Кошачий геккон", ""], ["Буланже", ""], ["Базилик", ""]],
  "rep-m-cleanup": [[""]],
  "rep-m-refuse": [[""]],
  "rep-a-cleanup": [[""]],
  "rep-a-done": [[""], [""], [""]],
  "rep-a-people": [
    ["Молоко", "5", "26"], ["Печенье", "8", "8"], ["Шок. печенье", "14", "0"],
    ["Сушки", "2,5", "23"], ["Крекер (рыбки)", "3", "20"], ["Вафли", "6", "6"],
    ["Пряники", "4", "20"], ["Кофе", "1", "8"], ["Какао", "~2 пакета", ""],
    ["Сахар", "3", ""], ["Корица", "0,5", "5 пакетиков"], ["Салфетки", "14", ""]
  ],
  "rep-a-animals": [
    ["Морковь", "огрызок"], ["Яблоки", "5 шт."], ["Руккола", "нет"],
    ["Айсберг", "качан"], ["Салат", "качан"], ["Бананы", "нет"],
    ["Кабачок", "нет"], ["Огурцы", "нет"], ["Перепелиные яйца", "8 шт."]
  ]
};

function repAddRow(containerId, values) {
  const c = document.getElementById(containerId);
  if (!c) return null;
  const row = document.createElement("div");
  row.className = "rep-row";
  (ROW_SPECS[containerId] || []).forEach((spec, i) => {
    const inp = document.createElement("input");
    inp.className = "rep-inp";
    inp.placeholder = spec.ph || "";
    if (values && values[i]) inp.value = values[i];
    row.appendChild(inp);
  });
  const x = document.createElement("button");
  x.type = "button";
  x.className = "rep-x";
  x.textContent = "×";
  x.onclick = () => { row.remove(); repSave(); };
  row.appendChild(x);
  c.appendChild(row);
  return row;
}

function repRows(containerId) {
  const c = document.getElementById(containerId);
  return c ? $$r(".rep-row", c).map(r => $$r("input", r).map(i => i.value.trim())) : [];
}

function repSave() {
  const data = { rows: {}, fields: {} };
  Object.keys(ROW_SPECS).forEach(id => { data.rows[id] = repRows(id); });
  $$r("#reports-pane [id^='rep-f-'], #reports-pane [id^='rep-e-']").forEach(el => { data.fields[el.id] = el.value; });
  try { localStorage.setItem(REP_KEY, JSON.stringify(data)); } catch (e) {}
}

function repRestore() {
  let data = null;
  try { data = JSON.parse(localStorage.getItem(REP_KEY) || "null"); } catch (e) {}
  Object.keys(ROW_SPECS).forEach(id => {
    const c = document.getElementById(id);
    if (!c) return;
    c.innerHTML = "";
    const rows = (data && data.rows && data.rows[id] && data.rows[id].length) ? data.rows[id] : REP_DEFAULTS[id];
    rows.forEach(vals => repAddRow(id, vals));
  });
  if (data && data.fields) Object.keys(data.fields).forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = data.fields[id];
  });
}

function genMorning() {
  const sub = $r("#rep-f-sub-state").value || "в норме";
  const subT = $r("#rep-f-sub-t").value.trim();
  let t = "Все на месте и в порядке\n\nТемпература:\n";
  t += "* Подсобка: " + sub + (subT ? ", " + subT : "") + "\n";
  repRows("rep-m-animals").forEach(r => { if (r[0]) t += "* " + r[0] + ": " + (r[1] || "?") + "\n"; });
  const clean = repRows("rep-m-cleanup").map(r => r[0]).filter(Boolean);
  t += "\nНеобходимо убраться у:\n" + (clean.length ? clean.map(n => "* " + n).join("\n") : "-") + "\n";
  t += "\nГенералить:\n" + ($r("#rep-f-general").value.trim() || "-") + "\n";
  t += "\nТаблички у змей актуализированы.\n";
  const refuse = repRows("rep-m-refuse").map(r => r[0]).filter(Boolean);
  if (refuse.length) t += "\nОтказ у:\n" + refuse.map(n => "* " + n).join("\n") + "\n";
  const fixed = $r("#rep-f-fixed").value.trim();
  if (fixed) t += "\nПоправили: " + fixed + "\n";
  return t.trim();
}

function genEvening() {
  const line = (label, id, def) => "✓" + label + ": " + (($r("#rep-f-" + id).value.trim()) || def || "-") + "\n";
  let t = "Вечерний отчет по животным:\nВсе на месте, все в порядке\n\n";
  t += line("кормление", "feed", "по графику");
  const rf = $r("#rep-f-refuse");
  if (rf && rf.value.trim() && rf.value.trim() !== "-") t += "Отказ: " + rf.value.trim() + "\n";
  t += line("лечение", "treat");
  t += line("купание", "bath", "по графику");
  t += line("уборка", "clean");
  t += line("генерал", "general");
  t += line("вышли из линьки", "out");
  t += line("ушли в линьку", "in");
  t += line("продлили графики линьки", "extended");
  t += line("сняли таблички неконтакта после кормления", "tags");
  t += line("растения", "plants", "по графику");
  [["rep-e-an1","rep-e-t1"],["rep-e-an2","rep-e-t2"],["rep-e-an3","rep-e-t3"]].forEach(p => {
    const n = $r("#" + p[0]) ? $r("#" + p[0]).value.trim() : "";
    const v = $r("#" + p[1]) ? $r("#" + p[1]).value.trim() : "";
    if (n && v) t += "• " + n + ": " + v + "\n";
  });
  return t.trim();  [["rep-e-an1","rep-e-t1"],["rep-e-an2","rep-e-t2"],["rep-e-an3","rep-e-t3"]].forEach(p => {
    const n = $r("#" + p[0]) ? $r("#" + p[0]).value.trim() : "";
    const v = $r("#" + p[1]) ? $r("#" + p[1]).value.trim() : "";
    if (n && v) t += "• " + n + ": " + v + "\n";
  });
  const cm = $r("#rep-f-comment") ? $r("#rep-f-comment").value.trim() : "";
  if (cm) t += "\nКомментарий: " + cm + "\n";}}

function genAdmin() {
  let t = "Чек-лист Сокол\n\n";
  const clean = repRows("rep-a-cleanup").map(r => r[0]).filter(Boolean);
  t += "Уборка по графику: " + (clean.join(", ") || "-") + "\n";
  const done = repRows("rep-a-done").filter(r => r[0] || r[1]);
  if (done.length) {
    done.forEach(r => { t += "Что сделали: " + r[0] + (r[1] ? " (" + r[1] + ")" : "") + "\n"; });
  } else {
    t += "Что сделали: -\n";
  }
  t += "\nОстатки по еде (людям):\n";
  repRows("rep-a-people").forEach(r => {
    if (!r[0]) return;
    t += "• " + r[0] + " - " + (r[1] || "—") + (r[2] ? " (+" + r[2].replace(/^\+/, "") + ")шт." : "") + "\n";
  });
  t += "\nОстатки по еде (животным):\n";
  repRows("rep-a-animals").forEach(r => {
    if (!r[0]) return;
    t += "• " + r[0] + " - " + (r[1] || "нет") + "\n";
  });
  return t.trim();
}

function repCopy() {
  const txt = $r("#rep-output").value;
  if (!txt) return;
  const done = () => {
    const b = $r("#rep-copy");
    b.textContent = "Скопировано ✓";
    setTimeout(() => { b.textContent = "Скопировать"; }, 1500);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(done).catch(() => repCopyFallback(txt, done));
  } else repCopyFallback(txt, done);
}

function repCopyFallback(txt, done) {
  const ta = document.createElement("textarea");
  ta.value = txt;
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); done(); } catch (e) {}
  ta.remove();
}

function initReports() {
  if (!document.getElementById("reports-pane")) return;
  $r(".rep-tabs").addEventListener("click", e => {
    const b = e.target.closest(".rep-tab");
    if (!b) return;
    $$r(".rep-tab").forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    $$r(".report-pane").forEach(p => p.classList.remove("show"));
    const pane = document.getElementById("rep-pane-" + b.dataset.report);
    if (pane) pane.classList.add("show");
  });
  $$r(".rep-add").forEach(btn => btn.addEventListener("click", () => repAddRow(btn.dataset.rows)));
  document.getElementById("reports-pane").addEventListener("input", repSave);
  repRestore();
  $$r(".rep-gen").forEach(btn => btn.addEventListener("click", () => {
    const fns = { morning: genMorning, evening: genEvening, admin: genAdmin };
    $r("#rep-output").value = fns[btn.dataset.gen]();
    repSave();
  }));
  $r("#rep-copy").addEventListener("click", repCopy);
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initReports);
else initReports();
