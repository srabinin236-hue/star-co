const trucks = [
  { id: "truck-1", model: "FAW J7", plate: "А 702 МТ 136" },
  { id: "truck-2", model: "FAW J7", plate: "М 730 МХ 136" },
  { id: "truck-3", model: "KAMAZ 5490", plate: "Е 139 ЕХ 136" },
  { id: "truck-4", model: "FOTON AUMAN", plate: "Н 877 МЕ 136" },
  { id: "truck-5", model: "FOTON AUMAN", plate: "К 524 РА 136" },
];

const trailers = [
  { id: "trailer-1", model: "KÖGEL", type: "Штора", plate: "ЕК 5721 36" },
  { id: "trailer-2", model: "КУПАВА", type: "Изотерм", plate: "ВК 5754 36" },
  { id: "trailer-3", model: "SCHMITZ", type: "Штора", plate: "ВЕ 3345 36" },
  { id: "trailer-4", model: "RENDERS", type: "Штора", plate: "ВЕ 2849 36" },
  { id: "trailer-5", model: "SCHMITZ", type: "Штора", plate: "АХ 5450 36" },
];

const defaultDrivers = [
  { id: "driver-1", name: "Юров Андрей Васильевич", phone: "+7 910 240-54-71", active: true },
  { id: "driver-2", name: "Замятин Олег Валентинович", phone: "+7 960 108-77-18", active: true },
  { id: "driver-3", name: "Клюев Александр Викторович", phone: "+7 905 654-77-74", active: true },
  { id: "driver-4", name: "Шкатов Сергей Викторович", phone: "+7 915 555-13-08", active: true },
  { id: "driver-5", name: "Ряженов Владимир Михайлович", phone: "+7 992 056-40-00", active: true },
  { id: "driver-6", name: "Зубенко Сергей Владимирович", phone: "+7 992 056-40-00", active: true },
];

const drivers = defaultDrivers.map((driver) => driver.name);

const storageKey = "starco-work-board-v1";
const archiveKey = "starco-work-archive-v1";
const grid = document.getElementById("workGrid");
const saveNote = document.getElementById("saveNote");
const archiveList = document.getElementById("archiveList");
const archiveCount = document.getElementById("archiveCount");
const driverOptions = document.getElementById("driverOptions");
const truckOptions = document.getElementById("truckOptions");
const trailerOptions = document.getElementById("trailerOptions");
const searchInput = document.getElementById("workSearch");
const workEmpty = document.getElementById("workEmpty");
const logistList = document.getElementById("logistList");
const logistCount = document.getElementById("logistCount");
const logistForm = document.getElementById("logistForm");
const logistId = document.getElementById("logistId");
const logistName = document.getElementById("logistName");
const logistEmail = document.getElementById("logistEmail");
const logistPhone = document.getElementById("logistPhone");
const logistSubmit = document.getElementById("logistSubmit");
const logistError = document.getElementById("logistError");
const driverListEl = document.getElementById("driverList");
const driverCountEl = document.getElementById("driverCount");
const driverForm = document.getElementById("driverForm");
const driverId = document.getElementById("driverId");
const driverNameInput = document.getElementById("driverNameInput");
const driverPhone = document.getElementById("driverPhone");
const driverSubmit = document.getElementById("driverSubmit");
const driverError = document.getElementById("driverError");

truckOptions.innerHTML = trucks.map((truck) => `<option value="${truck.model} — ${truck.plate}"></option>`).join("");
driverOptions.innerHTML = drivers.map((driver) => `<option value="${driver}"></option>`).join("");
trailerOptions.innerHTML = trailers.map((trailer) => `<option value="${trailer.model} — ${trailer.plate}"></option>`).join("");

const trailerLabel = (id) => {
  const trailer = trailers.find((item) => item.id === id);
  return trailer ? `${trailer.model} — ${trailer.plate}` : "";
};

const optionMarkup = (items, emptyText, selected = "") =>
  `<option value="">${emptyText}</option>` + items.map((item) => {
    const value = typeof item === "string" ? item : item.id;
    const label = typeof item === "string" ? item : `${item.model} — ${item.plate}`;
    return `<option value="${value}" ${value === selected ? "selected" : ""}>${label}</option>`;
  }).join("");

const logistMarkup = (selected = "") => {
  const list = loadLogists().filter((logist) => logist.active !== false);
  if (!list.length) {
    return `<option value="">Сначала добавьте логиста в разделе «Логисты»</option>`;
  }
  return `<option value="">Не назначен</option>` + list.map((logist) =>
    `<option value="${logist.id}" ${logist.id === selected ? "selected" : ""}>${logist.name}</option>`
  ).join("");
};

