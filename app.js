(function () {
  const STORAGE_KEY = 'todo-app-tasks';

  const addForm = document.getElementById('addForm');
  const taskInput = document.getElementById('taskInput');
  const addBtn = document.getElementById('addBtn');
  const taskList = document.getElementById('taskList');
  const countEl = document.getElementById('count');
  const clearCompletedBtn = document.getElementById('clearCompleted');
  const filterBtns = document.querySelectorAll('.filter-btn');

  let tasks = loadTasks();
  let currentFilter = 'all';

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function addTask(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    tasks.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      text: trimmed,
      done: false
    });
    saveTasks();
    render();
    taskInput.value = '';
    taskInput.focus();
  }

  function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
      task.done = !task.done;
      saveTasks();
      render();
    }
  }

  function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    render();
  }

  function clearCompleted() {
    tasks = tasks.filter(t => !t.done);
    saveTasks();
    render();
  }

  function setFilter(filter) {
    currentFilter = filter;
    filterBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    render();
  }

  function getFilteredTasks() {
    if (currentFilter === 'active') return tasks.filter(t => !t.done);
    if (currentFilter === 'completed') return tasks.filter(t => t.done);
    return tasks;
  }

  function render() {
    const filtered = getFilteredTasks();
    const activeCount = tasks.filter(t => !t.done).length;
    const hasCompleted = tasks.some(t => t.done);

    taskList.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.textContent = currentFilter === 'all'
        ? 'No tasks yet. Add one above.'
        : currentFilter === 'active'
          ? 'No active tasks.'
          : 'No completed tasks.';
      taskList.appendChild(empty);
    } else {
      filtered.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item' + (task.done ? ' done' : '');
        li.dataset.id = task.id;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.done;
        checkbox.setAttribute('aria-label', 'Mark as ' + (task.done ? 'incomplete' : 'complete'));
        checkbox.addEventListener('change', () => toggleTask(task.id));

        const label = document.createElement('span');
        label.className = 'task-label';
        label.textContent = task.text;

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'task-delete';
        delBtn.textContent = 'Delete';
        delBtn.setAttribute('aria-label', 'Delete task');
        delBtn.addEventListener('click', () => deleteTask(task.id));

        li.appendChild(checkbox);
        li.appendChild(label);
        li.appendChild(delBtn);
        taskList.appendChild(li);
      });
    }

    countEl.textContent = activeCount === 1 ? '1 item left' : activeCount + ' items left';
    clearCompletedBtn.disabled = !hasCompleted;
  }

  addForm.addEventListener('submit', function (e) {
    e.preventDefault();
    addTask(taskInput.value);
  });

  taskInput.addEventListener('input', function () {
    addBtn.disabled = !taskInput.value.trim();
  });
  addBtn.disabled = !taskInput.value.trim();

  clearCompletedBtn.addEventListener('click', clearCompleted);

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter));
  });

  render();
})();
