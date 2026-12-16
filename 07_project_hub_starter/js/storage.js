const KEY = 'project-hub:v1';

import {normalizeProjects} from './state.js';

function isValidTheme(theme) {
  return theme === 'dark' || theme === 'light' || theme === null;
}

export function readStorage() {
  let raw;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return {ok: false, reason: 'unavailable'};
  }

  if (raw === null) {
    return {ok: true, missing: true, projects: null, theme: null};
  }

  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || !('projects' in data)) {
      return {ok: false, reason: 'invalid'};
    }
    if (!Array.isArray(data.projects)) {
      return {ok: false, reason: 'invalid'};
    }
    const projects = normalizeProjects(data.projects);
    if (projects === null) {
      return {ok: false, reason: 'invalid'};
    }
    const theme = 'theme' in data ? data.theme : null;
    if (!isValidTheme(theme)) {
      return {ok: false, reason: 'invalid'};
    }
    return {ok: true, missing: false, projects, theme};
  } catch {
    return {ok: false, reason: 'invalid'};
  }
}

export function writeStorage(projects, theme) {
  try {
    const payload = JSON.stringify({
      projects,
      theme: theme === 'dark' || theme === 'light' ? theme : null,
    });
    localStorage.setItem(KEY, payload);
    return true;
  } catch {
    return false;
  }
}
