# Заявка и подтверждение записи

Нажатие «Записаться на занятие» открывает вопрос. Данные заявки появляются после ответа клиента. Подтверждение сотрудником формирует отдельную доставку.

## Где находится состояние

1. [`ClassNavigation.java#prompt`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ClassNavigation.java) сверяет актуальный набор и возможность приёма. `signup` несёт текст будущего подтверждения, `question` сохраняет контекст вопроса. Обычная пользовательская кнопка приёма заявки не становится автоматически записью на занятие.
2. [`SqliteClientMenu.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteClientMenu.java) сохраняет ожидание в `client_conversation_states`. После отправки заявки ищите текст подтверждения в `conversation_messages.enrollment_confirmation_text`. Отдельной таблицы расписания в SQLite нет.
3. [`SqliteTextHandoff.java#confirmEnrollment`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteTextHandoff.java) проверяет активность обращения, тему, ID сообщения заявки и соответствующую связь `message_links`. Ключ `enrollment:<id>` защищает от дублирования доставки.
4. [`SqliteTextHandoff.java#enrollmentNotifications`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteTextHandoff.java) выбирает подтверждения с отправленной доставкой для уведомления оператора. Повтор уведомления и второй ответ клиенту — разные операции.

## Проверить

Следовать [сценарию записи](../flows/class-enrollment.md). Прогнать [`ClientMenuTest.java#rejectsStaleSignupOnAClosedGroupButAllowsAContextualQuestion`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/content/ClientMenuTest.java), [`ClientMenuTest.java#retainsTheConfiguredSignupQuestionAndConfirmation`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/content/ClientMenuTest.java), [`class-enrollment.spec.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/e2e/class-enrollment.spec.ts). Последний проверяет настройку в редакторе. Отдельно проверять повтор подтверждения и нажатие в чужой теме на синтетических данных. Для аналитики отличать выбор действия от результата.