const stageMarkup = (selected = "") => {
  const stages = [
    ["no-load", "НЕТ ЗАГРУЗКИ"],
    ["created", "Создано"],
    ["accepted", "Принял в работу"],
    ["loading", "На погрузке"],
    ["on-route", "В пути"],
    ["unloading", "На выгрузке"],
    ["completed", "Завершено"],
  ];
  return stages.map(([value, label]) =>
    `<option value="${value}" ${value === selected ? "selected" : ""}>${label}</option>`
  ).join("");
};

const stageLabels = {
  created: "Создано",
  "no-load": "НЕТ ЗАГРУЗКИ",
  accepted: "Принял в работу",
  loading: "На погрузке",
  "on-route": "В пути",
  unloading: "На выгрузке",
  completed: "Завершено",
};

function loadState() {
  try { return JSON.parse(localStorage.getItem(storageKey)) || {}; }
  catch { return {}; }
}

const defaultAssignments = {
  "truck-1": { trailer: "trailer-1", driver: "Юров Андрей Васильевич" },
  "truck-2": { trailer: "trailer-2", driver: "Замятин Олег Валентинович" },
  "truck-3": { trailer: "trailer-3", driver: "Клюев Александр Викторович" },
  "truck-4": { trailer: "trailer-4", driver: "Шкатов Сергей Викторович" },
  "truck-5": { trailer: "trailer-5", driver: "Ряженов Владимир Михайлович" },
};

function seedAssignments() {
  const seededKey = "starco-assignments-seeded-v1";
  if (localStorage.getItem(seededKey) === "1") return;
  if (localStorage.getItem(storageKey) === null) {
    const state = {};
    Object.entries(defaultAssignments).forEach(([truckId, assignment]) => {
      state[truckId] = {
        trailer: assignment.trailer,
        driver: assignment.driver,
        logist: "",
        current: "",
        next: "",
        stage: "no-load",
      };
    });
    localStorage.setItem(storageKey, JSON.stringify(state));
  }
  localStorage.setItem(seededKey, "1");
}

function loadArchive() {
  try { return JSON.parse(localStorage.getItem(archiveKey)) || []; }
  catch { return []; }
}

function taskSummary(item, prefix = "") {
  const legacyText = prefix ? "" : (item.current || "");
  if (legacyText) return { text: legacyText };
  const loadAddress = item[`${prefix}loadAddress`] || "Адрес загрузки не указан";
  const loadTime = item[`${prefix}loadTime`] || "Время не указано";
  const shipper = item[`${prefix}shipper`] || "Грузоотправитель не указан";
  const unloadAddress = item[`${prefix}unloadAddress`] || "Адрес выгрузки не указан";
  const unloadTime = item[`${prefix}unloadTime`] || "Время не указано";
  const consignee = item[`${prefix}consignee`] || "Грузополучатель не указан";
  const details = [
    `Загрузка: ${loadAddress}`,
    `время ${loadTime}`,
    `грузоотправитель: ${shipper}`,
    `Выгрузка: ${unloadAddress}`,
    `время ${unloadTime}`,
    `грузополучатель: ${consignee}`,
  ];
  return { text: details.join(" | ") };
}

function renderArchive() {
  const archive = loadArchive();
  archiveCount.textContent = `${archive.length} ЗАПИСЕЙ`;
  if (!archive.length) {
    archiveList.innerHTML = `<div class="archive-empty">Завершенных заданий пока нет</div>`;
    return;
  }
  archiveList.innerHTML = archive.map((entry) => `
    <details class="archive-item">
      <summary>
        <span class="archive-item__truck">${entry.truckModel}</span>
        <span class="archive-item__plate">${entry.truckPlate}</span>
        <span class="archive-item__driver">${entry.driver || "Водитель не указан"}</span>
        <span class="archive-item__date">${entry.completedAt}</span>
      </summary>
      <div class="archive-item__body">
        <div>${entry.task.text || "Задание без описания"}</div>
      </div>
    </details>`).join("");
}

