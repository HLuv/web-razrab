import './styles.css';

const events = [
  {
    id: 'prototype',
    day: 18,
    weekday: 'сб',
    month: 'ОКТ',
    category: 'Технологии',
    title: 'Прототип за один вечер',
    date: '18 октября · 16:30',
    sortDate: '2026-10-18T16:30:00',
    location: 'Лаборатория 204',
    organizer: 'Студенческая лаборатория',
    description:
      'Практикум по быстрому созданию и проверке цифровых идей. Вместе разберём путь от первой идеи до кликабельного прототипа.',
    seats: 12,
    program: [
      'Знакомство и выбор идеи',
      'Создание простого прототипа',
      'Короткая презентация результата',
    ],
    speakers: ['Команда студенческой лаборатории'],
  },
  {
    id: 'interview',
    day: 21,
    weekday: 'вт',
    month: 'ОКТ',
    category: 'Карьера',
    title: 'Как устроено первое интервью',
    date: '21 октября · 14:00',
    sortDate: '2026-10-21T14:00:00',
    location: 'Аудитория B-12',
    organizer: 'Центр карьеры',
    description:
      'Разбор типичных вопросов с рекрутерами и выпускниками. Узнай, как подготовиться к первой встрече с работодателем.',
    seats: 8,
    program: ['Типичные вопросы на интервью', 'Разбор ответов', 'Вопросы и ответы'],
    speakers: ['Представитель Центра карьеры', 'Выпускник университета'],
  },
  {
    id: 'cinema',
    day: 23,
    weekday: 'чт',
    month: 'ОКТ',
    category: 'Культура',
    title: 'Кино без титров',
    date: '23 октября · 18:00',
    sortDate: '2026-10-23T18:00:00',
    location: 'Медиазал',
    organizer: 'Студенческий клуб',
    description:
      'Совместный просмотр и разговор о языке визуальных историй. Можно просто смотреть или присоединиться к обсуждению.',
    seats: 25,
    program: ['Вступление', 'Совместный просмотр', 'Обсуждение фильма'],
    speakers: ['Организаторы студенческого клуба'],
  },
  {
    id: 'volunteer',
    day: 25,
    weekday: 'сб',
    month: 'ОКТ',
    category: 'Сообщество',
    title: 'Суббота добрых дел',
    date: '25 октября · 10:00',
    sortDate: '2026-10-25T10:00:00',
    location: 'Главный вход',
    organizer: 'Волонтёрский клуб',
    description:
      'Командная волонтёрская акция на территории кампуса. Познакомимся, распределим задачи и вместе сделаем полезное дело.',
    seats: 18,
    program: ['Встреча участников', 'Распределение задач', 'Волонтёрская акция'],
    speakers: ['Координатор волонтёрского клуба'],
  },
];

const $ = (selector) => document.querySelector(selector);

const screens = ['catalog', 'detail', 'registration', 'success', 'my-events'].map(
  (name) => $(`#${name}-screen`),
);

const eventList = $('#event-list');
const registrationForm = $('#registration-form');
const catalogFilters = $('#catalog-filters');
const tabButtons = [...document.querySelectorAll('[data-tab]')];

const PAGE_SIZE = 2;
const TAB_NAMES = ['description', 'program', 'speakers'];

let selectedEvent = events[0];
let registeredEvent = null;
let currentPage = 1;

const favorites = new Set();

function showScreen(screen) {
  screens.forEach((item) => {
    if (item) item.hidden = item !== screen;
  });

  const hash = window.location.hash || '#catalog';
  document.querySelectorAll('.nav-link').forEach((link) => {
    const href = link.getAttribute('href');
    const isActive = href === hash || (href === '#catalog' && hash !== '#my-events');
    link.classList.toggle('nav-link--active', isActive);
  });

  window.scrollTo({ top: 0, behavior: 'auto' });
}

