# VK · сообщения сообщества

Клиент остаётся в VK. Сотрудник работает в Telegram или в резервной очереди. Ответ, уже отправленный вручную от сообщества, может потребовать копии для сотрудников. Второе сообщение клиенту при этом не нужно.

## Приём и восстановление

[`VkLongPoll.java#poll`](../../backend/src/main/java/com/inboxpoint/vk/VkLongPoll.java) читает сохранённую позицию, запрашивает пачку и передаёт события с новой позицией в [`SqliteTextHandoff.java#saveUpdates`](../../backend/src/main/java/com/inboxpoint/persistence/SqliteTextHandoff.java). Обработчик проверяет принадлежность события сообществу. Смысл `failed` в ответе Long Poll отделён от результата доставки ответа.

| Код в [`VkLongPoll.java#recover`](../../backend/src/main/java/com/inboxpoint/vk/VkLongPoll.java) | Что делает реализация                                                                                       |
| ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| 1                                                                                                | Сохраняет предоставленную замену курсора, помечает истечение истории. Без нового курсора возвращает ошибку. |
| 2                                                                                                | Заново открывает сервер для получения ключа. Курсор не сбрасывается принудительно.                          |
| 3                                                                                                | Получает новый сервер и его начальную позицию, отмечает истечение истории.                                  |

Не обещать чтение недоступной части истории после замены позиции. При повторе события проверять обработанные ID и сохранённую позицию независимо.

## Куда идёт ответ

[`VkTextHandoff.java`](../../backend/src/main/java/com/inboxpoint/vk/VkTextHandoff.java) связывает события с обращением и операторской поверхностью. [`VkApiClient.java`](../../backend/src/main/java/com/inboxpoint/vk/VkApiClient.java) отвечает за вызовы VK. Изменения payload проверять вместе с [`ClientMenu.java#resolveVk`](../../backend/src/main/java/com/inboxpoint/content/ClientMenu.java). Прокси Telegram сюда не переносится.

Сверить [`VkLongPollTest.java`](../../backend/src/test/java/com/inboxpoint/vk/VkLongPollTest.java), [`VkTelegramBridgeTest.java#repliesToTheVkCustomerAndMirrorsManualRepliesWithoutEchoingThem`](../../backend/src/test/java/com/inboxpoint/telegram/VkTelegramBridgeTest.java) и [путь ответа](../flows/operator-reply.md). Для подключения нужен уже работающий Telegram, см. [настройку](../screens/setup.md).

Если при передаче ручного ответа сотрудника из VK тема Telegram недоступна, проверьте отдельное действие замены и его привязку к прежней теме. После подтверждения новой темы история клиента восстанавливается по сообщениям. Повтор продолжает с неподтверждённой части. Зеркальная копия ответа отправляется после восстановления истории. При неизвестном результате создания новая попытка не запускается автоматически.

Эту границу проверяют [продолжение после перезапуска](../../backend/src/test/java/com/inboxpoint/telegram/VkTelegramBridgeTest.java) и сценарий [неопределённого открытия темы](../flows/delivery-recovery.md).