function render() {
  const state = loadState();
  grid.innerHTML = trucks.map((truck, index) => {
    const item = state[truck.id] || {};
    const driverName = item.driver || "Водитель не закреплен";
    const currentTask = item.current || "";
    const nextTask = item.next || "";
    const stage = currentTask.trim() ? (item.stage || "created") : "no-load";
    const hasNext = Boolean(nextTask.trim());
    return `
      <details class="work-card hud-panel" data-truck="${truck.id}" data-search="${`${truck.model} ${truck.plate} ${driverName}`.toLocaleLowerCase("ru-RU")}">
        <div class="hud-corner hud-corner--tl"></div><div class="hud-corner hud-corner--tr"></div>
        <summary class="work-card__summary">
          <span class="work-card__model">${truck.model}</span>
          <span class="work-card__plate">${truck.plate}</span>
          <span class="work-card__driver"><span class="work-card__driver-label">ВОДИТЕЛЬ</span>${driverName}</span>
          <span class="work-card__logist ${item.logist ? "" : "work-card__logist--none"}"><span class="work-card__logist-label">ЛОГИСТ РЕЙСА</span>${logistNameById(item.logist) || "Не назначен"}</span>
          <span class="work-card__stage work-card__stage--${stage}"><span class="pulse-dot"></span>${stageLabels[stage] || "На погрузке"}</span>
          <span class="work-card__next ${hasNext ? "work-card__next--yes" : "work-card__next--no"}"><span class="work-card__next-label">СЛЕДУЮЩИЙ РЕЙС</span>${hasNext ? "Есть" : "Нет"}</span>
          <span class="work-card__toggle">Открыть</span>
        </summary>
        <div class="work-card__details">
          <div class="work-card__fields">
          <label class="field"><span>Автомобиль</span><input type="text" list="truckOptions" value="${truck.model} — ${truck.plate}" placeholder="Выберите машину" autocomplete="off" /></label>
          <label class="field"><span>Полуприцеп</span><input type="text" list="trailerOptions" data-id="${truck.id}" data-field="trailer" value="${trailerLabel(item.trailer)}" placeholder="Выберите или введите номер" autocomplete="off" /></label>
          <label class="field driver-field"><span>Водитель</span><input class="driver-input" type="text" list="driverOptions" data-id="${truck.id}" data-field="driver" value="${item.driver || ""}" placeholder="Выберите или введите часть фамилии" autocomplete="off" /></label>
          </div>

          <div class="trip-block">
            <div class="trip-block__title"><span class="pulse-dot pulse-dot--orange"></span> Текущий рейс</div>
            <div class="trip-block__row">
              <label class="field"><span>Ответственный логист</span><select class="logist-select" data-id="${truck.id}" data-field="logist">${logistMarkup(item.logist)}</select></label>
              <label class="field"><span>Стадия рейса</span><select class="stage-select" data-id="${truck.id}" data-field="stage" ${currentTask.trim() ? "" : "disabled"}>${stageMarkup(stage)}</select></label>
            </div>
            <label class="field task-line"><span>Задание</span><textarea data-id="${truck.id}" data-field="current" rows="2" placeholder="Адрес загрузки, время, грузоотправитель — адрес выгрузки, время, грузополучатель">${currentTask}</textarea></label>
          </div>

          <div class="trip-block trip-block--next">
            <div class="trip-block__title"><span class="pulse-dot"></span> Следующий рейс</div>
            <label class="field"><span>Ответственный логист</span><select class="logist-select" data-id="${truck.id}" data-field="nextLogist">${logistMarkup(item.nextLogist)}</select></label>
            <label class="field task-line"><span>Задание</span><textarea data-id="${truck.id}" data-field="next" rows="2" placeholder="Адрес загрузки, время, грузоотправитель — адрес выгрузки, время, грузополучатель">${nextTask}</textarea></label>
          </div>

          <div class="card-actions">
            <button class="btn btn--primary btn--sm" type="button" data-save="${truck.id}">Сохранить карточку</button>
            <button class="btn btn--glass btn--sm" type="button" data-revert="${truck.id}">Отменить</button>
            <button class="btn btn--glass btn--sm" type="button" data-collapse="${truck.id}">Свернуть карточку</button>
            <span class="card-actions__note" data-note="${truck.id}"></span>
          </div>
        </div>
      </details>`;
  }).join("");
  applySearch();
}

function applySearch() {
  const query = (searchInput?.value || "").trim().toLocaleLowerCase("ru-RU");
  const terms = query.split(/\s+/).filter(Boolean);
  let visible = 0;
  grid.querySelectorAll(".work-card").forEach((card) => {
    const haystack = card.dataset.search || "";
    const match = terms.every((term) => haystack.includes(term));
    card.hidden = !match;
    if (match) visible += 1;
  });
  if (workEmpty) workEmpty.hidden = visible !== 0;
}

function collectState() {
  const state = {};
  document.querySelectorAll("[data-id][data-field]").forEach((element) => {
    const { id, field } = element.dataset;
    state[id] ||= {};
    if (field === "trailer") {
      const value = element.value.trim().toLocaleLowerCase("ru-RU");
      const trailer = trailers.find((item) => `${item.model} — ${item.plate}`.toLocaleLowerCase("ru-RU") === value);
      state[id][field] = trailer ? trailer.id : "";
    } else {
      state[id][field] = element.value;
    }
  });
  return state;
}

