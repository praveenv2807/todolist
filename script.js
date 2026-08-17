// State Management
let tasks = JSON.parse(localStorage.getItem("cyber_tasks")) || [];
let currentFilter = "all";
let searchQuery = "";

// DOM Elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categorySelect = document.getElementById("categorySelect");
const prioritySelect = document.getElementById("prioritySelect");
const dueDateInput = document.getElementById("dueDateInput");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filterBtns = document.querySelectorAll(".filter-btn");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const taskStats = document.getElementById("taskStats");
const currentDateEl = document.getElementById("currentDate");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const clearAllBtn = document.getElementById("clearAllBtn");

// Initialize Date
currentDateEl.textContent = new Date().toLocaleDateString("en-US", {
  weekday: "long",
  month: "short",
  day: "numeric",
});

// Save & Sync
function saveTasks() {
  localStorage.setItem("cyber_tasks", JSON.stringify(tasks));
  renderTasks();
}

// Trigger Confetti Animation
function triggerConfetti() {
  if (typeof confetti === "function") {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ["#ff007f", "#00f2fe", "#7928ca"],
    });
  }
}

// Render Tasks
function renderTasks() {
  taskList.innerHTML = "";

  const filteredTasks = tasks.filter((task) => {
    const matchesFilter =
      currentFilter === "all"
        ? true
        : currentFilter === "active"
          ? !task.completed
          : task.completed;

    const matchesSearch = task.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item ${task.completed ? "completed" : ""}`;
    li.draggable = true;
    li.dataset.id = task.id;

    li.innerHTML = `
      <div class="task-content">
        <div class="custom-checkbox" onclick="toggleTask('${task.id}')"></div>
        <div class="task-details">
          <span class="task-title">${escapeHTML(task.title)}</span>
          <div class="badges">
            <span class="badge priority-${task.priority}">${task.priority}</span>
            <span class="badge">${task.category}</span>
            ${task.dueDate ? `<span class="badge">📅 ${task.dueDate}</span>` : ""}
          </div>
        </div>
      </div>
      <button class="delete-btn" onclick="deleteTask('${task.id}')">✕</button>
    `;

    // Drag and Drop Events
    li.addEventListener("dragstart", handleDragStart);
    li.addEventListener("dragover", handleDragOver);
    li.addEventListener("drop", handleDrop);
    li.addEventListener("dragend", handleDragEnd);

    taskList.appendChild(li);
  });

  updateProgress();
}

// Helpers
function escapeHTML(str) {
  return str.replace(
    /[&<>'"]/g,
    (tag) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[
        tag
      ] || tag,
  );
}

// CRUD Actions
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = taskInput.value.trim();
  if (!title) return;

  const newTask = {
    id: Date.now().toString(),
    title,
    category: categorySelect.value,
    priority: prioritySelect.value,
    dueDate: dueDateInput.value,
    completed: false,
  };

  tasks.unshift(newTask);
  taskInput.value = "";
  dueDateInput.value = "";
  saveTasks();
});

window.toggleTask = function (id) {
  tasks = tasks.map((t) => {
    if (t.id === id) {
      const updated = { ...t, completed: !t.completed };
      if (updated.completed) triggerConfetti();
      return updated;
    }
    return t;
  });
  saveTasks();
};

window.deleteTask = function (id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
};

// Update Stats & Progress Bar
function updateProgress() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  progressFill.style.width = `${percentage}%`;
  progressText.textContent = `${percentage}%`;
  taskStats.textContent = `${total - completed} active task${total - completed === 1 ? "" : "s"}`;
}

// Filters & Search
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderTasks();
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
});

clearAllBtn.addEventListener("click", () => {
  if (confirm("Delete all tasks?")) {
    tasks = [];
    saveTasks();
  }
});

// Drag and Drop Logic
let draggedId = null;

function handleDragStart(e) {
  draggedId = this.dataset.id;
  this.classList.add("dragging");
}

function handleDragOver(e) {
  e.preventDefault();
}

function handleDrop(e) {
  e.preventDefault();
  const targetId = this.dataset.id;
  if (draggedId === targetId) return;

  const draggedIdx = tasks.findIndex((t) => t.id === draggedId);
  const targetIdx = tasks.findIndex((t) => t.id === targetId);

  const [draggedItem] = tasks.splice(draggedIdx, 1);
  tasks.splice(targetIdx, 0, draggedItem);

  saveTasks();
}

function handleDragEnd() {
  this.classList.remove("dragging");
}

// Initial Render
renderTasks();
