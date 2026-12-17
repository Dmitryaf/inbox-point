# Обращения и передача человеку

Задача — связать входящую реплику с конкретным обращением. Исходная пара «канал + диалог» и поколение обращения важнее текущего заголовка темы.

## Решения по порядку

1. [`ClientMenu.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ClientMenu.java) рассматривает явное действие и состояние клиента. [`SqliteClientMenu.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteClientMenu.java) хранит ограниченное по времени ожидание следующего текста. См. [путь сообщения](../flows/client-message.md).
2. [`SqliteTextHandoff.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteTextHandoff.java) связывает обращение, сообщение и необходимые действия. В [`schema-v17.sql`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/resources/db/sqlite/schema-v17.sql) частичный уникальный индекс ограничивает число активных обращений в диалоге.
3. [`OperatorHandoff.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/handoff/OperatorHandoff.java) разделяет передачу текста клиента и отражение собственного ответа сотрудника из VK. [`TelegramTextHandoff.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/telegram/TelegramTextHandoff.java) управляет рабочей темой и связями сообщений. При недоступности основной поверхности смотреть [резервную очередь](operator-inbox.md).
4. [Ответ сотрудника](../flows/operator-reply.md) должен вернуться в исходный диалог. При переиспользовании темы запоздавшее событие остаётся связано с прежним обращением. Не искать получателя только по последней активной теме.

## Что проверить

Сценарии [закрытия и возврата](../flows/request-lifecycle.md), двойное событие, опоздавшее закрытие и неизвестный исход создания темы. [`TelegramTextHandoffTest.java#delayedCloseStaysBoundToTheOldGenerationOfAReusedTopic`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/telegram/TelegramTextHandoffTest.java) и [`VkTelegramBridgeTest.java#doesNotAutomaticallyCreateAnotherTopicWhenTheReplacementResultIsUnknown`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/telegram/VkTelegramBridgeTest.java) фиксируют две разные причины, по которым повтор может навредить.
