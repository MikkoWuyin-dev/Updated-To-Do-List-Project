let tasks = loadTasks();

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

export function loadTasks() {
  return JSON.parse(localStorage.getItem('tasks')) || [];
}

export function addTask(userInput) {
  if (userInput.name === '' || userInput.dueDate === '') {
    return { success: false, error: 'Please fill all input fields!' };
  }

  const matchingTask = tasks.find(task => task.name === userInput.name);
  if (matchingTask) {
    return { success: false, error: 'This task already exists!' };
  }

  const newTask = {
    id: crypto.randomUUID(),
    ...userInput,
    isCompleted: false
  }

  tasks = [...tasks, newTask];
  saveTasks();
  return { success: true };
}

export function findMatchingTaskById(editingId) {
  const matchingTask =  tasks.find(task => task.id === editingId);
  return matchingTask ? {...matchingTask} : null;
}

export function updateTasks(editingId, userInput) {
  if (userInput.name === '' || userInput.dueDate === '') {
    return { success: false, error: 'Please fill all input fields!' };
  }

  const updatedTask = {
    id: editingId,
    ...userInput
  }

  tasks = tasks.map(task => task.id === editingId ? {...task, ...updatedTask} : task);
  saveTasks();
  return { success: true };
}

export function removeTaskById(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
}

export function toggleCompletedState(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, isCompleted: !task.isCompleted } : task);
  saveTasks();
}

export function filterTasks(currentFilter) {
  switch (currentFilter) {
    case 'Active': 
      return tasks.filter(task => !task.isCompleted);
    case 'Completed': 
      return tasks.filter(task => task.isCompleted);
    default: 
      return [...tasks];
  }
}
