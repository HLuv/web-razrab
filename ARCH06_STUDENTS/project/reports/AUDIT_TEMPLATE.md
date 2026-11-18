01\. Аудит CSS-архитектуры



Автор / группа: Артемов Савелий 2024-ФГиИБ-ИС-2б · Репозиторий: https://github.com/HLuv/web-razrab · Commit до правок: 3a6e44fc1a0fcbdd79f817519262b80cf563f906

Гипотеза о причине (до изменения кода)



После интеграции vendor.css (`legacy.css`) стили Atlas UI перестали работать предсказуемо по трём причинам:



1\. \*\*`legacy.css` импортирован без `@layer(...)`\*\* в `app.css` (строка `@import url('./legacy.css');`). Unlayered author normal всегда сильнее любого именованного слоя. Поэтому `#workbench .ui-button { background: #2939a8; padding: .45rem .65rem; }` и `#workbench .ui-button.is-danger { background: #a41e24 !important; }` из `legacy.css` перекрывают `components.css` и `states.css` независимо от их специфичности.

2\. \*\*`!important` в legacy\*\* — даже если бы `legacy.css` был помещён в слой, для important порядок слоёв обратный: чем раньше слой, тем он сильнее. Помещение vendor в первый слой (`legacy` перед `components`) не убирает его `!important`-правила — их надо анализировать и переписывать.

3\. \*\*Глобальные селекторы по тегам и `.is-danger`\*\* в `legacy.css` (`button { border-radius: 0 }`, `input { outline: none }`, `.is-danger { color: #fff }`) и в `states.css` (`.is-danger { background: #c12236 }`) «протекают» на чужие компоненты. `@layer` не спасает от глобальных селекторов — нужен контракт компонента и области ответственности.



Что решает `@layer`: детерминированный порядок источников, изоляцию vendor-стилей от библиотеки, обратный порядок для `!important`.

Чего `@layer` не решает: глобальные селекторы по тегам, глобальные классы-состояния, специфичность внутри одного слоя, отсутствие семантики в HTML/JS.

