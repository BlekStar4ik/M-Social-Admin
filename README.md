# M-Social Admin Panel

Административная панель на React + Vite с адаптируемым API-слоем и локальным backend.

---

## Описание

Проект реализует CRUD-панель для управления данными шести ресурсов на основе `json-server` и Express-сервера загрузки изображений.

---

## Технологии

- React 19
- React Router DOM 7
- Vite 8
- SCSS Modules
- JSON Server 1.0.0-beta.15
- Express 4 + Multer 2
- ESLint 9 + Prettier 3
- concurrently

---

## Установка

### Требования

- Node.js >= 18
- npm >= 9

### Установка зависимостей

```bash
cd admin-panel-test
npm run install:all
```
`install:all` выполняет `npm install` в корне и в папке `server`.
или
```bash
cd admin-panel-test
npm install
cd server
npm install
```
### Переменные окружения

Проект поддерживает следующие переменные:

| Переменная | Значение по умолчанию | Описание |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` | Базовый URL для API |
| `VITE_DATA_PROVIDER_TYPE` | `json-server` | Тип провайдера данных |

Если используете реальный бэкенд, установите `VITE_DATA_PROVIDER_TYPE=prod-api`.

---

## Запуск

### Полный запуск

Проверьте, что находитесь в корневой папке

```bash
npm run dev:full
```

Запускает:

- Vite dev server на `http://localhost:5173`
- JSON Server на порту `3001`
- Upload Server на порту `3002`

### Отдельные команды

```bash
npm run dev
npm run json-server
npm run server
```

### Сборка

```bash
npm run build
npm run preview
```

---

## API-слой

API-слой находится в `src/api`.

### Конфигурация

`src/api/config.js` содержит:

- `API_BASE_URL` — базовый путь API: `VITE_API_BASE_URL` или `/api`
- `DATA_PROVIDER_TYPE` — выбирает провайдера данных: `json-server` или `prod-api`
- `UPLOAD_PATH` — путь для загрузки файлов

### Универсальный интерфейс

`src/api/api.js` экспортирует общий провайдер данных:

- `getList(resource, params, searchField, options)`
- `getOne(resource, id, options)`
- `create(resource, data, options)`
- `update(resource, id, data, options)`
- `remove(resource, id, options)`
- `upload(file, options)`

### Провайдеры

`src/api/providers/index.js` выбирает реализацию в зависимости от `DATA_PROVIDER_TYPE`.

- `json-server` → `src/api/providers/jsonServer.js`
- `prod-api` → `src/api/providers/prodApi.js`

#### JSON Server

Используется по умолчанию и ожидает `json-server`-совместимый API.

- `getList` строит URL с параметрами:
  - `_limit` → `_per_page`
  - `_sort` + `_order` → сортировка
  - `q` → `${searchField}:contains`
- `getOne` → `/api/:resource/:id`
- `create` → POST `/api/:resource`
- `update` → PUT `/api/:resource/:id`
- `delete` → DELETE `/api/:resource/:id`
- `upload` → POST `/api/upload`

Upload ограничения:

- Форматы: `image/png`, `image/jpeg`, `image/webp`
- Максимальный размер: 5 МБ

#### Prod API

Провайдер `prod-api` подходит для реального бэкенда.

- Стандартные query-параметры
- Для пагинации считывает `X-Total-Count`
- Upload также отправляет `FormData` на `/api/upload`

---

## Ресурсы

Конфигурация ресурсов находится в `src/api/resources.js`.

Поддерживаемые ресурсы:

- `users`
- `posts`
- `comments`
- `albums`
- `photos`
- `todos`

Каждый ресурс определяет поля, таблицу, отображение, поиск и связанные ресурсы.

---

## Структура проекта

```
admin-panel-test/
├── src/
│   ├── api/
│   │   ├── api.js
│   │   ├── config.js
│   │   ├── resources.js
│   │   └── providers/
│   │       ├── index.js
│   │       ├── jsonServer.js
│   │       ├── jsonServerAdapter.js
│   │       └── prodApi.js
│   ├── components/
│   ├── contexts/
│   ├── hooks/
│   ├── pages/
│   └── styles/
└── server/
    ├── server.js
    ├── db.json
    ├── package.json
    └── patches/
```

---

## Маршруты

| Маршрут | Описание |
|---|---|
| `/` | Главная страница |
| `/:resource` | Список записей |
| `/:resource/create` | Создание записи |
| `/:resource/:id` | Просмотр записи |
| `/:resource/:id/edit` | Редактирование записи |
| `/users` | Список пользователей |
| `/users/create` | Создание пользователя |
| `/users/:id` | Просмотр пользователя |
| `/users/:id/edit` | Редактирование пользователя |
| `/login` | Страница входа |

---

## Code Quality

```bash
npm run lint
npm run format
```

---

## Патчи

В `server/patches/` хранятся патчи для локальной установки `json-server`.
- `milliparsec-index.patch.js` — лимит тела запроса до 50 МБ

---

## Лицензия

Проект создан в учебных целях.