function saveTruck(truckId) {
  const card = grid.querySelector(`.work-card[data-truck="${truckId}"]`);
  if (!card) return;

  const state = loadState();
  const item = state[truckId] || {};

  card.querySelectorAll("[data-field]").forEach((element) => {
    const { field } = element.dataset;
    if (field === "trailer") {
      const value = element.value.trim().toLocaleLowerCase("ru-RU");
      const trailer = trailers.find((entry) => `${entry.model} — ${entry.plate}`.toLocaleLowerCase("ru-RU") === value);
      item.trailer = trailer ? trailer.id : "";
    } else {
      item[field] = element.value;
    }
  });

  if (!String(item.current || "").trim()) {
    item.stage = "no-load";
  } else if (!item.stage || item.stage === "no-load") {
    item.stage = "created";
  }

  state[truckId] = item;

  let completed = false;
  if (item.stage === "completed") {
    completeCurrentTask(truckId, state);
    completed = true;
  }

  localStorage.setItem(storageKey, JSON.stringify(state));

  const note = card.querySelector(`[data-note="${truckId}"]`);
  if (note) {
    note.textContent = completed
      ? "Рейс завершён и отправлен в архив. Следующий рейс стал текущим."
      : `Сохранено в ${new Date().toLocaleTimeString("ru-RU")}`;
    setTimeout(() => { if (note) note.textContent = ""; }, 4000);
  }

  if (completed) {
    render();
    renderArchive();
  }
}

function restoreTruck(truckId) {
  const state = loadState();
  const item = state[truckId] || {};
  const card = grid.querySelector(`.work-card[data-truck="${truckId}"]`);
  if (!card) return;

  card.querySelector('[data-field="trailer"]').value = trailerLabel(item.trailer);
  card.querySelector('[data-field="driver"]').value = item.driver || "";
  card.querySelector('[data-field="logist"]').value = item.logist || "";
  card.querySelector('[data-field="nextLogist"]').value = item.nextLogist || "";
  card.querySelector('[data-field="current"]').value = item.current || "";
  card.querySelector('[data-field="next"]').value = item.next || "";

  const stageSelect = card.querySelector('[data-field="stage"]');
  const stage = String(item.current || "").trim() ? (item.stage || "created") : "no-load";
  stageSelect.value = stage;
  stageSelect.disabled = !String(item.current || "").trim();

  const note = card.querySelector(`[data-note="${truckId}"]`);
  if (note) {
    note.textContent = "Изменения отменены";
    setTimeout(() => { if (note) note.textContent = ""; }, 3000);
  }
}

function completeCurrentTask(truckId, state) {
  const item = state[truckId] || {};
  const truck = trucks.find((entry) => entry.id === truckId);
  const archive = loadArchive();
  archive.unshift({
    id: `${truckId}-${Date.now()}`,
    truckModel: truck.model,
    truckPlate: truck.plate,
    driver: item.driver || "",
    trailer: item.trailer || "",
    logist: item.logist || "",
    completedAt: new Date().toLocaleString("ru-RU"),
    task: taskSummary(item),
  });
  localStorage.setItem(archiveKey, JSON.stringify(archive));

  state[truckId] = {
    trailer: item.trailer || "",
    driver: item.driver || "",
    logist: item.next?.trim() ? (item.nextLogist || "") : "",
    current: item.next || "",
    next: "",
    nextLogist: "",
    stage: item.next?.trim() ? "created" : "no-load",
  };
}

searchInput?.addEventListener("input", applySearch);

const clearAllBtn = document.getElementById("clearAll");
let clearPending = false;
let clearTimer = null;

function resetClearConfirm() {
  clearPending = false;
  if (clearTimer) window.clearTimeout(clearTimer);
  clearTimer = null;
  clearAllBtn.classList.remove("btn--danger");
  clearAllBtn.textContent = "Очистить все";
}

