## Стек

- **Vue 3** (Composition API, `<script setup>`) + TypeScript
- **Vite 5** — сборщик
- **Pinia** — управление состоянием
- **Vue Router 4** (history mode)
- **Axios** — HTTP-запросы
- **json-server** — mock-API (только для разработки)
- **CSS custom properties** — без Tailwind, без UI-библиотек

## Требования

| Компонент | Версия |
|-----------|--------|
| Node.js   | 22.x   |
| npm       | 10.x+  |

## Быстрый старт

```bash
# Установка зависимостей
cd app && npm install

# Запуск в режиме разработки (фронтенд + json-server)
npm run dev:full

# Или по отдельности:
npm run dev       # Vite dev server на порту 3000
npm run server    # json-server на порту 3001
```

Приложение будет доступно по адресу: http://localhost:3000

## Сборка для продакшена

```bash
npm run build
```

Результат сборки — директория `dist/` со статическими файлами (HTML, JS, CSS).

Сборка включает typecheck (`vue-tsc --noEmit`) и минификацию через Vite.

### Предпросмотр собранного приложения

```bash
# Только фронтенд (порт 4173, доступен по сети)
npm run preview

# Фронтенд + json-server (как dev:full, но для production-сборки)
npm run preview:full
```

## Docker

Для развёртывания через Docker используйте `docker-compose.yml` в корне проекта.

```bash
# Сборка и запуск
docker compose up -d

# Просмотр логов
docker compose logs -f

# Остановка
docker compose down
```

Сервис `front` использует образ `node:22`, монтирует директорию `app/` и открывает порты 3000 (Vite) и 3001 (json-server).

> **Для продакшена** рекомендуется:
> 1. Собрать статику через `npm run build`
> 2. Раздавать файлы из `dist/` через Nginx, а не через Vite dev server
> 3. json-server не предназначен для production — заменить на реальный API

## Структура проекта

```
├── docker-compose.yml
├── CLAUDE.md
└── app/
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── server/
    │   ├── db.json          # Данные mock-API
    │   └── server.js        # json-server с задержкой 500ms
    └── src/
        ├── main.ts          # Точка входа
        ├── App.vue          # Корневой компонент
        ├── api/             # HTTP-клиент (Axios)
        ├── store/           # Pinia: data, ui, app, search
        ├── composables/     # Переиспользуемая логика
        ├── components/      # UI-компоненты
        ├── views/           # Страницы-роуты
        ├── router/          # Конфигурация маршрутов
        ├── types/           # TypeScript-интерфейсы
        ├── utils/           # Утилиты
        └── styles/          # Глобальные CSS-переменные и стили
```

## Доступные маршруты

| Путь              | Страница       |
|-------------------|----------------|
| `/`               | Главная        |
| `/kp`             | КП             |
| `/kp/:id`         | Детали КП      |
| `/orders`         | Заказы         |
| `/orders/:id`     | Детали заказа  |
| `/docs`           | Документы      |
| `/request/:id`    | Детали заявки  |
| `/chat`           | Чаты           |

## Скрипты

| Команда            | Описание                                             |
|--------------------|------------------------------------------------------|
| `npm run dev`      | Vite dev server (порт 3000, `--host`)                |
| `npm run server`   | json-server (порт 3001)                              |
| `npm run dev:full` | Фронтенд + json-server одновременно                  |
| `npm run build`    | Typecheck + сборка в `dist/`                         |
| `npm run preview`  | Предпросмотр production-сборки (порт 4173, `--host`) |
| `npm run preview:full` | Предпросмотр + json-server одновременно          |

## env

| Переменная       | По умолчанию              | Описание           |
|------------------|---------------------------|--------------------|
| `VITE_API_URL`   | `http://localhost:3001`   | Базовый URL API    |