function getFilteredEvents() {
  const query = $('#search-input').value.trim().toLocaleLowerCase('ru');
  const category = $('#category-filter').value;
  const favoritesOnly = $('#favorites-only').checked;
  const sort = $('#sort-select').value;

  const result = events.filter((event) => {
    const searchableText =
      `${event.title} ${event.description} ${event.category}`.toLocaleLowerCase('ru');

    const matchesQuery = searchableText.includes(query);
    const matchesCategory = category === 'all' || event.category === category;
    const matchesFavorites = !favoritesOnly || favorites.has(event.id);

    return matchesQuery && matchesCategory && matchesFavorites;
  });

  result.sort((a, b) => {
    if (sort === 'date-desc') {
      return b.sortDate.localeCompare(a.sortDate);
    }

    if (sort === 'title-asc') {
      return a.title.localeCompare(b.title, 'ru');
    }

    if (sort === 'seats-desc') {
      return b.seats - a.seats;
    }

    return a.sortDate.localeCompare(b.sortDate);
  });

  return result;
}

function toggleFavorite(eventId) {
  if (favorites.has(eventId)) {
    favorites.delete(eventId);
  } else {
    favorites.add(eventId);
  }

  renderEvents();

  if (selectedEvent?.id === eventId) {
    updateDetailFavorite();
  }
}

function renderEvents() {
  const filtered = getFilteredEvents();
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  currentPage = Math.min(currentPage, pageCount);

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  eventList.replaceChildren();

  pageItems.forEach((event) => {
    const card = document.createElement('article');
    card.className = 'event-card';

    const dateBlock = document.createElement('div');
    const dateColors = [
      '',
      ' event-date--blue',
      ' event-date--orange',
      ' event-date--green',
    ];
    const colorIndex =
      events.findIndex((item) => item.id === event.id) % dateColors.length;

    dateBlock.className = `event-date${dateColors[colorIndex]}`;

    const month = document.createElement('span');
    month.textContent = event.month;

    const day = document.createElement('strong');
    day.textContent = event.day;

    const weekday = document.createElement('small');
    weekday.textContent = event.weekday;

    dateBlock.append(month, day, weekday);

    const main = document.createElement('div');
    main.className = 'event-main';

    const category = document.createElement('p');
    category.className = 'event-category';
    category.textContent = event.category;

    const title = document.createElement('h3');
    title.textContent = event.title;

    const meta = document.createElement('p');
    meta.className = 'event-meta';
    meta.textContent = `${event.date} · ${event.location}`;

    const description = document.createElement('p');
    description.className = 'event-description';
    description.textContent = event.description;

    main.append(category, title, meta, description);

    const side = document.createElement('div');
    side.className = 'event-side';

    const seats = document.createElement('span');
    seats.className = 'seat-status';
    seats.textContent = event.seats > 0 ? `${event.seats} мест` : 'Мест нет';

    const link = document.createElement('a');
    link.className = 'card-link';
    link.href = `#event-${event.id}`;
    link.textContent = 'Подробнее ↗';

    const favorite = document.createElement('button');
    favorite.type = 'button';
    favorite.className = 'small-button';
    favorite.setAttribute('aria-pressed', String(favorites.has(event.id)));
    favorite.setAttribute(
      'aria-label',
      favorites.has(event.id)
        ? `Убрать «${event.title}» из избранного`
        : `Добавить «${event.title}» в избранное`,
    );
    favorite.textContent = favorites.has(event.id) ? '★ В избранном' : '☆ В избранное';
    favorite.addEventListener('click', () => {
      toggleFavorite(event.id);
    });

    side.append(seats, link, favorite);
    card.append(dateBlock, main, side);
    eventList.append(card);
  });

  $('#empty-state').hidden = filtered.length > 0;
  $('#page-indicator').textContent = `Страница ${currentPage} из ${pageCount}`;
  $('#prev-page').disabled = currentPage <= 1;
  $('#next-page').disabled = currentPage >= pageCount;
  $('#event-count').textContent = filtered.length;
}

