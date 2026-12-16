const root = document.documentElement;
const toggle = document.querySelector('#theme-toggle');
toggle.addEventListener('click', () => {
  const isDark = root.dataset.theme !== 'dark';
  root.dataset.theme = isDark ? 'dark' : 'light';
  toggle.setAttribute('aria-pressed', String(isDark));
  toggle.textContent = isDark ? '☀️ Светлая тема' : '🌙 Тёмная тема';
});
const feedback = document.querySelector('#action-feedback');
for (const button of document.querySelectorAll('[data-action]')) {
  button.addEventListener('click', () => { feedback.textContent = `Открыт инцидент ${button.dataset.action}`; });
}
document.querySelector('#vendor-action').addEventListener('click', () => { feedback.textContent = 'Открыт раздел подрядчика'; });
