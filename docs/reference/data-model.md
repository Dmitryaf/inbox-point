# Модель данных

Опорная схема — [`schema-v17.sql`](../../backend/src/main/resources/db/sqlite/schema-v17.sql). Показаны логические связи. Для внешних ключей, уникальных индексов, триггеров и допустимых значений проверяйте DDL. Не выводите адрес получателя из подписи или отображаемого имени.

```mermaid
erDiagram
  support_requests ||--o{ conversation_messages : contains
  support_requests ||--o{ operator_actions : requires
  support_requests ||--o{ message_links : maps
  support_requests ||--o{ operator_event_bindings : scopes
  support_requests ||--o{ deliveries : schedules
  operator_actions o|--o{ conversation_messages : holds
```

| Таблица                         | Вопрос для диагностики                                                                                                                         |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `support_requests`              | Какая пара `channel` + `external_conversation_id` и какая тема принадлежат обращению? Есть ли активное поколение?                              |
| `conversation_messages`         | Направление, внешний ID и стадия обработки. Для удержанных сообщений проверить зависимость от действия. Для записи — контекст и подтверждение. |
| `message_links`                 | Какая реплика клиента соответствует сообщению оператора внутри конкретного обращения?                                                          |
| `operator_event_bindings`       | К какому обращению привязалось событие оператора при переиспользовании темы?                                                                   |
| `client_conversation_states`    | Ожидается ли следующий текст и не истёк ли контекст заявки?                                                                                    |
| `channel_connection_identities` | Принадлежит ли история этому боту, группе или сообществу? Секреты хранятся отдельно.                                                           |
| `inbound_events`                | Принято ли внешнее событие, можно ли обработать его сейчас, есть ли карантин?                                                                  |
| `inbound_event_cursors`         | С какой позиции продолжить опрос источника?                                                                                                    |
| `processed_events`              | Обработано ли событие ранее?                                                                                                                   |
| `operator_actions`              | Какая операция в теме выполнялась? `outcome_unknown` является статусом действия.                                                               |
| `deliveries`                    | Для какого диалога подготовлен ответ? Уникален `idempotency_key`. При `failed` отдельно проверить флаг `outcome_unknown`.                      |
| `usage_events`                  | Что и когда произошло? Для отчёта выбирается подмножество типов.                                                                               |
| `remembered_admin_sessions`     | Какие запомненные входы ещё действуют?                                                                                                         |

## От таблиц к проверке

- Повторить один вход и проверить отсутствие второго ответа. См. [`SqliteInboundEventsTest.java`](../../backend/src/test/java/com/inboxpoint/persistence/SqliteInboundEventsTest.java), [`SqliteDeliveryQueueTest.java`](../../backend/src/test/java/com/inboxpoint/persistence/SqliteDeliveryQueueTest.java).
- Воспроизвести рестарт между внешним вызовом и подтверждением. См. [`SqliteStartupRecoveryTest.java`](../../backend/src/test/java/com/inboxpoint/persistence/SqliteStartupRecoveryTest.java).
- При изменении идентичности проверить историю по [`SqliteChannelIdentityTest.java`](../../backend/src/test/java/com/inboxpoint/persistence/SqliteChannelIdentityTest.java). При изменении схемы — по [`SqliteSchemaTest.java`](../../backend/src/test/java/com/inboxpoint/persistence/SqliteSchemaTest.java).
- Файлы контента, конфигурацию и границы снимка смотреть в [карте хранения](../architecture/database.md).
