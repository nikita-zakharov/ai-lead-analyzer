# Workflow n8n

`workflow.example.json` — демонстрационный экспорт workflow v2 с системным промптом GigaChat. Рабочие привязки удалены, workflow отключён. Логика обработки и связи узлов сохранены.

После импорта в n8n:

1. В **Get GigaChat token** выберите свои Header Auth credentials для авторизации GigaChat. Для запроса задайте собственный UUID в заголовке `RqUID`.
2. В **Save lead to Sheets** подключите Google Sheets credentials, замените `YOUR_GOOGLE_SHEET_ID` на ID своей таблицы и выберите лист. Названия столбцов должны соответствовать сопоставлению в узле.
3. В **Notify manager** подключите Telegram credentials и замените `YOUR_TELEGRAM_CHAT_ID` на ID своего чата.
4. В **Receive lead** проверьте путь `lead-qualification-demo`, настройте CORS для своего фронтенда и укажите URL webhook в `VITE_N8N_WEBHOOK_URL`.
5. Проверьте workflow через Test URL, затем включите его и переключите фронтенд на Production URL.

Экспорт не содержит credentials, ID рабочего чата, ссылки на рабочую таблицу и идентификаторов экземпляра/workflow. `pinData` пуст. Этот файл служит шаблоном: импорт и выполнение в отдельном экземпляре n8n не проверялись.

## Вспомогательный валидатор

В этой папке также находятся `parse-and-validate.js` и его тесты.

Код рассчитан на узел **Parse and validate JSON** в режиме **Run Once for All Items** и читает JSON из `item.json.answer`. Он проверяет категорию (`website`, `support`, `other`), приоритет (`high`, `medium`, `unknown`), непустое резюме и типы необязательных полей. Пропущенные имя, контакт, срок и бюджет становятся `null`; бюджет должен быть конечным неотрицательным числом.

Это фрагмент прежней схемы анализа: он не обрабатывает этапы диалога, `out_of_scope`, `task_clear`, `next_action` или отправку во внешние сервисы. Не заменяйте им узел актуального workflow v2 без сверки его входов и выходов. Изменение локального файла не обновляет n8n.

Проверка из корня репозитория без внешних запросов:

```sh
npm install
npm test
```

Контракт фронтенда описан в [README.md](../README.md).
