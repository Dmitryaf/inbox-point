# Сервер · Java 25 и Spring Boot

Точка входа [`InboxPointApplication.java#main`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/InboxPointApplication.java). Служебные команды обработаны до старта Spring. Один и тот же JAR может запустить HTTP-сервис, проверить здоровье либо восстановить снимок. Точка входа CLI не означает запуск второго обработчика каналов.

## Владельцы решений

| Пакет | Где начинаются изменения |
|---|---|
| `admin` | [`AdminAccess.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/admin/AdminAccess.java) проверяет административные запросы. [`FrontendController.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/admin/FrontendController.java) отдаёт интерфейс. |
| `content` | [`ContentEditor.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ContentEditor.java) отвечает за версию документа. [`ClientMenu.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ClientMenu.java) выбирает ответ по действию и состоянию. [`ClassNavigation.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ClassNavigation.java) строит путь занятия. |
| `handoff` | [`OperatorHandoff.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/handoff/OperatorHandoff.java) задаёт контракт передачи и отражения текста. [`ClientMessages.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/handoff/ClientMessages.java) содержит общие клиентские формулировки. |
| `operations` | HTTP-команды, диагностика и [`ChannelRuntime.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/operations/ChannelRuntime.java). Ищите также изменения фоновой работы, даже если исходный симптом виден в браузере. |
| `telegram` | [`TelegramTextHandoff.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/telegram/TelegramTextHandoff.java) обслуживает обе стороны Telegram и рабочую группу для VK. |
| `vk` | [`VkTextHandoff.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/vk/VkTextHandoff.java) связывает источник VK с общим состоянием и операторской поверхностью. |
| `persistence` | [`SqliteTextHandoff.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteTextHandoff.java) координирует переходы и устойчивые ключи. Для узких операций есть отдельные реализации, см. [модель](../reference/data-model.md). |

## Три жизненных цикла

1. **HTTP.** Запрос попадает в контроллер. Административные маршруты проходят проверку сессии и источника запроса. Для чтения собранный снимок может отличаться от состояния на момент команды. Проверять версию и допустимость перехода нужно на сервере.
2. **Worker.** [`ChannelRuntime.java#run`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/operations/ChannelRuntime.java) открывает хранилище, применяет политику хранения, читает настройки и начинает фоновые циклы. Последнее наблюдение хранится в памяти. После сбоя в БД остаются принятые события и незавершённые намерения.
3. **Внешний эффект.** Успешный HTTP-вызов провайдеру и подтверждение в SQLite разделены. Если процесс остановился между ними, сначала смотреть [восстановление](../flows/delivery-recovery.md). Нельзя считать отсутствие локального подтверждения доказательством отказа.

Для проверки границ см. [`ChannelLifecycleTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/operations/ChannelLifecycleTest.java), [`SqliteStartupRecoveryTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/persistence/SqliteStartupRecoveryTest.java) и [HTTP-контракты](../reference/api.md).
