const STORAGE_KEY = "todo-list:v1";

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
function fa(n) {
  return String(n).replace(/\d/g, d => FA_DIGITS[Number(d)]);
}

let tasks = [
  { id: "t1", text: "مرور اسلاید جلسه ۸", done: false },
  { id: "t2", text: "نوشتن کد چهارگزینه‌ای", done: true },
  { id: "t3", text: "آماده‌سازی برگه عملی", done: false }
];

let currentFilter = "all";

const formEl = document.getElementById("addForm");
const inputEl = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const listEl = document.getElementById("taskList");
const emptyEl = document.getElementById("emptyState");
const filtersEl = document.getElementById("filters");
const totalCountEl = document.getElementById("totalCount");
const activeCountEl = document.getElementById("activeCount");

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {}
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed
      .filter(t => t && typeof t.text === "string")
      .map(t => ({
        id: String(t.id || (Date.now() + Math.random())),
        text: t.text,
        done: Boolean(t.done)
      }));
  } catch (e) {
    return null;
  }
}

function getVisibleTasks() {
  if (currentFilter === "active") return tasks.filter(t => !t.done);
  if (currentFilter === "done") return tasks.filter(t => t.done);
  return tasks;
}

function updateAddButton() {
  addBtn.disabled = inputEl.value.trim().length === 0;
}

function render() {
  const visible = getVisibleTasks();

  listEl.innerHTML = "";

  if (visible.length === 0) {
    emptyEl.hidden = false;
  } else {
    emptyEl.hidden = true;
  }

  visible.forEach(task => {
    const li = document.createElement("li");
    li.className = "task-item" + (task.done ? " done" : "");
    li.dataset.id = task.id;

    const main = document.createElement("div");
    main.className = "task-main";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.done;
    checkbox.dataset.action = "toggle";
    checkbox.setAttribute("aria-label", "علامت‌زدن " + task.text);

    const span = document.createElement("span");
    span.className = "task-text";
    span.textContent = task.text;

    main.appendChild(checkbox);
    main.appendChild(span);

    const del = document.createElement("button");
    del.type = "button";
    del.className = "btn-delete";
    del.textContent = "حذف";
    del.dataset.action = "delete";
    del.setAttribute("aria-label", "حذف " + task.text);

    li.appendChild(main);
    li.appendChild(del);
    listEl.appendChild(li);
  });

  totalCountEl.textContent = fa(tasks.length) + " کار";
  const activeCount = tasks.filter(t => !t.done).length;
  activeCountEl.textContent = fa(activeCount) + " فعال مانده";

  saveTasks();
}

formEl.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = inputEl.value.trim();
  if (!text) return;

  tasks.push({
    id: String(Date.now() + Math.random()),
    text: text,
    done: false
  });

  inputEl.value = "";
  updateAddButton();
  render();
  inputEl.focus();
});

inputEl.addEventListener("input", updateAddButton);

listEl.addEventListener("click", (e) => {
  const target = e.target;
  const action = target.dataset.action;
  if (!action) return;

  const li = target.closest(".task-item");
  if (!li) return;
  const id = li.dataset.id;

  if (action === "delete") {
    tasks = tasks.filter(t => t.id !== id);
    render();
  } else if (action === "toggle") {
    const task = tasks.find(t => t.id === id);
    if (task) {
      task.done = target.checked;
      render();
    }
  }
});

filtersEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;
  currentFilter = btn.dataset.filter;


  filtersEl.querySelectorAll(".filter-btn").forEach(b => {
    b.classList.toggle("is-active", b === btn);
  });

  render();
});

const saved = loadTasks();
if (saved !== null) {
  tasks = saved;
}

updateAddButton();
render();