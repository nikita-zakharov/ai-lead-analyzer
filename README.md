# AI Lead Analyzer

Небольшой учебный проект для портфолио: приложение анализирует входящие обращения клиентов с помощью LLM и показывает категорию, приоритет, краткое содержание, намерение клиента и вариант ответа. Результаты сохраняются в PostgreSQL.

## Стек

- Backend: Node.js, TypeScript, Fastify, Zod, PostgreSQL (`pg`).
- AI: GigaChat API со структурированным ответом и проверкой результата.
- Frontend: Vue 3 и TypeScript.
- Локальная база данных: Docker Compose.

## Текущий статус

Backend принимает обращение, анализирует его через GigaChat, проверяет ответ модели и сохраняет результат в PostgreSQL. `GET /api/leads` возвращает последние 20 записей. Интерфейс Vue позволяет отправить сообщение, увидеть анализ и открыть последние обращения. Полный сценарий через страницу, GigaChat и PostgreSQL проверен локально. Предлагаемый ответ формируется из нейтрального шаблона по категории: свободный ответ модели во время проверки содержал выдуманный срок гарантии.

## Локальный запуск

Нужны Node.js 20.19+, Docker с Compose и ключ авторизации GigaChat API. Из корня проекта запустите базу и backend:

```sh
docker compose up -d db
cd backend
cp .env.example .env
npm ci
npm run dev
```

Перед `npm run dev` укажите свой `GIGACHAT_AUTH_KEY` в `backend/.env`. При необходимости поменяйте `GIGACHAT_SCOPE` и `GIGACHAT_MODEL` на доступные для вашего аккаунта значения. Скрипты запуска используют включённый в `backend/` [корневой сертификат Минцифры](https://developers.sber.ru/docs/ru/gigachat/certificates) для защищённого соединения с GigaChat.

В другом терминале запустите интерфейс:

```sh
cd frontend
npm ci
npm run dev
```

Откройте `http://localhost:5173`. Для проверки API без интерфейса отправьте пробное обращение:

```sh
curl -X POST http://localhost:3000/api/leads \
  -H 'Content-Type: application/json' \
  -d '{"text":"Хочу установить кондиционер"}'
curl http://localhost:3000/api/leads
```

В `backend/` доступны `npm run build` и `npm test`; в `frontend/` — `npm run build`. Тесты backend используют подмены базы и GigaChat. SQL-схема загружается при первом создании контейнера PostgreSQL. Значения базы данных в `.env.example` предназначены только для локального запуска.

Подробный сценарий и границы MVP описаны в [PROJECT_BRIEF.md](PROJECT_BRIEF.md). Для проверки используйте [10 пробных обращений](TEST_LEADS.md); схема прохождения данных приведена в [ARCHITECTURE.md](ARCHITECTURE.md). Правила внесения изменений — в [AGENTS.md](AGENTS.md).
