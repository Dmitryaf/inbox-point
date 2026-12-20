# От ответа сотрудника до клиента

**Вопрос для диагностики.** В какой системе уже существует сообщение и какого подтверждения не хватает?

| Вход                                      | Что проверить первым                                            | Куда идёт эффект                                               |
| ----------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------- |
| Ответ в теме Telegram                     | Группа, тема, привязка операторского события и исходной реплики | В канал обращения.                                             |
| Ответ через браузер                       | Выбранное веб-обращение, версия текста и `idempotencyKey`       | В очередь той же организации.                                  |
| Собственный исходящий ответ сообщества VK | Идентичность события и отсутствие эха                           | Отражение в теме для коллег. Повторный ответ клиенту не нужен. |

## Контрольные точки

1. [`TelegramTextHandoff.java#dispatchOperatorText`](../../backend/src/main/java/com/inboxpoint/telegram/TelegramTextHandoff.java), [`SqliteOperatorInbox.java#reply`](../../backend/src/main/java/com/inboxpoint/persistence/SqliteOperatorInbox.java) и [`VkTextHandoff.java`](../../backend/src/main/java/com/inboxpoint/vk/VkTextHandoff.java) обслуживают разные входы. Прежде чем смотреть сеть, установить исходный request и поколение темы через `operator_event_bindings` и `message_links`.
2. Если переоткрытие ещё не подтверждено, ответ может находиться в `conversation_messages` со значением `processing_state = held`. Смотреть `prerequisite_action_id`. Отсутствие доставки в этом случае ожидаемо.
3. Для клиентского ответа проверить [очередь](../modules/delivery.md). После начала внешней отправки различать результат провайдера и локальную запись о нём.
4. Если веб-клиент не получил подтверждения принятия, повтор того же текста использует прежний ключ. Если провайдер мог получить текст, действовать по [процедуре сверки](delivery-recovery.md). Это два разных сбоя.

**Проверка.** [`operations-inbox-retry.test.tsx`](../../tests/frontend/pages/operations-inbox-retry.test.tsx), [`TelegramTextHandoffTest.java#holdsAnOperatorReplyUntilTelegramConfirmsTheReopen`](../../backend/src/test/java/com/inboxpoint/telegram/TelegramTextHandoffTest.java), [`VkTelegramBridgeTest.java#repliesToTheVkCustomerAndMirrorsManualRepliesWithoutEchoingThem`](../../backend/src/test/java/com/inboxpoint/telegram/VkTelegramBridgeTest.java).
