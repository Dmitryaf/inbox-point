# Доставка ответа клиенту

Граница модуля — зафиксированный ответ и его доставка в исходный диалог. Копия ответа в рабочей группе имеет собственный результат.

## Путь записи

- [`SqliteDeliveryQueue.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteDeliveryQueue.java) хранит намерение в `deliveries`, порядок отправки и устойчивый ключ. Порядок внутри разговора важен даже после перезапуска.
- [`SqliteTextHandoff.java#failDelivery`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteTextHandoff.java) различает однозначную ошибку и неизвестный результат. Неопределённость или исчерпание четырёх попыток переводит запись в `failed`. До предела повтор однозначной ошибки планируется через `next_attempt_at`.
- [`SqliteStartupRecovery.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteStartupRecovery.java) восстанавливает прерванные состояния. Начатый внешний вызов мог состояться. Для него автоматический повтор способен породить дубль.

На схеме `sending` — фаза внешнего вызова. В таблице `deliveries` при захвате остаётся `pending` с заполненным `attempt_started_at`. Это важно для диагностики прерывания.

```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> sending: захват
    sending --> sent: подтверждено
    sending --> pending: допустимый повтор
    sending --> failed: исчерпаны попытки или неизвестен результат
    failed --> sent: получение подтверждено
    failed --> pending: разрешён повтор
```

## Точка решения

У `deliveries` связка `status = failed` и `outcome_unknown = 1` обозначает неопределённость. В `operator_actions` это самостоятельный статус. В сводке `deliveries.uncertain` уже входит в `failed`. Число карточек ограничено размером выборки.

Перед правкой [`IncidentController.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/operations/IncidentController.java) сверить [`SqliteDeliveryQueue.java#retryFailed`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteDeliveryQueue.java) и [`SqliteDeliveryQueue.java#confirmUnknownReceived`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteDeliveryQueue.java). Они проверяют предыдущее состояние записи. Одноразовость решения должна обеспечиваться сервером, даже когда два оператора открыли один экран. [Сценарий восстановления](../flows/delivery-recovery.md).

## Проверить

[`SqliteDeliveryQueueTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/persistence/SqliteDeliveryQueueTest.java) покрывает порядок, повтор события, прерванную попытку, подтверждение и откат при ошибке создания связи. [`VkTelegramBridgeTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/telegram/VkTelegramBridgeTest.java) проверяет явный повтор для VK. Для изменения адресации обязательно проверить, куда доставлены сообщение и его операторская копия.
