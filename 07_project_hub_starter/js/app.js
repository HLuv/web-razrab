import {
  state,
  addProject,
  changeStatus,
  removeProject,
  undoLastDeletion,
  setProjects,
  setPhase,
  setWarning,
  setQuery,
  setFilter,
  setTheme,
  resetFilters,
  normalizeProjects,
} from './state.js';
import {readStorage, writeStorage} from './storage.js';
import {render} from './render.js';

const DATA_URL = './data/projects.json';
const LOAD_DELAY_MS = 400;

const els = {
  query: document.getElementById('query'),
  filter: document.getElementById('filter'),
  add: document.getElementById('add'),
  retry: document.getElementById('retry'),
  reset: document.getElementById('reset'),
  undo: document.getElementById('undo'),
  projects: document.getElementById('projects'),
  theme: document.getElementById('theme'),
  dialog: document.getElementById('dialog'),
  form: document.getElementById('form'),
  formError: document.getElementById('form-error'),
  cancel: document.getElementById('cancel'),
};

function persist() {
  writeStorage(state.projects, state.theme);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchProjects() {
  const response = await fetch(DATA_URL);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const data = await response.json();
  const projects = normalizeProjects(data);
  if (projects === null) {
    throw new Error('Invalid projects payload');
  }
  return projects;
}

async function loadProjects() {
  setPhase('loading', 'Загрузка проектов…');
  setWarning('');
  render();

  await sleep(LOAD_DELAY_MS);

  const stored = readStorage();
  if (stored.ok && !stored.missing) {
    setProjects(stored.projects);
    setTheme(stored.theme);
    setPhase('success');
    render();
    return;
  }

  if (!stored.ok && stored.reason === 'invalid') {
    setWarning('Сохранённые данные повреждены. Загружены исходные проекты.');
  }

  try {
    const projects = await fetchProjects();
    setProjects(projects);
    if (stored.ok && stored.theme) {
      setTheme(stored.theme);
    }
    setPhase('success');
    persist();
    render();
  } catch {
    setProjects([]);
    setPhase('error', 'Не удалось загрузить данные. Проверьте путь к JSON и повторите.');
    render();
  }
}

function openDialog() {
  els.form.reset();
  els.formError.textContent = '';
  els.dialog.showModal();
}

function closeDialog() {
  if (els.dialog.open) {
    els.dialog.close();
  }
  els.add.focus();
}

function onSubmit(event) {
  event.preventDefault();
  const data = new FormData(els.form);
  const result = addProject(data.get('title') ?? '', data.get('description') ?? '');
  if (!result.ok) {
    els.formError.textContent = result.error;
    return;
  }
  els.formError.textContent = '';
  persist();
  closeDialog();
  setPhase('success');
  render();
}

function onProjectsChange(event) {
  const select = event.target.closest('select[data-action="status"]');
  if (!select || !els.projects.contains(select)) return;
  const card = select.closest('.project');
  if (!card) return;
  changeStatus(card.dataset.id, select.value);
  persist();
  render();
}

function focusAfterDelete(card) {
  const next = card.nextElementSibling?.querySelector('button[data-action="delete"]')
    ?? card.previousElementSibling?.querySelector('button[data-action="delete"]')
    ?? els.add;
  queueMicrotask(() => next.focus());
}

function onProjectsClick(event) {
  const button = event.target.closest('button[data-action="delete"]');
  if (!button || !els.projects.contains(button)) return;
  const card = button.closest('.project');
  if (!card) return;
  const title = card.querySelector('h2')?.textContent ?? 'проект';
  const confirmed = window.confirm(`Удалить проект «${title}»?`);
  if (!confirmed) {
    button.focus();
    return;
  }
  focusAfterDelete(card);
  removeProject(card.dataset.id);
  persist();
  setPhase('success');
  render();
}

function bindEvents() {
  els.query.addEventListener('input', () => {
    setQuery(els.query.value);
    render();
  });

  els.filter.addEventListener('change', () => {
    setFilter(els.filter.value);
    render();
  });

  els.reset.addEventListener('click', () => {
    resetFilters();
    els.query.value = '';
    els.filter.value = 'all';
    render();
  });

  els.retry.addEventListener('click', () => {
    loadProjects();
  });

  els.undo.addEventListener('click', () => {
    if (!undoLastDeletion()) return;
    persist();
    setPhase('success');
    render();
    els.undo.focus();
  });

  els.add.addEventListener('click', openDialog);
  els.cancel.addEventListener('click', closeDialog);
  els.dialog.addEventListener('close', () => {
    els.formError.textContent = '';
    els.add.focus();
  });
  els.form.addEventListener('submit', onSubmit);

  els.projects.addEventListener('change', onProjectsChange);
  els.projects.addEventListener('click', onProjectsClick);

  els.theme.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    persist();
    render();
  });
}

bindEvents();
loadProjects();
