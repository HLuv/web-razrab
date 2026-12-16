# Объяснение конфликта каскада

Победившее правило для `background` первой кнопки («Открыть инцидент»): `.ui-button--danger { background: var(--color-danger); }` из `ui.css`, слой `@layer components` (computed: `rgb(187, 40, 58)` в light).

До исправления `vendor.css` подключался без `layer(vendor)`, поэтому его правило `.ui-button { background: #a1a7b0; }` было unlayered и побеждало любой `@layer`, в том числе стили кнопок дизайн-системы. После `@import url('./vendor.css') layer(vendor);` внешние стили остались в проекте, но слой `components` снова выше `vendor`, и danger-кнопка получает корректный фон.
