const API_BASE = '/api/todos';

const addForm = document.getElementById('addForm');
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const emptyMessage = document.getElementById('emptyMessage');
const todoCount = document.getElementById('todoCount');
const bulkActions = document.getElementById('bulkActions');
const selectedCount = document.getElementById('selectedCount');
const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
const deleteModal = document.getElementById('deleteModal');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const errorMessage = document.getElementById('errorMessage');

let todos = [];
let selectedIds = new Set();
let pendingDeleteIds = [];

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || '요청에 실패했습니다.');
  }

  return data;
}

function normalizeTodo(todo) {
  return { ...todo, id: todo._id };
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove('hidden');
}

function hideError() {
  errorMessage.classList.add('hidden');
}

async function loadTodos() {
  try {
    hideError();
    const data = await apiRequest(API_BASE);
    todos = data.map(normalizeTodo);

    const existingIds = new Set(todos.map((t) => t.id));
    selectedIds = new Set([...selectedIds].filter((id) => existingIds.has(id)));

    renderTodos();
  } catch (error) {
    showError(error.message);
  }
}

function updateStats() {
  todoCount.textContent = `${todos.length}개의 할일`;
  emptyMessage.classList.toggle('hidden', todos.length > 0);
}

function updateBulkActions() {
  const count = selectedIds.size;
  bulkActions.classList.toggle('hidden', count === 0);
  selectedCount.textContent = `${count}개 선택됨`;
}

function renderTodos() {
  todoList.innerHTML = '';

  todos.forEach((todo) => {
    const li = document.createElement('li');
    li.className = 'todo-item';
    li.dataset.id = todo.id;
    const isSelected = selectedIds.has(todo.id);

    li.innerHTML = `
      <input type="checkbox" class="todo-checkbox" ${isSelected ? 'checked' : ''} aria-label="할일 선택">
      <span class="todo-text">${escapeHtml(todo.text)}</span>
      <div class="todo-actions">
        <button type="button" class="btn btn-edit">수정</button>
        <button type="button" class="btn btn-delete">삭제</button>
      </div>
      <form class="edit-form">
        <input type="text" class="edit-input" value="${escapeHtml(todo.text)}" maxlength="200">
        <button type="submit" class="btn btn-save">저장</button>
        <button type="button" class="btn btn-cancel">취소</button>
      </form>
    `;

    const checkbox = li.querySelector('.todo-checkbox');
    const editBtn = li.querySelector('.btn-edit');
    const deleteBtn = li.querySelector('.btn-delete');
    const editForm = li.querySelector('.edit-form');
    const editInput = li.querySelector('.edit-input');
    const cancelBtn = li.querySelector('.btn-cancel');

    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        selectedIds.add(todo.id);
      } else {
        selectedIds.delete(todo.id);
      }
      updateBulkActions();
    });
    editBtn.addEventListener('click', () => startEdit(li, editInput));
    deleteBtn.addEventListener('click', () => showDeleteConfirm([todo.id]));
    cancelBtn.addEventListener('click', () => cancelEdit(li, todo.text));
    editForm.addEventListener('submit', (e) => {
      e.preventDefault();
      saveEdit(todo.id, editInput.value.trim(), li);
    });

    todoList.appendChild(li);
  });

  updateStats();
  updateBulkActions();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showDeleteConfirm(ids) {
  pendingDeleteIds = ids;
  deleteModal.classList.remove('hidden');
}

function hideDeleteConfirm() {
  pendingDeleteIds = [];
  deleteModal.classList.add('hidden');
}

async function confirmDelete() {
  const ids = [...pendingDeleteIds];
  hideDeleteConfirm();

  try {
    hideError();
    await Promise.all(
      ids.map((id) => apiRequest(`${API_BASE}/${id}`, { method: 'DELETE' }))
    );

    ids.forEach((id) => selectedIds.delete(id));
    await loadTodos();
  } catch (error) {
    showError(error.message);
  }
}

async function addTodo(text) {
  await apiRequest(API_BASE, {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
}

function startEdit(li, editInput) {
  li.classList.add('editing');
  editInput.focus();
  editInput.select();
}

function cancelEdit(li, originalText) {
  li.classList.remove('editing');
  li.querySelector('.edit-input').value = originalText;
}

async function saveEdit(id, newText, li) {
  if (!newText) return;

  try {
    hideError();
    await apiRequest(`${API_BASE}/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ text: newText }),
    });
    li.classList.remove('editing');
    await loadTodos();
  } catch (error) {
    showError(error.message);
  }
}

addForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  try {
    hideError();
    await addTodo(text);
    todoInput.value = '';
    todoInput.focus();
    await loadTodos();
  } catch (error) {
    showError(error.message);
  }
});

deleteSelectedBtn.addEventListener('click', () => {
  if (selectedIds.size > 0) {
    showDeleteConfirm([...selectedIds]);
  }
});

confirmDeleteBtn.addEventListener('click', confirmDelete);
cancelDeleteBtn.addEventListener('click', hideDeleteConfirm);

deleteModal.addEventListener('click', (e) => {
  if (e.target === deleteModal) {
    hideDeleteConfirm();
  }
});

loadTodos();
