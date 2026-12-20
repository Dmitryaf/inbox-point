# Интеграции

| Сторона                            | Вход                                                     | Выход и идентичность                                                                                       |
| ---------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [Telegram](../modules/telegram.md) | Опрос бота, клиентские и операторские сообщения, нажатия | Bot API отправляет в диалог или конкретную тему. Бот и форум-группа образуют пару.                         |
| [VK](../modules/vk.md)             | События сообщества и действия меню                       | Клиент остаётся в VK. Обращение поступает сотруднику через Telegram. Идентичность задаёт сообщество.       |
| Владелец                           | [Панель](frontend.md) через HTTP                         | Сервер проверяет сессию и параметры команды. Внешние ключи нужны только для технического пути подключения. |

## Где искать расхождения

- При повторном событии проверить ключ источника, курсор и запись принятого события в [`SqliteInboundEvents.java`](../../backend/src/main/java/com/inboxpoint/persistence/SqliteInboundEvents.java). Для VK проверить обновление позиции в [`VkLongPoll.java`](../../backend/src/main/java/com/inboxpoint/vk/VkLongPoll.java).
- Если изменился текст или смысл кнопки на обеих платформах, идти через [`ClientMenu.java`](../../backend/src/main/java/com/inboxpoint/content/ClientMenu.java) и [`ClientMessages.java`](../../backend/src/main/java/com/inboxpoint/handoff/ClientMessages.java). Если расходится разметка, сравнить [`TelegramClientMenu.java`](../../backend/src/main/java/com/inboxpoint/telegram/TelegramClientMenu.java) и [`VkApiClient.java`](../../backend/src/main/java/com/inboxpoint/vk/VkApiClient.java).
- Если вопрос появился в Telegram, а клиент не видит ответа, идти по [ответу оператора](../flows/operator-reply.md). Идентификаторы сообщения и темы имеют разные области действия.
- При отказе подключения проверить ожидаемость и историческую привязку через [`SqliteChannelIdentity.java`](../../backend/src/main/java/com/inboxpoint/persistence/SqliteChannelIdentity.java). Смена секрета не разрешает перенос старых разговоров другому получателю.

Прокси Telegram задаётся отдельно. Проверки — [`TelegramProxyTest.java`](../../backend/src/test/java/com/inboxpoint/telegram/TelegramProxyTest.java) и [`ChannelLifecycleTest.java#onlyTelegramUsesTheConfiguredProxy`](../../backend/src/test/java/com/inboxpoint/operations/ChannelLifecycleTest.java). При локальной разработке использовать имитаторы и синтетические данные.