function updateDetailFavorite() {
  const isFavorite = favorites.has(selectedEvent.id);
  const button = $('#detail-favorite');

  button.setAttribute('aria-pressed', String(isFavorite));
  button.textContent = isFavorite ? '★ В избранном' : '☆ В избранное';
}

function setList(selector, items) {
  const list = $(selector);
  list.replaceChildren();

  items.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = item;
    list.append(li);
  });
}

function renderDetail(event) {
  selectedEvent = event;

  $('#detail-category').textContent = event.category;
  $('#detail-title').textContent = event.title;
  $('#detail-description').textContent = event.description;
  $('#detail-date').textContent = event.date;
  $('#detail-location').textContent = event.location;
  $('#detail-organizer').textContent = event.organizer;
  $('#detail-seats').textContent =
    event.seats > 0 ? `${event.seats} свободных мест` : 'Свободных мест нет';

  const registerButton = $('#register-button');
  registerButton.href = `#register-${event.id}`;
  registerButton.textContent = event.seats > 0 ? 'Записаться' : 'Мест нет';
  registerButton.setAttribute('aria-disabled', String(event.seats <= 0));
  registerButton.classList.toggle('is-disabled', event.seats <= 0);

  if (event.seats <= 0) {
    registerButton.removeAttribute('href');
    registerButton.setAttribute('role', 'link');
    registerButton.tabIndex = -1;
  } else {
    registerButton.removeAttribute('role');
    registerButton.removeAttribute('tabindex');
  }

  setList('#detail-program', event.program);
  setList('#detail-speakers', event.speakers);
  updateDetailFavorite();
  setTab('description');
}

function setTab(tabName) {
  TAB_NAMES.forEach((name) => {
    const button = $(`#tab-${name}`);
    const panel = $(`#panel-${name}`);
    const active = name === tabName;

    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
    panel.hidden = !active;
  });
}

function renderMyEvents() {
  const content = $('#my-events-content');
  content.replaceChildren();

  const message = document.createElement('p');
  message.className = 'detail-description';

  if (registeredEvent) {
    message.textContent = `Ты зарегистрирован(а) на мероприятие «${registeredEvent.title}».`;

    const meta = document.createElement('p');
    meta.className = 'event-meta';
    meta.textContent = `${registeredEvent.date} · ${registeredEvent.location}`;

    content.append(message, meta);
  } else {
    message.textContent = 'Пока ты не записан(а) ни на одно мероприятие.';
    content.append(message);
  }
}

function routeFromHash() {
  const route = window.location.hash.slice(1) || 'catalog';

  if (route === 'catalog') {
    showScreen($('#catalog-screen'));
    return;
  }

  if (route === 'my-events') {
    renderMyEvents();
    showScreen($('#my-events-screen'));
    return;
  }

  if (route === 'success') {
    $('#success-event-name').textContent = registeredEvent
      ? `Мероприятие: ${registeredEvent.title}`
      : 'Регистрация подтверждена.';
    showScreen($('#success-screen'));
    return;
  }

  if (route.startsWith('event-')) {
    const event = events.find((item) => item.id === route.slice(6));

    if (event) {
      renderDetail(event);
      showScreen($('#detail-screen'));
      return;
    }
  }

  if (route.startsWith('register-')) {
    const event = events.find((item) => item.id === route.slice(9));

    if (event && event.seats > 0) {
      selectedEvent = event;
      $('#registration-event-name').textContent =
        `Регистрация на мероприятие «${event.title}»`;
      $('#registration-back').href = `#event-${event.id}`;
      $('#registration-status').hidden = true;
      $('#submit-registration').disabled = false;
      $('#submit-registration').textContent = 'Подтвердить регистрацию';
      showScreen($('#registration-screen'));
      return;
    }
  }

  window.location.hash = '#catalog';
}

function resetFilters() {
  catalogFilters.reset();
  $('#sort-select').value = 'date-asc';
  currentPage = 1;
  renderEvents();
}

