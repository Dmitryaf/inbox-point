# Путь входящего сообщения

**Старт.** Обновление от Telegram или сообщества VK. **Результат.** Клиент получает ответ меню, приглашение ввести текст или обращение передаётся человеку. Событие может оказаться повтором либо требовать отдельной обработки.

```mermaid
sequenceDiagram
    participant P as Канал
    participant A as Адаптер
    participant S as SQLite
    participant M as Меню
    participant O as Рабочая группа
    P->>A: Пачка и позиция
    A->>S: Зафиксировать входящие и курсор
    A->>S: Прочитать событие и состояние диалога
    A->>M: Текст, действие, стадия
    alt Выбран справочный ответ
        M-->>A: Ответ и кнопки
        A-->>P: Информация
    else Запрошен ввод
        M-->>A: Вопрос и контекст
        A->>S: Сохранить ожидание
        A-->>P: Приглашение ввести текст
    else Нужен оператор
        A->>S: Связать текст с обращением и действием
        A->>O: Передать в соответствующую тему
        A->>S: Зафиксировать результат
    end
```

Схема показывает успешные ветки. Если тема недоступна, смотреть [веб-очередь](../modules/operator-inbox.md). Для зависшего события разделить три факта — зафиксирован вход, принято бизнес-решение, подтверждён внешний эффект. Курсора недостаточно для последнего вывода.

**Точки чтения.** [`TelegramTextHandoff.java#processNext`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/telegram/TelegramTextHandoff.java) или [`VkLongPoll.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/vk/VkLongPoll.java) → [`ClientMenu.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ClientMenu.java) → [`SqliteClientMenu.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteClientMenu.java) и [`SqliteTextHandoff.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteTextHandoff.java). Для VK различать структурированное действие и произвольный текст с тем же названием. При ожидаемом ответе пользователь может ввести текст, совпадающий с подписью кнопки.

**Проверка.** Сравнить первую реплику, явную справочную кнопку, повтор события, активный диалог и [новое обращение после закрытия](request-lifecycle.md). [`SqliteInboundEventsTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/persistence/SqliteInboundEventsTest.java), [`ClientMenuTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/content/ClientMenuTest.java), [`VkLongPollTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/vk/VkLongPollTest.java).
