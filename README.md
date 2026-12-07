# AI Lead Analyzer

Демонстрационный проект для сбора и квалификации заявок. Чат принимает обращение клиента, n8n анализирует его через GigaChat, при необходимости уточняет данные, сохраняет заявку в Google Sheets и уведомляет менеджера в Telegram. Обращения не по теме завершаются вежливым ответом.

**Стек:** Vue 3 · TypeScript · n8n · GigaChat · Google Sheets · Telegram Bot API.

## Интерфейс

![Интерфейс AI Lead Analyzer](frontend/src/assets/demo-preview.png)

## Запуск

Нужен Node.js 20.19+ (или совместимая версия 22.12+).

```sh
cd frontend
npm ci
cp .env.example .env
npm run dev
```

В `frontend/.env` укажите полный URL webhook:

```dotenv
VITE_N8N_WEBHOOK_URL=http://localhost:5678/webhook-test/lead-qualification-v2
```

Для Test URL включите **Listen for test event** в n8n. После изменения `.env` перезапустите Vite. Без URL отправка сообщений отключена. Ключи и пароли храните в n8n: переменные `VITE_*` доступны в браузере.

## Сборка и тесты

Сборка фронтенда с проверкой TypeScript — из `frontend/`:

```sh
npm run build
npm run preview
```

Для публикации используется `frontend/dist/`. Разрешите запросы с домена сайта в настройках CORS для webhook.

Тесты валидатора на Jest — из корня проекта:

```sh
npm ci
npm test
```

## Что входит в репозиторий

- `frontend/` — Vue-чат и клиент webhook.
- `n8n/` — демонстрационный экспорт workflow с системным промптом, вспомогательный валидатор и тесты.

Экспорт `n8n/workflow.example.json` содержит заглушки вместо рабочих настроек. Порядок настройки описан в [n8n/README.md](n8n/README.md). Ссылки на свои Google Sheets и Telegram укажите в `frontend/src/components/DestinationLinks.vue`.

История чата хранится в памяти страницы. При сетевой ошибке или таймауте проверьте таблицу перед повторной отправкой: заявка могла сохраниться, защита от дублей не реализована.