clearAllBtn.addEventListener("click", () => {
  if (!clearPending) {
    clearPending = true;
    clearAllBtn.classList.add("btn--danger");
    clearAllBtn.textContent = "Подтвердить очистку";
    saveNote.textContent = "Все рейсы будут очищены (закрепления водителей и прицепов сохранятся). Нажмите кнопку ещё раз.";
    clearTimer = window.setTimeout(() => {
      resetClearConfirm();
      if (saveNote.textContent.startsWith("Все рейсы будут очищены")) saveNote.textContent = "";
    }, 6000);
    return;
  }

  resetClearConfirm();
  const current = loadState();
  const next = {};
  Object.keys(current).forEach((truckId) => {
    const item = current[truckId] || {};
    next[truckId] = {
      trailer: item.trailer || "",
      driver: item.driver || "",
      logist: "",
      current: "",
      next: "",
      nextLogist: "",
      stage: "no-load",
    };
  });
  localStorage.setItem(storageKey, JSON.stringify(next));
  saveNote.textContent = "Рейсы очищены. Водители и полуприцепы остались закреплены.";
  window.setTimeout(() => {
    if (saveNote.textContent.startsWith("Рейсы очищены")) saveNote.textContent = "";
  }, 5000);
  render();
  renderArchive();
});

