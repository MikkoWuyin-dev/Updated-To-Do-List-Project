import { addTask, findMatchingTaskById, updateTasks, removeTaskById, toggleCompletedState, filterTasks } from "./tasks.js";


///=======DOM NODES=======///
const addBtn = document.querySelector('.js-add-btn');
const taskInput = document.querySelector('.js-input');
const dateInput = document.querySelector('.js-date-input');
const errMsg = document.querySelector('.js-err-msg');
const list = document.querySelector('.js-list');
const menuBtn = document.querySelector('.js-menu-btn');
const overlay = document.querySelector('.js-overlay');
const filterOptions = document.querySelector('.js-filter-options');
const emptyErrMsg = document.querySelector('.js-empty-msg');
const currentFilterEl = document.querySelector('.js-current-filter-span');


///======GLOBAL VARIABLES======///
let editingId = null;
let currentFilter = 'All';


///Load UI on page reload///
document.addEventListener('DOMContentLoaded', () => {
  setCurrentDate(); 
  renderTasks();
});


////===SIDE EFFECT FUNCTIONS===////
function setCurrentDate() {
  dateInput.valueAsDate = new Date();
}

function getInput() {
  return {
    name: taskInput.value.trim(),
    dueDate: dateInput.value
  };
}

function clearInputs() {
  taskInput.value = '';
  dateInput.value = '';
} 

function displayCurrentFilter() {
  currentFilterEl.textContent = `${currentFilter} Tasks:`;
  currentFilterEl.classList.add('show');
}

function showErrMsg(msg) {
  errMsg.textContent = msg;
  errMsg.classList.add('show');
}

function showEmptyMsg() {
  emptyErrMsg.textContent = 'There are no tasks to show at the moment, add a new task or change filters.';
  emptyErrMsg.classList.add('show');
}

function startEditing(editingId) {
  const matchingTask = findMatchingTaskById(editingId);
  const matchingEl = list.querySelector(`[data-id='${editingId}']`);
  if (!matchingTask) return;

  const alreadyHighlighted = [...list.querySelectorAll('p')].find(p => p.classList.contains('highlight')); // spread the NodeList into an array because it's an array-like object, not an array so find() wouldn't ordinarily work on it.
  alreadyHighlighted?.classList.remove('highlight');

  taskInput.value = matchingTask.name;
  dateInput.value = matchingTask.dueDate;
  taskInput.focus();

  matchingEl?.classList.add('highlight');

  addBtn.setAttribute('data-function', 'Update');
  addBtn.textContent = 'Update';
}

function stopEditing() {
  clearInputs();
  setCurrentDate();
  addBtn.dataset.function = 'Add';
  addBtn.textContent = 'Add';
  editingId = null;
}

function createDOMNodes(task) {
  const listItem = document.createElement('p');
  listItem.classList.add('grid');
  listItem.setAttribute('data-id', `${task.id}`);

  const nameSpan = document.createElement('span');
  if (task.isCompleted) nameSpan.classList.add('completed');
  nameSpan.classList.add('task-name');
  nameSpan.textContent = task.name;

  const dateSpan = document.createElement('span');
  dateSpan.classList.add('task-date');
  dateSpan.textContent = task.dueDate;

  const editBtn = document.createElement('button');
  editBtn.classList.add('js-edit-btn');
  editBtn.setAttribute('type', 'button');
  editBtn.textContent = 'Edit';

  const deleteBtn = document.createElement('button');
  deleteBtn.classList.add('js-delete-btn');
  deleteBtn.setAttribute('type', 'button');
  deleteBtn.textContent = 'Delete';

  listItem.append(nameSpan, dateSpan, editBtn, deleteBtn);
  return listItem;
}

function  renderTasks() {
  const tasks = filterTasks(currentFilter);

  if (tasks.length === 0) {
    showEmptyMsg();
    currentFilterEl.classList.remove('show');
  } else {
    emptyErrMsg.classList.remove('show');
    displayCurrentFilter();
  }

  const fragment = document.createDocumentFragment();
  list.innerHTML = '';

  tasks.forEach((task) => {
    fragment.appendChild(createDOMNodes(task));
  });

  list.appendChild(fragment);
}


////// Event Listeners //////

menuBtn.addEventListener('click', () => {
  overlay.classList.toggle('show');
});

addBtn.addEventListener('click', () => {
  const userInput = getInput();

  if (addBtn.dataset.function === 'Update') {
    const result = updateTasks(editingId, userInput);
    if (result.success) {
      stopEditing();
    } else {
      showErrMsg(result.error);
      setTimeout(() => errMsg.classList.remove('show'), 2000);
    };
    renderTasks();
    return;
  }

  const result = addTask(userInput);
  if (!result.success) {
    showErrMsg(result.error);
    setTimeout(() => errMsg.classList.remove('show'), 2000);
  } else {
    clearInputs();
    setCurrentDate();
    renderTasks();
  }
}); 

taskInput.addEventListener('keydown', (e) => {
  const userInput = getInput();

  if (e.key === 'Enter') {
    if (editingId) {
      const result = updateTasks(editingId, userInput);
      if (!result.success) {
        showErrMsg(result.error);
        setTimeout(() => errMsg.classList.remove('show'), 2000);
      } else {
        stopEditing();
        renderTasks();
      }
      return;
    } 

    const result = addTask(userInput);
    if (!result.success) {
      showErrMsg(result.error);
      setTimeout(() => errMsg.classList.remove('show'), 2000);
    } else {
      clearInputs();
      setCurrentDate();
      renderTasks();
    }
  }
});

filterOptions.addEventListener('click', (e) => {
  const filterBtn = e.target.closest('p');
  if (!filterBtn) return;

  currentFilter = filterBtn.dataset.filter;
  renderTasks();
  overlay.classList.remove('show');
  return;
});

list.addEventListener('click', (e) => {
  const li = e.target.closest('p');

  if (!li) return;

  if (e.target.closest('.js-delete-btn')) {
    const {id} = li.dataset;
    removeTaskById(id);
    renderTasks();
  }

  if (e.target.closest('.js-edit-btn')) {
    editingId = li.dataset.id;
    startEditing(editingId);
  }

  if (!e.target.closest('.task-date') && !e.target.closest('.js-edit-btn') && !e.target.closest('.js-delete-btn')) {
    const {id}  = li.dataset;
    toggleCompletedState(id);
    renderTasks();
  }
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.js-overlay').classList.contains('show')) return;
  if (filterOptions.contains(e.target)) return;
  if (menuBtn.contains(e.target)) return;
  overlay.classList.remove('show');
});