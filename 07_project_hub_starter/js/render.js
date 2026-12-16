import {state, getVisibleProjects, getStats} from './state.js';

const STATUS_LABELS = {
  new: 'Новый',
  in_progress: 'В работе',
  done: 'Завершён',
};

const els = {
  total: document.getElementById('total'),
  working: document.getElementById('working'),
  done: document.getElementById('done'),
  message: document.getElementById('message'),
  retry: document.getElementById('retry'),
  reset: document.getElementById('reset'),
  undo: document.getElementById('undo'),
  projects: document.getElementById('projects'),
  query: document.getElementById('query'),
  filter: document.getElementById('filter'),
  theme: document.getElementById('theme'),
  template: document.getElementById('project-template'),
  warning: null,
};

function ensureWarningNode() {
  if (els.warning) return els.warning;
  const node = document.createElement('p');
  node.id = 'storage-warning';
  node.className = 'warning';
  node.setAttribute('role', 'status');
  node.hidden = true;
  els.message.insertAdjacentElement('afterend', node);
  els.warning = node;
  return node;
}

function resolveTheme() {
  if (state.theme === 'dark' || state.theme === 'light') return state.theme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function renderTheme() {
  const theme = resolveTheme();
  document.documentElement.dataset.theme = theme;
  const isDark = theme === 'dark';
  els.theme.setAttribute('aria-pressed', String(isDark));
  els.theme.textContent = isDark ? 'Светлая тема' : 'Тёмная тема';
}

function renderStats() {
  const stats = getStats();
  els.total.textContent = String(stats.total);
  els.working.textContent = String(stats.working);
  els.done.textContent = String(stats.done);
}

function renderToolbar() {
  // Keep typing caret stable, but always mirror filter and non-focused search.
  if (document.activeElement !== els.query || els.query.value === state.query) {
    els.query.value = state.query;
  }
  els.filter.value = state.filter;
}

function createCard(project) {
  const node = els.template.content.firstElementChild.cloneNode(true);
  node.dataset.id = project.id;
  node.querySelector('h2').textContent = project.title;
  node.querySelector('p').textContent = project.description;

  const select = node.querySelector('select[data-action="status"]');
  select.value = project.status;
  select.setAttribute('aria-label', `Статус: ${STATUS_LABELS[project.status]}`);

  const progress = node.querySelector('progress');
  progress.value = project.progress;
  const percent = node.querySelector('.percent');
  percent.textContent = `${project.progress}%`;

  const deleteBtn = node.querySelector('button[data-action="delete"]');
  deleteBtn.classList.add('danger');

  return node;
}

function renderProjects() {
  const visible = getVisibleProjects();
  const fragment = document.createDocumentFragment();
  for (const project of visible) {
    fragment.append(createCard(project));
  }
  els.projects.replaceChildren(fragment);
  return visible.length;
}

function renderMessages(visibleCount) {
  const warning = ensureWarningNode();
  if (state.warning) {
    warning.hidden = false;
    warning.textContent = state.warning;
  } else {
    warning.hidden = true;
    warning.textContent = '';
  }

  els.retry.hidden = true;
  els.reset.hidden = true;
  els.undo.hidden = !state.lastDeleted;

  if (state.phase === 'loading') {
    els.message.hidden = false;
    els.message.textContent = state.message || 'Загрузка проектов…';
    els.projects.replaceChildren();
    els.undo.hidden = true;
    return;
  }

  if (state.phase === 'error') {
    els.message.hidden = false;
    els.message.textContent = state.message || 'Не удалось загрузить данные.';
    els.retry.hidden = false;
    els.projects.replaceChildren();
    els.undo.hidden = true;
    return;
  }

  if (state.projects.length === 0) {
    els.message.hidden = false;
    els.message.textContent = state.lastDeleted
      ? 'Проект удалён. Можно отменить удаление.'
      : 'Пока нет проектов. Создайте первый.';
    return;
  }

  if (visibleCount === 0) {
    els.message.hidden = false;
    els.message.textContent = 'Ничего не найдено. Сбросьте фильтры.';
    els.reset.hidden = false;
    return;
  }

  if (state.lastDeleted) {
    els.message.hidden = false;
    els.message.textContent = `Удалён «${state.lastDeleted.project.title}». Можно отменить.`;
    return;
  }

  els.message.hidden = true;
  els.message.textContent = '';
}

export function render() {
  renderTheme();
  renderStats();
  renderToolbar();
  const visibleCount = state.phase === 'loading' || state.phase === 'error'
    ? 0
    : renderProjects();
  renderMessages(visibleCount);
}
