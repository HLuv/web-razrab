const root = document.documentElement;
const themeSelect = document.querySelector('#theme-select');
const densitySelect = document.querySelector('#density-select');
const demoAction = document.querySelector('#demo-action');
const demoFeedback = document.querySelector('#demo-feedback');

const THEME_KEY = 'atlas-theme';
const DENSITY_KEY = 'atlas-density';
const THEMES = ['auto', 'light', 'dark'];
const DENSITIES = ['regular', 'compact'];

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
  }
}

function applyTheme(choice) {
  const theme = THEMES.includes(choice) ? choice : 'auto';
  if (theme === 'auto') {
    root.removeAttribute('data-theme');
  } else {
    root.dataset.theme = theme;
  }
  if (themeSelect) themeSelect.value = theme;
}

function applyDensity(choice) {
  const density = DENSITIES.includes(choice) ? choice : 'regular';
  if (density === 'compact') {
    root.dataset.density = 'compact';
  } else {
    root.removeAttribute('data-density');
  }
  if (densitySelect) densitySelect.value = density;
}

const savedTheme = readStorage(THEME_KEY);
applyTheme(savedTheme);

if (themeSelect) {
  themeSelect.addEventListener('change', () => {
    applyTheme(themeSelect.value);
    writeStorage(THEME_KEY, themeSelect.value);
  });
}

const savedDensity = readStorage(DENSITY_KEY);
applyDensity(savedDensity);

if (densitySelect) {
  densitySelect.addEventListener('change', () => {
    applyDensity(densitySelect.value);
    writeStorage(DENSITY_KEY, densitySelect.value);
  });
}

if (demoAction && demoFeedback) {
  demoAction.addEventListener('click', () => {
    demoFeedback.textContent = 'Демонстрация: действие выполнено, новая заявка создана.';
  });
}
