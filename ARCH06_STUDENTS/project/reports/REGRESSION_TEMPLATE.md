# 04. Регрессионный отчёт

## Сборка и окружение

- **Node:** v24.13.0
- **npm:** 11.6.2
- **Browser/version:** Chromium (Playwright bundled), headless
- **Commit before:** `<hash before>` — `before: baseline ARCH-07 (4 passed / 14 failed)`
- **Commit after:** `<hash after>` — `after: fix cascade, isolation, a11y (18/18 static, 6/6 e2e)`
- **ОС:** Windows (PowerShell)

## Тестирование

- `npm test`: **18 / 18** пройдено (было 4 / 18 до правок).
- `npm run test:e2e`: **6 / 6** пройдено (требуется `npx.cmd playwright install chromium`).
- **320 / 375 / 768 / 1024 / 1440 / 1920 px:** горизонтального overflow нет; проверено E2E-тестом 4 и вручную в DevTools → Responsive.
- **light / dark / reduced-motion / Tab / Shift+Tab / Space / Enter / Escape:**
  - light/dark — переключение через `#theme-toggle`, все компоненты меняют токены;
  - Tab/Shift+Tab — фокус доходит до кнопок, полей, переключателей, кнопок диалога; видна обводка `focus-visible`;
  - Space — переключает `#switch-notifications`, `#switch-autosave`;
  - Enter — активирует кнопки и submit формы;
  - Escape — закрывает `#settings-dialog`, фокус возвращается на `#open-dialog`;
  - `prefers-reduced-motion: reduce` — транзишены и transform отключены (DevTools → Rendering → Emulate CSS media feature).
- **Нет глобального горизонтального скролла:** подтверждено E2E-тестом 4 на 6 ширинах.
- **Сторонний виджет сохранён и не влияет на библиотеку:** `.legacy-widget` работает, `.legacy-action` кликабелен, селекторы ограничены `.legacy-widget`; `legacy.css` в слое `legacy`.

## Доказательства

| Проверка | Команда/сценарий | Результат | Скриншот/ссылка |
|---|---|---|---|
| Контраст уведомлений | DevTools → Computed: `.ui-alert--warning` в dark | Текст `#eef3ff` на фоне `#574223`, контраст ≥ 4.5:1 | screenshots/alert-warning-dark-375.png |
| Фокус переключателя | Tab до `#switch-autosave`, затем Space | Фокус виден (обводка 3px `--color-focus`), состояние меняется | screenshots/switch-enabled-space-light-375.png |
| Действительно модальное окно | E2E test 1: `dialog.matches(':modal') === true`, Escape возвращает фокус | `true`, фокус на `#open-dialog` | test-results/... или скриншот |
| Контракт кнопки | DevTools → Computed для `.ui-button--primary` в light/dark | light `#3659d9`, dark `#90a6ff`; нет `#2939a8` из legacy | screenshots/button-primary-light-1440.png |
| Длинный текст карточки | 320px, заголовок 200+ символов | Перенос без overflow, `scrollWidth === innerWidth` | screenshots/card-featured-long-light-320.png |

## Известные ограничения

Три честных компромисса и планы улучшения:

1. **`.legacy-widget` частично остаётся в `base.css`.** Стили `.legacy-widget { background: #edf1f7; ... }` продублированы в `base.css` и `legacy.css`. Полностью вынести в `legacy.css` можно, но это затронет визуал виджета; в текущем объёме не критично. План: перенести все `.legacy-*` в `legacy.css` в следующей итерации.
2. **`reduced-motion` покрывает только анимируемые компоненты** (`.ui-button`, `.ui-alert`, `.ui-switch__track`, `.ui-switch__thumb`). Глобальный `* { transition: none }` был бы шире, но мог бы сломать сторонние виджеты; выбрано точечное покрытие. План: расширять список по мере появления новых анимаций.
3. **Playwright-тесты требуют установки браузера** (`npx.cmd playwright install chromium`) и интернета при первом запуске. В офлайн-среде E2E можно заменить ручным чек-листом из `MATRIX_TEMPLATE.csv`. План: добавить в CI кэш браузеров Playwright.

## До/после

**Наиболее показательный дефект — UX-144 (модальное окно не является модальным).**

**Было** (`js/app.js`):
```js
// INCIDENT D08: the window is opened, but not in a modal state.
for (const trigger of document.querySelectorAll('#open-dialog, [data-open-dialog]')) {
  trigger.addEventListener('click', () => dialog.show());
}