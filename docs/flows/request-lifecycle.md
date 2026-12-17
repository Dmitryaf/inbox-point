# Жизненный цикл обращения

Ниже — состояние диалога с точки зрения клиента. В `support_requests.status` допустимы только `active` и `closed`. Ожидание ввода имеет отдельное хранение и может существовать в контексте уже активного разговора.

```mermaid
stateDiagram-v2
    [*] --> First
    First --> Active: первый свободный текст
    First --> Waiting: вопрос или заявка
    Waiting --> Active: принят ответ
    Active --> Active: продолжение разговора
    Active --> Closed: закрытие
    Closed --> Waiting: явное начало следующего обращения
    Closed --> Active: допустимый reopen
    Closed --> Closed: произвольный текст без нового намерения
```

[Продуктовые правила](../PRODUCT.md) задают условия нового обращения. [`SqliteClientMenu.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteClientMenu.java) определяет стадию по истории и записи `client_conversation_states`. Ожидание действительно два часа. При отмене или истечении вернуться к состоянию по истории. Закрытое обращение само не возобновляется от произвольной реплики.

## Тема и поколение

Новый request может использовать прежнюю тему этого же клиента. Команда `/reopen` относится к последнему ошибочно закрытому request при отсутствии следующего. Новый request и возврат старого требуют разных проверок связей. При недоступной теме замена допустима после установления её потери. Исход создания может остаться неизвестным.

**Сбой.** Если внешний переход темы не завершился однозначно, сохранить связь действия с исходным request. Удержанный ответ нельзя автоматически отправлять от имени следующего поколения. См. [передачу человеку](../modules/handoff.md) и [разрешение](delivery-recovery.md).

**Проверка.** [`TelegramTextHandoffTest.java#createsANewGenerationOnlyAfterIntakeAndReplacesTheOldTopicOnlyIfItIsMissing`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/telegram/TelegramTextHandoffTest.java), [`TelegramTextHandoffTest.java#aLateReplyRemainsBoundToItsClosedRequestWhenTheTopicWasReused`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/telegram/TelegramTextHandoffTest.java).
