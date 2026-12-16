export const state = {
  projects: [],
  query: '',
  filter: 'all',
  theme: null,
  phase: 'loading',
  message: '',
  warning: '',
  lastDeleted: null,
};

const VALID_STATUSES = new Set(['new', 'in_progress', 'done']);

export function isValidProject(project) {
  if (!project || typeof project !== 'object') return false;
  if (typeof project.id !== 'string' || project.id.trim() === '') return false;
  if (typeof project.title !== 'string' || typeof project.description !== 'string') return false;
  if (!VALID_STATUSES.has(project.status)) return false;
  if (!Number.isInteger(project.progress) || project.progress < 0 || project.progress > 100) return false;
  if (project.status === 'new' && project.progress !== 0) return false;
  if (project.status === 'done' && project.progress !== 100) return false;
  if (project.status === 'in_progress' && (project.progress < 1 || project.progress > 99)) return false;
  return true;
}

export function normalizeProjects(raw) {
  if (!Array.isArray(raw)) return null;
  const projects = [];
  for (const item of raw) {
    if (!isValidProject(item)) return null;
    projects.push({
      id: item.id,
      title: item.title,
      description: item.description,
      status: item.status,
      progress: item.progress,
    });
  }
  return projects;
}

export function getVisibleProjects() {
  const query = state.query.trim().toLowerCase();
  return state.projects.filter((project) => {
    if (state.filter !== 'all' && project.status !== state.filter) return false;
    if (!query) return true;
    const haystack = `${project.title} ${project.description}`.toLowerCase();
    return haystack.includes(query);
  });
}

export function getStats() {
  let working = 0;
  let done = 0;
  for (const project of state.projects) {
    if (project.status === 'in_progress') working += 1;
    if (project.status === 'done') done += 1;
  }
  return {
    total: state.projects.length,
    working,
    done,
  };
}

export function setQuery(query) {
  state.query = typeof query === 'string' ? query : '';
}

export function setFilter(filter) {
  state.filter = VALID_STATUSES.has(filter) || filter === 'all' ? filter : 'all';
}

export function resetFilters() {
  state.query = '';
  state.filter = 'all';
}

export function setTheme(theme) {
  state.theme = theme === 'dark' || theme === 'light' ? theme : null;
}

export function setPhase(phase, message = '') {
  state.phase = phase;
  state.message = message;
}

export function setWarning(warning = '') {
  state.warning = warning;
}

export function setProjects(projects) {
  state.projects = Array.isArray(projects) ? projects : [];
  state.lastDeleted = null;
}

export function addProject(title, description) {
  const cleanTitle = title.trim();
  const cleanDescription = description.trim();
  if (cleanTitle.length < 3 || cleanTitle.length > 80) {
    return {ok: false, error: 'Название должно содержать от 3 до 80 символов.'};
  }
  if (cleanDescription.length < 5 || cleanDescription.length > 240) {
    return {ok: false, error: 'Описание должно содержать от 5 до 240 символов.'};
  }

  const project = {
    id: crypto.randomUUID(),
    title: cleanTitle,
    description: cleanDescription,
    status: 'new',
    progress: 0,
  };
  state.projects = [...state.projects, project];
  resetFilters();
  return {ok: true, project};
}

export function changeStatus(id, status) {
  if (!VALID_STATUSES.has(status)) return false;
  const index = state.projects.findIndex((project) => project.id === id);
  if (index === -1) return false;

  const current = state.projects[index];
  let progress = current.progress;
  if (status === 'new') progress = 0;
  else if (status === 'done') progress = 100;
  else if (status === 'in_progress') {
    progress = progress >= 1 && progress <= 99 ? progress : 50;
  }

  const next = {...current, status, progress};
  state.projects = state.projects.map((project, i) => (i === index ? next : project));
  return true;
}

export function removeProject(id) {
  const index = state.projects.findIndex((project) => project.id === id);
  if (index === -1) return null;
  const removed = state.projects[index];
  state.projects = state.projects.filter((project) => project.id !== id);
  state.lastDeleted = {project: {...removed}, index};
  return removed;
}

export function undoLastDeletion() {
  if (!state.lastDeleted) return false;
  const {project, index} = state.lastDeleted;
  if (state.projects.some((item) => item.id === project.id)) {
    state.lastDeleted = null;
    return false;
  }
  const next = [...state.projects];
  const insertAt = Math.min(Math.max(index, 0), next.length);
  next.splice(insertAt, 0, {...project});
  state.projects = next;
  state.lastDeleted = null;
  return true;
}

export function clearLastDeleted() {
  state.lastDeleted = null;
}
