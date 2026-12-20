
// GET HTML ELEMENTS
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");
const dateInput = document.getElementById("dateInput");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const emptyMessage = document.getElementById("emptyMessage");
const submitBtn = document.getElementById("submitBtn");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");


// LOAD SAVED TASKS
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";
let editingId = null;


// SAVE TASKS
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// DISPLAY TASKS
function displayTasks() {

    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(function(task) {

        const matchesSearch = task.title
            .toLowerCase()
            .includes(searchText);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        return matchesSearch && matchesFilter;

    });


    filteredTasks.forEach(function(task) {

        const taskElement = document.createElement("div");

        taskElement.className = "task-item";

        if (task.completed) {
            taskElement.classList.add("done");
        }


        taskElement.innerHTML = `
            <div class="task-left">

                <input
                    type="checkbox"
                    ${task.completed ? "checked" : ""}
                    onchange="toggleTask(${task.id})"
                >

                <div class="task-info">

                    <h3>${escapeHTML(task.title)}</h3>

                    <p>
                        ${escapeHTML(task.category)}
                        •
                        ${task.date || "No deadline"}
                    </p>

                </div>

            </div>

            <div class="task-actions">

                <span class="priority ${task.priority}">
                    ${task.priority}
                </span>

                <button onclick="editTask(${task.id})">
                    ✏️
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteTask(${task.id})"
                >
                    🗑️
                </button>

            </div>
        `;

        taskList.appendChild(taskElement);

    });


    // EMPTY MESSAGE
    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";


    updateStatistics();

}


// PREVENT HTML INJECTION
function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, function(char) {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return characters[char];
    });
}


// ADD OR UPDATE TASK
taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") {
        return;
    }


    if (editingId !== null) {

        const task = tasks.find(function(task) {
            return task.id === editingId;
        });

        task.title = title;
        task.category = categoryInput.value;
        task.priority = priorityInput.value;
        task.date = dateInput.value;

        editingId = null;

        submitBtn.textContent = "+ Add Task";

    } else {

        const newTask = {
            id: Date.now(),
            title: title,
            category: categoryInput.value,
            priority: priorityInput.value,
            date: dateInput.value,
            completed: false
        };

        tasks.push(newTask);

    }


    saveTasks();

    taskForm.reset();

    displayTasks();

});


// COMPLETE OR UNCOMPLETE TASK
function toggleTask(id) {

    tasks = tasks.map(function(task) {

        if (task.id === id) {
            task.completed = !task.completed;
        }

        return task;

    });

    saveTasks();

    displayTasks();

}


// DELETE TASK
function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) {
        return;
    }

    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    saveTasks();

    displayTasks();

}


// EDIT TASK
function editTask(id) {

    const task = tasks.find(function(task) {
        return task.id === id;
    });

    taskInput.value = task.title;
    categoryInput.value = task.category;
    priorityInput.value = task.priority;
    dateInput.value = task.date;

    editingId = id;

    submitBtn.textContent = "Update Task";

    taskInput.focus();

}


// SEARCH TASKS
searchInput.addEventListener("input", function() {
    displayTasks();
});


// FILTER TASKS
const navButtons = document.querySelectorAll(".nav-btn");

navButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        navButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        displayTasks();

    });

});


// UPDATE STATISTICS
function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;

}


// DARK MODE
const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const darkMode = document.body.classList.contains("dark");

    themeBtn.textContent = darkMode ? "☀️" : "🌙";

    localStorage.setItem("darkMode", darkMode);

});


// RESTORE THEME
if (localStorage.getItem("darkMode") === "true") {

    document.body.classList.add("dark");

    themeBtn.textContent = "☀️";

}


// INITIAL DISPLAY
displayTasks();
