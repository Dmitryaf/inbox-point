# Готовность сервиса и диагностика

**Задача.** Установить, на каком участке остановилась работа. Начинайте с наблюдения, которое нужно объяснить. Проверка процесса, готовность и чтение сводки имеют разные контракты.

| Наблюдение | Где принимается решение | Что проверить |
|---|---|---|
| `GET /health` → 200 | [`HealthController.java#health`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/operations/HealthController.java) | Доступен HTTP-процесс. Проверка не обращается к провайдерам. |
| `GET /ready` → 503 | [`HealthController.java#ready`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/operations/HealthController.java) → [`ChannelRuntime.java#ready`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/operations/ChannelRuntime.java) | Последний цикл worker, валидность состояния очередей, каждый ожидаемый канал. Тело даёт только общий итог. |
| `GET /api/ops/status` → 200 | [`OperationsStatusController.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/operations/OperationsStatusController.java) → [`SqliteOperations.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteOperations.java) | В авторизованной сводке смотреть поля ниже. Чтение может пройти и при `/ready` → 503. |
| Не прочитан сам статус | [Экран операций](../screens/operations.md) | Разделить отказ сети, 401 и серверный 503. В [`OperationsStatusController.java#status`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/operations/OperationsStatusController.java) при `SQLException` или `IOException` проверить чтение снимка и состояния управления. Старая сводка не даёт основания для команды. |

## От симптома к причине

1. Сравнить `observedAt`, `deliveries.worker.lastCycleAt` и время последних успешных опросов. В [`ChannelRuntime.java#ready`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/operations/ChannelRuntime.java) worker без цикла или с циклом старше пяти минут блокирует готовность. Для ожидаемого канала нужны запуск, отсутствие ошибки и свежий опрос. Пока первого успеха нет, окно в 120 секунд считается от старта.
2. Если оба канала `running` и `deliveries.pending = 0`, открыть [`SqliteTextHandoff.java#queuesReady`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteTextHandoff.java). SQL проверяет также карантин входящих, неопределённые операторские действия, проблемное переоткрытие с удержанными сообщениями и активные веб-обращения, которые ещё предстоит вернуть операторам. Проверьте `operatorRelays`, `inboundEvents` и `operatorInbox`. Для исходящих доставок учитываются ошибки и ожидание свыше пяти минут, когда отправка не приостановлена.
3. Поле `queuesReady` обновляется фоновым циклом. Сбой цикла тоже может опустить готовность. Сводка и проверка готовности вычисляются отдельно, поэтому сравнивайте близкие по времени наблюдения.
4. Уточнить тип и ID инцидента. [Ручная проверка](../flows/delivery-recovery.md) зависит от стороны, на которой мог произойти эффект. Состояние очереди и счётчик неопределённых действий — разные величины.

**Пример.** Если `operatorRelays.uncertain = 2`, а `deliveries.failed = 0`, проверьте `operator_actions.status = 'outcome_unknown'`. Сообщение могло дойти в тему. Рестарт не докажет получение. Изменять SQL-предикат для устранения сигнала опасно.

## Границы изменений

При добавлении состояния сверить SQL, сборку сводки, представление в React и правила [эксплуатации](../OPERATIONS.md). [`HealthEndpointTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/operations/HealthEndpointTest.java) проверяет контракт процесса. [`ChannelLifecycleTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/operations/ChannelLifecycleTest.java) проверяет жизненный цикл каналов. [`operations-read.test.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/frontend/pages/operations-read.test.tsx) проверяет недоступность команд на старых данных. Сценарий с двумя неопределёнными передачами и его проверка закреплены в [READY-1](../../openspec/changes/verify-service-readiness/tasks.md).
