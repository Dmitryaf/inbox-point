# Восстановление после сбоя доставки

Начальная точка — свежий [статус](../modules/monitoring.md). Перед решением сверить тип операции, адресата, канал, время и видимый результат на стороне получателя. Время ожидания не доказывает недоставку.

| Объект                               | Как отличить                                                                   | Допустимый путь                                                                                                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Ответ клиенту, однозначная ошибка    | `deliveries`, `retryAllowed = true`                                            | После устранения причины явный `POST /api/ops/deliveries/{id}/retry`.                                                                                                    |
| Ответ клиенту, исход неизвестен      | `outcomeUnknown = true`                                                        | После сверки `POST /api/ops/deliveries/{id}/resolve`. `received` завершает без отправки. `not_received` снова ставит ответ в очередь.                                    |
| Передача в тему или зеркальная копия | `operatorRelays.incidents`, тип `relay_message` либо `mirror_operator_message` | Проверить тему операторов. Для разрешённого подтверждения получения используется `POST /api/ops/operator-actions/{id}/resolve`. Команды зависят от типа и `confirmable`. |
| Открытие, закрытие или возврат темы  | Действия над темой и удержанные сообщения                                      | Проверить фактическое состояние темы и доступные решения. `retry` для удержанной операции отличается от повтора доставки клиенту.                                        |
| Карантин входящего события           | `inboundEvents` и источник события                                             | Отдельная команда `POST /api/ops/inbound-events/{id}/resolve` с источником. Пропуск исключает обработку события, его нельзя выбирать автоматически.                      |

## Действия в группе

Матрица интерфейса — [`OperatorRelayIncidentActions.tsx`](../../frontend/src/widgets/operations-overview/ui/OperatorRelayIncidentActions.tsx) и [`operator-action-presentation.ts`](../../frontend/common/entities/operations/lib/operator-action-presentation.ts). Сверяйте конкретную часть сообщения (`sequence + 1`), тему и обращение. В одной теме могут сменяться обращения.

- `relay_message` передаёт реплику клиента. `mirror_operator_message` отражает ответ сотрудника из VK. При `confirmable` и найденной части доступно `received`. Кнопка подтверждает наличие в Telegram. Для копии из VK кнопки повторной отправки клиенту здесь нет.
- `use_web` предлагается для `open_request` или `relay_message`, а также для неудачного либо подтверждённо несостоявшегося переоткрытия с удержанными ответами. Это переход к работе через приложение.
- Для `close_request` и `reopen_request` со статусом `outcome_unknown` выбрать `completed` либо `not_completed` согласно фактическому состоянию. Повтор открытия через `retry` возможен при `failed` или `abandoned` и положительном `heldReplyCount`. Решение проверяется повторно на сервере. Событие Telegram также может снять неопределённость через [`SqliteTextHandoff.java#observeTopicTransition`](../../backend/src/main/java/com/inboxpoint/persistence/SqliteTextHandoff.java).

Для **клиентской доставки** `not_received` идёт в [`SqliteTextHandoff.java#confirmDeliveryNotReceived`](../../backend/src/main/java/com/inboxpoint/persistence/SqliteTextHandoff.java), возвращает запись в `pending` через [`SqliteDeliveryQueue.java#retryFailed`](../../backend/src/main/java/com/inboxpoint/persistence/SqliteDeliveryQueue.java) с проверкой флага неизвестного исхода. Ответ `queued: true` ещё не доказывает отправку.

Если исход подтвердить невозможно, оставить инцидент открытым. Ручное решение требует полномочий оператора. При конфликте обновить сводку и заново оценить ситуацию. Не повторять команду вслепую. Проверить новую запись состояния, отсутствие дубликата, соседние события и `/ready`. Другие инциденты могут продолжать блокировать готовность.

**Где менять.** [`IncidentController.java#resolveOperator`](../../backend/src/main/java/com/inboxpoint/operations/IncidentController.java) выбирает серверную операцию. [`use-operations-actions.ts`](../../frontend/src/features/operations-control/model/use-operations-actions.ts) формирует подтверждения. [`operations-commands.test.tsx`](../../tests/frontend/pages/operations-commands.test.tsx) и [`operations-incidents.test.tsx`](../../tests/frontend/pages/operations-incidents.test.tsx) фиксируют различия действий. Для повторов см. [очередь](../modules/delivery.md).