grid.addEventListener("click", (event) => {
  const saveBtn = event.target.closest("[data-save]");
  if (saveBtn) {
    event.preventDefault();
    event.stopPropagation();
    saveTruck(saveBtn.dataset.save);
    return;
  }
  const revertBtn = event.target.closest("[data-revert]");
  if (revertBtn) {
    event.preventDefault();
    event.stopPropagation();
    restoreTruck(revertBtn.dataset.revert);
    return;
  }
  const collapseBtn = event.target.closest("[data-collapse]");
  if (collapseBtn) {
    event.preventDefault();
    event.stopPropagation();
    const card = collapseBtn.closest(".work-card");
    if (card) {
      card.open = false;
      card.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
});

/* ---------- Водители ---------- */
const driverStorageKey = "starco-drivers-v1";

function seedDrivers() {
  const migrationKey = "starco-drivers-email-removed-v1";
  if (localStorage.getItem(migrationKey) !== "1") {
    const existing = loadDrivers();
    if (Array.isArray(existing) && existing.length) {
      saveDrivers(existing.map(({ email, ...rest }) => rest));
    }
    localStorage.setItem(migrationKey, "1");
  }
  const phoneMigrationKey = "starco-drivers-phones-v2";
  if (localStorage.getItem(phoneMigrationKey) !== "1") {
    const existing = loadDrivers();
    if (Array.isArray(existing) && existing.length) {
      const byId = new Map(defaultDrivers.map((item) => [item.id, item.phone]));
      const byName = new Map(defaultDrivers.map((item) => [item.name.toLowerCase(), item.phone]));
      saveDrivers(existing.map((driver) => {
        const phone = byId.get(driver.id) || byName.get(String(driver.name || "").toLowerCase());
        return phone ? { ...driver, phone } : driver;
      }));
    }
    localStorage.setItem(phoneMigrationKey, "1");
  }
  if (localStorage.getItem(driverStorageKey) === null) {
    saveDrivers(defaultDrivers.map((item) => ({ ...item })));
  }
}

function loadDrivers() {
  try {
    const list = JSON.parse(localStorage.getItem(driverStorageKey));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveDrivers(list) {
  localStorage.setItem(driverStorageKey, JSON.stringify(list));
}

function driverNames() {
  return loadDrivers().filter((d) => d.active !== false).map((d) => d.name);
}

function renderDriverOptions() {
  const names = driverNames();
  drivers.length = 0;
  drivers.push(...names);
  driverOptions.innerHTML = names.map((name) => `<option value="${name}"></option>`).join("");
}

function renderDrivers() {
  if (!driverListEl) return;
  const list = loadDrivers();
  driverCountEl.textContent = `${list.length} ${list.length === 1 ? "ВОДИТЕЛЬ" : "ВОДИТЕЛЕЙ"}`;

  if (!list.length) {
    driverListEl.innerHTML = `<div class="logist-empty">Список водителей пуст. Добавьте первого водителя.</div>`;
    return;
  }

  driverListEl.innerHTML = list.map((driver) => `
    <div class="logist-item ${driver.active === false ? "logist-item--off" : ""}">
      <div class="logist-item__main">
        <span class="logist-item__name">${driver.name}</span>
        <span class="logist-item__meta">
          <a href="tel:${(driver.phone || "").replace(/[^+\d]/g, "")}">${driver.phone || "Телефон не указан"}</a>
          <span class="logist-item__sep">·</span>
          <span>Категория «СЕ»</span>
        </span>
      </div>
      <span class="logist-item__status">${driver.active === false ? "Не активен" : "Действующий"}</span>
      <div class="logist-item__actions">
        <button class="btn btn--glass btn--xs" type="button" data-edit="${driver.id}">Изменить</button>
        <button class="btn btn--glass btn--xs" type="button" data-toggle="${driver.id}">${driver.active === false ? "Вернуть" : "Отключить"}</button>
        <button class="btn btn--glass btn--xs" type="button" data-remove="${driver.id}">Удалить</button>
      </div>
    </div>`).join("");
}

function showDriverForm(driver = null) {
  driverForm.hidden = false;
  driverError.hidden = true;
  driverId.value = driver?.id || "";
  driverNameInput.value = driver?.name || "";
  driverPhone.value = driver?.phone || "";
  driverSubmit.textContent = driver ? "Сохранить" : "Добавить";
  driverNameInput.focus();
}

function hideDriverForm() {
  driverForm.hidden = true;
  driverForm.reset();
  driverId.value = "";
  driverError.hidden = true;
}

document.getElementById("addDriver")?.addEventListener("click", () => {
  if (!driverForm.hidden && !driverId.value) {
    hideDriverForm();
    return;
  }
  showDriverForm();
});

document.getElementById("driverCancel")?.addEventListener("click", hideDriverForm);

driverForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = driverNameInput.value.trim();
  const phone = driverPhone.value.trim();

  if (!name) {
    driverError.textContent = "Укажите ФИО водителя";
    driverError.hidden = false;
    return;
  }

  const list = loadDrivers();
  const editingId = driverId.value;
  const duplicate = list.find((item) => item.name.toLowerCase() === name.toLowerCase() && item.id !== editingId);
  if (duplicate) {
    driverError.textContent = "Водитель с таким ФИО уже есть в списке";
    driverError.hidden = false;
    return;
  }

  if (editingId) {
    const driver = list.find((item) => item.id === editingId);
    if (driver) Object.assign(driver, { name, phone });
  } else {
    list.push({
      id: `driver-${Date.now()}`,
      name,
      phone,
      active: true,
      createdAt: new Date().toISOString(),
    });
  }

  saveDrivers(list);
  hideDriverForm();
  renderDrivers();
  renderDriverOptions();
  render();
  saveNote.textContent = editingId ? "Данные водителя обновлены" : `Водитель ${name} добавлен`;
  setTimeout(() => { saveNote.textContent = ""; }, 4000);
});

driverListEl?.addEventListener("click", (event) => {
  const editId = event.target.dataset.edit;
  const toggleId = event.target.dataset.toggle;
  const removeId = event.target.dataset.remove;

  if (editId) {
    const driver = loadDrivers().find((item) => item.id === editId);
    if (driver) showDriverForm(driver);
    return;
  }

  if (toggleId) {
    const list = loadDrivers();
    const driver = list.find((item) => item.id === toggleId);
    if (driver) {
      driver.active = driver.active === false;
      saveDrivers(list);
      renderDrivers();
      renderDriverOptions();
      render();
    }
    return;
  }

  if (removeId) {
    const list = loadDrivers();
    const driver = list.find((item) => item.id === removeId);
    if (driver && confirm(`Удалить водителя ${driver.name}?`)) {
      saveDrivers(list.filter((item) => item.id !== removeId));
      renderDrivers();
      renderDriverOptions();
      render();
    }
  }
});

/* ---------- Логисты ---------- */
const logistStorageKey = "starco-logists-v1";

const defaultLogists = [
  {
    id: "logist-default-1",
    name: "Рябинин Сергей Юрьевич",
    email: "s.ryabinin@star-co.ltd",
    phone: "+7 951 554-12-38",
    active: true,
  },
  {
    id: "logist-default-101",
    name: "Чистякова Анастасия",
    email: "a.chistyakova@star-co.ltd",
    phone: "+7 919 239-16-59",
    active: true,
  },
  {
    id: "logist-default-102",
    name: "Савельева Ирина",
    email: "i.saveleva@star-co.ltd",
    phone: "+7 922 844-22-97",
    active: true,
  },
  {
    id: "logist-default-103",
    name: "Власенко Светлана",
    email: "info@star-co.ltd",
    phone: "+7 932 550-95-93",
    active: true,
  },
];

function seedLogists() {
  const migrationKey = "starco-logists-team-v2";
  if (localStorage.getItem(migrationKey) === "1") {
    if (localStorage.getItem(logistStorageKey) === null) {
      saveLogists(defaultLogists.map((item) => ({ ...item })));
    }
    return;
  }

  const existing = loadLogists();
  const custom = Array.isArray(existing)
    ? existing.filter((logist) => !String(logist.id || "").startsWith("logist-default-"))
    : [];

  // «Логист Стар-Ко» был временной заглушкой — его рейсы переводим на Власенко Светлану.
  const legacyIds = new Set(["logist-default-2", "logist-default-3"]);
  const state = loadState();
  let stateChanged = false;
  Object.keys(state).forEach((truckId) => {
    const item = state[truckId] || {};
    if (legacyIds.has(item.logist)) {
      item.logist = "logist-default-103";
      stateChanged = true;
    }
    if (legacyIds.has(item.nextLogist)) {
      item.nextLogist = "logist-default-103";
      stateChanged = true;
    }
  });
  if (stateChanged) localStorage.setItem(storageKey, JSON.stringify(state));

  saveLogists([...defaultLogists.map((item) => ({ ...item })), ...custom]);
  localStorage.setItem(migrationKey, "1");
}

function loadLogists() {
  try {
    const list = JSON.parse(localStorage.getItem(logistStorageKey));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveLogists(list) {
  localStorage.setItem(logistStorageKey, JSON.stringify(list));
}

const logistNameById = (id) => {
  const logist = loadLogists().find((item) => item.id === id);
  return logist ? logist.name : "";
};

function renderLogists() {
  if (!logistList) return;
  const list = loadLogists();
  logistCount.textContent = `${list.length} ${list.length === 1 ? "ЛОГИСТ" : "ЛОГИСТОВ"}`;

  if (!list.length) {
    logistList.innerHTML = `<div class="logist-empty">Список логистов пуст. Добавьте первого сотрудника.</div>`;
    return;
  }

  logistList.innerHTML = list.map((logist) => `
    <div class="logist-item ${logist.active === false ? "logist-item--off" : ""}">
      <div class="logist-item__main">
        <span class="logist-item__name">${logist.name}</span>
        <span class="logist-item__meta">
          <a href="mailto:${logist.email}">${logist.email}</a>
          <span class="logist-item__sep">·</span>
          <a href="tel:${logist.phone.replace(/[^+\d]/g, "")}">${logist.phone}</a>
        </span>
      </div>
      <span class="logist-item__status">${logist.active === false ? "Не активен" : "Действующий"}</span>
      <div class="logist-item__actions">
        <button class="btn btn--glass btn--xs" type="button" data-edit="${logist.id}">Изменить</button>
        <button class="btn btn--glass btn--xs" type="button" data-toggle="${logist.id}">${logist.active === false ? "Вернуть" : "Отключить"}</button>
        <button class="btn btn--glass btn--xs" type="button" data-remove="${logist.id}">Удалить</button>
      </div>
    </div>`).join("");
}

function showLogistForm(logist = null) {
  logistForm.hidden = false;
  logistError.hidden = true;
  logistId.value = logist?.id || "";
  logistName.value = logist?.name || "";
  logistEmail.value = logist?.email || "";
  logistPhone.value = logist?.phone || "";
  logistSubmit.textContent = logist ? "Сохранить" : "Добавить";
  logistName.focus();
}

function hideLogistForm() {
  logistForm.hidden = true;
  logistForm.reset();
  logistId.value = "";
  logistError.hidden = true;
}

document.getElementById("addLogist")?.addEventListener("click", () => {
  if (!logistForm.hidden && !logistId.value) {
    hideLogistForm();
    return;
  }
  showLogistForm();
});

document.getElementById("logistCancel")?.addEventListener("click", hideLogistForm);

logistForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = logistName.value.trim();
  const email = logistEmail.value.trim();
  const phone = logistPhone.value.trim();

  if (!name || !email || !phone) {
    logistError.textContent = "Заполните ФИО, e-mail и телефон";
    logistError.hidden = false;
    return;
  }

  const list = loadLogists();
  const editingId = logistId.value;
  const duplicate = list.find((item) => item.email.toLowerCase() === email.toLowerCase() && item.id !== editingId);
  if (duplicate) {
    logistError.textContent = "Логист с таким e-mail уже есть в списке";
    logistError.hidden = false;
    return;
  }

  if (editingId) {
    const logist = list.find((item) => item.id === editingId);
    if (logist) Object.assign(logist, { name, email, phone });
  } else {
    list.push({
      id: `logist-${Date.now()}`,
      name,
      email,
      phone,
      active: true,
      createdAt: new Date().toISOString(),
    });
  }

  saveLogists(list);
  hideLogistForm();
  renderLogists();
  render();
  saveNote.textContent = editingId ? "Данные логиста обновлены" : `Логист ${name} добавлен`;
  setTimeout(() => { saveNote.textContent = ""; }, 4000);
});

logistList?.addEventListener("click", (event) => {
  const editId = event.target.dataset.edit;
  const toggleId = event.target.dataset.toggle;
  const removeId = event.target.dataset.remove;

  if (editId) {
    const logist = loadLogists().find((item) => item.id === editId);
    if (logist) showLogistForm(logist);
    return;
  }

  if (toggleId) {
    const list = loadLogists();
    const logist = list.find((item) => item.id === toggleId);
    if (logist) {
      logist.active = logist.active === false;
      saveLogists(list);
      renderLogists();
      render();
    }
    return;
  }

  if (removeId) {
    const list = loadLogists();
    const logist = list.find((item) => item.id === removeId);
    if (logist && confirm(`Удалить логиста ${logist.name}?`)) {
      saveLogists(list.filter((item) => item.id !== removeId));
      renderLogists();
      render();
    }
  }
});

document.getElementById("todayDate").textContent = new Date().toLocaleDateString("ru-RU", {
  weekday: "long", day: "numeric", month: "long", year: "numeric"
});

seedLogists();
seedDrivers();
seedAssignments();
renderDriverOptions();
render();
renderArchive();
renderLogists();
renderDrivers();

document.addEventListener("change", (event) => {
  if (event.target.matches(".logist-select")) {
    const isNext = event.target.dataset.field === "nextLogist";
    const card = event.target.closest(".work-card");
    const item = loadLogists().find((logist) => logist.id === event.target.value);
    if (isNext) {
      const nextBadge = card?.querySelector(".work-card__next-logist");
      if (nextBadge) {
        nextBadge.classList.toggle("work-card__logist--none", !item);
        nextBadge.innerHTML = `<span class="work-card__logist-label">ЛОГИСТ РЕЙСА</span>${item ? item.name : "Не назначен"}`;
      }
      return;
    }
    const badge = card?.querySelector(".work-card__logist");
    if (badge) {
      badge.classList.toggle("work-card__logist--none", !item);
      badge.innerHTML = `<span class="work-card__logist-label">ЛОГИСТ</span>${item ? item.name : "Не назначен"}`;
    }
    return;
  }
  if (!event.target.matches(".stage-select")) return;
  const card = event.target.closest(".work-card");
  const currentTask = card?.querySelector('[data-field="current"]')?.value.trim();
  if (!currentTask) {
    event.target.value = "no-load";
    return;
  }
  event.target.dataset.stage = event.target.value;
  const stageBadge = card?.querySelector(".work-card__stage");
  if (stageBadge) {
    stageBadge.className = `work-card__stage work-card__stage--${event.target.value}`;
    stageBadge.innerHTML = `<span class="pulse-dot"></span>${stageLabels[event.target.value] || "На погрузке"}`;
  }
});

document.addEventListener("input", (event) => {
  if (!event.target.matches('[data-field="driver"]')) return;
  const value = event.target.value.trim().toLocaleLowerCase("ru-RU");
  const match = drivers.find((driver) => driver.toLocaleLowerCase("ru-RU") === value);
  if (match) event.target.value = match;

  const card = event.target.closest(".work-card");
  if (card) {
    const model = card.querySelector(".work-card__model")?.textContent || "";
    const plate = card.querySelector(".work-card__plate")?.textContent || "";
    const driver = event.target.value.trim() || "Водитель не закреплен";
    card.dataset.search = `${model} ${plate} ${driver}`.toLocaleLowerCase("ru-RU");
  }
});

document.addEventListener("input", (event) => {
  if (!event.target.matches('[data-field="next"]')) return;
  const card = event.target.closest(".work-card");
  const badge = card?.querySelector(".work-card__next");
  if (!badge) return;
  const hasNext = Boolean(event.target.value.trim());
  badge.className = `work-card__next ${hasNext ? "work-card__next--yes" : "work-card__next--no"}`;
  badge.innerHTML = `<span class="work-card__next-label">СЛЕДУЮЩИЙ РЕЙС</span>${hasNext ? "Есть" : "Нет"}`;
});

document.addEventListener("input", (event) => {
  if (!event.target.matches('[data-field="current"]')) return;
  const card = event.target.closest(".work-card");
  const stageSelect = card?.querySelector(".stage-select");
  const hasTask = Boolean(event.target.value.trim());
  if (!stageSelect) return;

  stageSelect.disabled = !hasTask;
  if (!hasTask) {
    stageSelect.value = "no-load";
    const stageBadge = card.querySelector(".work-card__stage");
    stageBadge.className = "work-card__stage work-card__stage--no-load";
    stageBadge.innerHTML = `<span class="pulse-dot"></span>${stageLabels["no-load"]}`;
  } else if (stageSelect.value === "no-load") {
    stageSelect.value = "created";
    const stageBadge = card.querySelector(".work-card__stage");
    stageBadge.className = "work-card__stage work-card__stage--created";
    stageBadge.innerHTML = `<span class="pulse-dot"></span>${stageLabels.created}`;
  }
});
