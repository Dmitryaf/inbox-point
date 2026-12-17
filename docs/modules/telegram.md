# Telegram · клиент и рабочая группа

Один бот обслуживает клиентский чат и закрытую группу с темами. Один и тот же тип обновления может иметь разный смысл. Перед изменением маршрутизации выяснить сторону события, принадлежность группе, тему и привязку к обращению.

## Где читать

- [`TelegramHttpTransport.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/telegram/TelegramHttpTransport.java) и [`TelegramBotApi.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/telegram/TelegramBotApi.java) отвечают за транспорт и методы API. До начала опроса проверить владельца бота, режим форума, права управления темами и отсутствие конфликтующего webhook. Путь подключения — [Каналы](../screens/setup.md).
- [`TelegramTextHandoff.java#poll`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/telegram/TelegramTextHandoff.java) получает обновления. `processNext` обрабатывает сохранённое событие. `route` разделяет текст и действия. [`TelegramClientMenu.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/telegram/TelegramClientMenu.java) оформляет доступные кнопки, выбор смысла сверять с [`ClientMenu.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ClientMenu.java).
- В рабочей группе ответ может зависеть от конкретного родительского сообщения. Кнопка подтверждения привязана к [заявке](enrollment.md). `sendPending` обрабатывает исходящую очередь. `recoverWebRequests` отвечает за восстановление работы с [веб-обращениями](operator-inbox.md).

## Ошибки и последствия

Если создание темы завершилось неопределённо, повторный вызов может создать дубликат. При потере темы отдельно установить, что она действительно недоступна, и проверить [смену поколения](../flows/request-lifecycle.md). Изменение разбивки длинного текста затрагивает нумерацию частей, связи ответов и подтверждение в мониторинге.

Проверки — [`TelegramBotApiTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/telegram/TelegramBotApiTest.java), [`TelegramClientMenuTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/telegram/TelegramClientMenuTest.java), [`TelegramTextHandoffTest.java#persistsEachRelayChunkAndContinuesWhenTheFirstChunkHasAnUnknownOutcome`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/telegram/TelegramTextHandoffTest.java), [`TelegramTextHandoffTest.java#doesNotSendAReplyReceivedFromAnyOtherGroup`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/telegram/TelegramTextHandoffTest.java).
