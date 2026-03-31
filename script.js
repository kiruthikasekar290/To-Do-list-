const form = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const deadlineInput = document.getElementById("deadline-input");
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const activeCount = document.getElementById("active-count");
const doneCount = document.getElementById("done-count");
const filters = document.querySelectorAll(".filters button");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

const render = () => {
  const filtered = tasks.filter((task) => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });

  taskList.innerHTML = filtered
    .map((task) => {
      const doneClass = task.done ? "done" : "";
      const deadlineText = task.deadline ? new Date(task.deadline).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) : "No deadline";
      return `
      <li class="task-item ${doneClass}" data-id="${task.id}">
        <input type="checkbox" ${task.done ? "checked" : ""} />
        <label>
          <h3>${task.title}</h3>
          <span class="meta">${deadlineText}</span>
        </label>
        <button aria-label="Remove task">Remove</button>
      </li>
    `;
    })
    .join("");

  taskCount.textContent = `${tasks.length} task${tasks.length === 1 ? "" : "s"}`;
  const activeTasks = tasks.filter((task) => !task.done).length;
  activeCount.textContent = `${activeTasks} active`;
  doneCount.textContent = `${tasks.length - activeTasks} done`;
};

const save = () => {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  render();
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) {
    taskInput.classList.add("invalid");
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: crypto.randomUUID(),
    title,
    deadline: deadlineInput.value || null,
    done: false,
    createdAt: Date.now(),
  });

  taskInput.value = "";
  deadlineInput.value = "";
  taskInput.classList.remove("invalid");
  save();
});

taskList.addEventListener("click", (event) => {
  const taskItem = event.target.closest(".task-item");
  if (!taskItem) return;
  const id = taskItem.dataset.id;
  if (event.target.tagName === "BUTTON") {
    tasks = tasks.filter((task) => task.id !== id);
    save();
    return;
  }

  const task = tasks.find((item) => item.id === id);
  if (!task) return;

  task.done = !task.done;
  save();
});

filters.forEach((btn) => {
  btn.addEventListener("click", () => {
    filters.forEach((button) => button.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

window.addEventListener("DOMContentLoaded", render);
