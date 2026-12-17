# Резервная переписка

Вход через [мониторинг](../screens/operations.md). Здесь доступны активные обращения с веб-темой. Обычные диалоги рабочей группы не образуют полный список в браузере.

## Список, сообщения, владение

[`OperatorInboxController.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/operations/OperatorInboxController.java) проверяет курсоры и команды. [`SqliteOperatorInbox.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteOperatorInbox.java) выбирает до 50 обращений и 200 сообщений за страницу. Для списка важны время создания и ID обращения, для истории — время и rowid. Передавайте выданный `nextCursor` без конструирования своего. При подгрузке старых сообщений сохранить видимую реплику.

[`inbox-pages.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/features/manage-operator-inbox/model/inbox-pages.ts) объединяет страницы и проверяет повтор курсора. [`inbox-reads.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/features/manage-operator-inbox/model/inbox-reads.ts) отвергает устаревший результат при смене получателя. [`use-message-scroll.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/operator-inbox/model/use-message-scroll.ts) открывает конец истории, сохраняет позицию чтения и показывает переход к новым сообщениям.

## Команды

[`inbox-actions.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/features/manage-operator-inbox/model/inbox-actions.ts) фиксирует ID, текст и ключ операции до отправки. При утере подтверждения повтор неизменённого текста привязан к той же попытке. Если пользователь открыл другой диалог, результат относится к исходному получателю. Не стирать более новый ввод. При 409 перечитать состояние.

Переход из аварийного режима требует учитывать `web_owned_at`. Диалог, взятый в работу в браузере, нельзя автоматически передать параллельному оператору при восстановлении Telegram. Проверить [`SqliteWebHandoffTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/persistence/SqliteWebHandoffTest.java), [`VkTelegramBridgeTest.java#resumesWebRecoveryAfterRestartAndKeepsOperatorOwnedRequestsInTheBrowser`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/telegram/VkTelegramBridgeTest.java), [`operations-inbox-reply.test.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/frontend/pages/operations-inbox-reply.test.tsx) и [`inbox-pagination.spec.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/e2e/workflows/inbox-pagination.spec.ts).