function setFieldError(field, errorNode, isInvalid) {
  errorNode.hidden = !isInvalid;
  field.setAttribute('aria-invalid', String(isInvalid));
}

function validateRegistrationForm() {
  const fullName = registrationForm.elements.fullName;
  const email = registrationForm.elements.email;
  const format = registrationForm.elements.format;
  const consent = registrationForm.elements.consent;

  const nameInvalid = fullName.value.trim() === '';
  const emailInvalid = !email.validity.valid;
  const formatInvalid = format.value === '';
  const consentInvalid = !consent.checked;

  setFieldError(fullName, $('#name-error'), nameInvalid);
  setFieldError(email, $('#email-error'), emailInvalid);
  setFieldError(format, $('#format-error'), formatInvalid);
  setFieldError(consent, $('#consent-error'), consentInvalid);

  return !(nameInvalid || emailInvalid || formatInvalid || consentInvalid);
}

$('#search-input').addEventListener('input', () => {
  currentPage = 1;
  renderEvents();
});

$('#category-filter').addEventListener('change', () => {
  currentPage = 1;
  renderEvents();
});

$('#sort-select').addEventListener('change', () => {
  currentPage = 1;
  renderEvents();
});

$('#favorites-only').addEventListener('change', () => {
  currentPage = 1;
  renderEvents();
});

$('#reset-filters').addEventListener('click', resetFilters);

$('#prev-page').addEventListener('click', () => {
  currentPage -= 1;
  renderEvents();
});

$('#next-page').addEventListener('click', () => {
  currentPage += 1;
  renderEvents();
});

$('#detail-favorite').addEventListener('click', () => {
  toggleFavorite(selectedEvent.id);
});

tabButtons.forEach((button) => {
  button.addEventListener('click', () => {
    setTab(button.dataset.tab);
  });
});

$('.tab-list').addEventListener('keydown', (event) => {
  const currentIndex = TAB_NAMES.indexOf(document.activeElement?.dataset.tab);
  if (currentIndex < 0) return;

  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    const offset = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (currentIndex + offset + TAB_NAMES.length) % TAB_NAMES.length;
    const nextTab = TAB_NAMES[nextIndex];
    setTab(nextTab);
    $(`#tab-${nextTab}`).focus();
  }
});

const categories = [...new Set(events.map((event) => event.category))];

categories.forEach((category) => {
  const option = document.createElement('option');
  option.value = category;
  option.textContent = category;
  $('#category-filter').append(option);
});

const emailInput = registrationForm.elements.email;

emailInput.addEventListener('input', () => {
  const showError = emailInput.value.trim() !== '' && !emailInput.validity.valid;
  setFieldError(emailInput, $('#email-error'), showError);
});

registrationForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const submitButton = $('#submit-registration');
  const status = $('#registration-status');

  if (submitButton.disabled) return;

  status.hidden = true;

  if (!validateRegistrationForm()) return;

  if (selectedEvent.seats <= 0) {
    status.textContent = 'Свободных мест больше нет.';
    status.hidden = false;
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Отправляем…';

  window.setTimeout(() => {
    registeredEvent = selectedEvent;
    registeredEvent.seats -= 1;

    status.textContent = 'Регистрация успешно подтверждена.';
    status.hidden = false;

    registrationForm.reset();
    ['fullName', 'email', 'format', 'consent'].forEach((name) => {
      registrationForm.elements[name].removeAttribute('aria-invalid');
    });
    $('#name-error').hidden = true;
    $('#email-error').hidden = true;
    $('#format-error').hidden = true;
    $('#consent-error').hidden = true;

    $('#success-event-name').textContent = `Мероприятие: ${registeredEvent.title}`;
    renderEvents();
    window.location.hash = '#success';

    submitButton.disabled = false;
    submitButton.textContent = 'Подтвердить регистрацию';
  }, 500);
});

renderEvents();
window.addEventListener('hashchange', routeFromHash);
routeFromHash();
