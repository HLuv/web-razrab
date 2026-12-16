# Отчёт. Практическая работа № 8
ФИО: Артемов Савелий Владимирович Группа: 2024-ФГиИБ-ИС-2б Дата: 2026-03-16 Репозиторий / commit: web-razrab / main

## 1. Архитектура

### Дерево проекта
```
spacebook/
  data/                 # seed JSON (spaces, tariffs, services, bookings)
  server/index.js       # учебный API (не менять ради обхода правил)
  src/
    main.js             # точка входа: старт роутера и делегирование кликов
    router.js           # match / navigate / popstate / 404
    views/templates.js  # HTML-шаблоны экранов (дано)
    state/draft.js      # черновик + localStorage spacebook:draft:v1
    domain/
      pricing.js        # чистый расчёт стоимости
      validation.js     # проверка шагов и всего черновика
    services/api.js     # HTTP-адаптер (дан)
    styles/             # токены и UI
  tests/                # Playwright E2E
  API.md, TEST-CASES.md, REPORT.md
```

### Таблица маршрутов
| URL | Экран | Источник данных |
|---|---|---|
| `/` | Главная | шаблон `home` |
| `/spaces` | Каталог | `GET /api/spaces` |
| `/spaces/:id` | Карточка | `GET /api/spaces/:id` |
| `/booking/:id/:step` | Мастер 1–4 | space + draft + services + tariffs + meta |
| `/confirmation/:id` | Успех | `GET /api/bookings/:id` |
| `/my-bookings` | История стенда | `GET /api/bookings` → `seed:false` |
| иное / неизвестный id | 404 | шаблон `notFound` |

### Где что хранится
| Сущность | Место |
|---|---|
| Черновик (`spaceId`, date, startHour, hours, people, serviceIds) | `state/draft.js` + `localStorage` (`spacebook:draft:v1`, JSON + `version`) |
| Вычисляемая стоимость | только в памяти / DOM, через `calculatePrice` (в storage не пишем) |
| Ошибки полей и шага | результат `validateStep` → UI (`#form-error`, поля) |
| Состояние запроса (idle/pending/error) | локально в обработчике подтверждения (блокировка кнопки) |
| Авторитетная доступность и total | сервер (`POST /api/bookings`, 201/409/422) |

### Успешный сценарий
Каталог → карточка → мастер 1→2→3→4 → `POST` 201 → `/confirmation/:id` → черновик очищен → «Мои бронирования».

### Альтернатива: конфликт
Шаг 4 → `POST` 409 → черновик сохранён → возврат на шаг 2 → показать занятые интервалы → выбрать свободное время → повторный `POST` 201.

## 2. Пользовательский сценарий

Каталог → карточка → `/booking/:id/1` → шаги 2–4.
- Черновик: `spacebook:draft:v1` (`version` + параметры без цены).
- F5 на шаге 3 восстанавливает поля из storage.
- Прямой заход на шаг 4 без валидных 1–3 → `replaceState` на первый неполный шаг.
- Смена помещения в select: новый id в URL, услуги фильтруются, people clamp по capacity.
- «Отменить оформление» с confirm → `resetDraft()` и возврат в каталог.
- Назад по шагам не уничтожает данные.

## 3. Бизнес-логика

Алгоритм (`pricing.js`):
`rent = rate × hours × (weekend ? 1.2 : 1)`; скидка 10% от rent при hours ≥ 4; `total = round(rent − discount + services)`.

Ручные проверки (переговорная 1200 ₽/ч):
- будни 3 ч → 3600;
- будни 4 ч → 4320;
- выходной 4 ч + проектор 500 → 5684.

Конфликт: `POST` 409 → черновик сохранён → шаг 2 + занятые интервалы и предложение свободного старта.
Успех: `POST` 201 → `resetDraft` → `/confirmation/:id`. Повторное нажатие блокируется `disabled`.
Клиент не отправляет `total` — считает сервер.

## 4. Тестирование
_(заполняется после E2E и ручных проверок)_

## 5. Индивидуальное задание (если выдано)
Пока не выдано.

## 6. Вывод
_(после завершения)_
