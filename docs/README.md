# Inbox Point · карта разработки

Проверяйте поведение на изолированной SQLite с имитаторами каналов. В примерах используйте синтетические сообщения.

| Сценарий | Реализация | Проверка |
| --- | --- | --- |
| Ответ оператора | [Окно диалога](../frontend/src/widgets/operator-inbox/ui/OperatorConversation.tsx) | [Отправка ответа](../tests/frontend/pages/operations-inbox-reply.test.tsx) |
| Повторная доставка | [Очередь и подтверждения](../backend/src/main/java/com/inboxpoint/persistence/SqliteTextHandoff.java) | [Состояния очереди](../backend/src/test/java/com/inboxpoint/persistence/SqliteDeliveryQueueTest.java) |
| Готовность каналов | [Состояние worker](../backend/src/main/java/com/inboxpoint/operations/ChannelRuntime.java) | [Жизненный цикл](../backend/src/test/java/com/inboxpoint/operations/ChannelLifecycleTest.java) |

## Диагностика

[Контроллер](../backend/src/main/java/com/inboxpoint/operations/HealthController.java) отвечает на два разных вопроса. `GET /health` подтверждает доступность процесса. `GET /ready` возвращает 200 или 503 по состоянию каналов и очередей. При пустой очереди проверьте также исходы операторских действий. До подтверждения результата повторная отправка может создать дубль.

При изменении хранения сопоставьте [схему SQLite](../backend/src/main/resources/db/sqlite/schema-v17.sql), переход состояния и результат после перезапуска. Для изменений интерфейса проверьте [повторное действие](../tests/frontend/pages/operations-inbox-retry.test.tsx) и [смену выбранного обращения](../tests/frontend/pages/operations-inbox-selection.test.tsx).

[План приёмки сервиса](../openspec/changes/verify-service-readiness/tasks.md) · [Сценарии](../openspec/changes/verify-service-readiness/specs/service-readiness/spec.md) · [Инженерные решения](../openspec/changes/verify-service-readiness/design.md)

## Справочник

[Карта модулей, сценариев и экранов](PROJECT_MAP.md) · [HTTP](reference/api.md) · [SQLite](reference/data-model.md)

В корне приложения выполните `node docs/tools/check.mjs` и `node --test docs/tools/check.test.mjs`. Нужен Node.js 24.
