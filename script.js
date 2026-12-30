import { getGames } from './api.js';

const searchInput = document.querySelector('#search');
const yearSelect = document.querySelector('#year');
const sortBySelect = document.querySelector('#sortBy');
const orderSelect = document.querySelector('#order');

const list = document.querySelector('.match-list');
const status = document.querySelector('#search-status');
const loadMoreBtn = document.querySelector('.load-more');
const form = document.querySelector('#game-search');

let games = [];
let page = 1;
const perPage = 10;

// Имена для поиска на русском
const playerNames = {
  fischer: 'бобби фишер',
  karpov: 'анатолий карпов',
  tal: 'михаил таль',
  spassky: 'борис спасский',
  kasparov: 'гарри каспаров',
  botvinnik: 'михаил ботвинник'
};

const getPlayerText = (name) => {
  const original = String(name ?? '').toLowerCase();
  const surname = original.split(',')[0].trim();
  const russianName = playerNames[surname] || '';

  return `${original} ${russianName}`;
};

// Создание карточки партии
const renderGame = (game) => {
  const article = document.createElement('article');
  article.className = 'match';

  const type = document.createElement('p');
  type.className = 'match-type';
  type.textContent = game.event || 'Шахматная партия';

  const title = document.createElement('h3');
  title.textContent = `${game.white} — ${game.black}`;

  const details = document.createElement('p');
  details.textContent =
    `Год: ${game.year ?? '—'} · Результат: ${game.result || '—'}`;

  article.append(type, title, details);

  return article;
};

// Поиск, фильтрация и сортировка
const showGames = () => {
  const search = searchInput.value.trim().toLowerCase();
  const year = yearSelect.value;
  const sortBy = sortBySelect.value;
  const order = orderSelect.value;

  const filtered = games.filter((game) => {
    const text = [
      getPlayerText(game.white),
      getPlayerText(game.black),
      game.event,
      game.year
    ].join(' ').toLowerCase();

    const matchesSearch = text.includes(search);
    const matchesYear = !year || String(game.year) === year;

    return matchesSearch && matchesYear;
  });

  filtered.sort((a, b) => {
    let comparison;

    if (sortBy === 'year') {
      comparison = (a.year ?? 0) - (b.year ?? 0);
    } else {
      comparison = String(a.white ?? '')
        .localeCompare(String(b.white ?? ''));
    }

    return order === 'asc' ? comparison : -comparison;
  });

  list.replaceChildren();

  const visibleGames = filtered.slice(0, page * perPage);

  visibleGames.forEach((game) => {
    list.append(renderGame(game));
  });

  status.textContent = filtered.length
    ? `Найдено партий: ${filtered.length}`
    : 'Партии не найдены';

  loadMoreBtn.hidden = visibleGames.length >= filtered.length;
};

// Загрузка партий из API
const loadGames = async () => {
  status.textContent = 'Загрузка партий...';
  loadMoreBtn.hidden = true;

  try {
    games = await getGames();

    const years = [...new Set(
      games.map((game) => game.year).filter(Boolean)
    )].sort((a, b) => b - a);

    years.forEach((year) => {
      yearSelect.append(new Option(year, year));
    });

    showGames();
  } catch (error) {
    status.textContent = 'Не удалось загрузить партии.';
    console.error(error);
  }
};

// Обновление результатов
const updateSearch = () => {
  page = 1;
  showGames();
};

searchInput.addEventListener('input', updateSearch);
yearSelect.addEventListener('change', updateSearch);
sortBySelect.addEventListener('change', updateSearch);
orderSelect.addEventListener('change', updateSearch);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  updateSearch();
});

loadMoreBtn.addEventListener('click', () => {
  page++;
  showGames();
});

loadGames();