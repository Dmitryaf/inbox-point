# Каналы · /setup

[`SetupPage.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/pages/setup/ui/SetupPage.tsx) показывает данные подключения. Сотрудник сверяет готовность и результат через [`SetupGuide.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/entities/setup/ui/SetupGuide.tsx). Владелец подключения открывает технические поля. Разделение инструкций само по себе не вводит серверных ролей.

## Последовательность

1. [`TelegramSetupCard.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/features/setup-telegram/ui/TelegramSetupCard.tsx) выводит состояние бота и группы. При локальной настройке проверить токен, найти группу с темами, выбрать её и явно подключить. Смена токена инвалидирует найденные группы и старые ошибки.
2. [`VkSetupCard.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/features/setup-vk/ui/VkSetupCard.tsx) доступна после Telegram. Проверить ссылку на сообщество, доступ к сообщениям и настройку Long Poll. После смены ключа или сообщества старая ошибка больше не описывает текущий ввод.
3. [`use-setup-command.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/features/channel-setup/model/use-setup-command.ts) отделяет текущую попытку от позднего результата. Для 401 важна смена сессии. При подтверждении обновить статус. При отказе сохранить остальные введённые данные в форме.

## Варианты состояния

Настройки, переданные сервером, управляются владельцем установки. Если подключение ожидается, но настройки потеряны, сверить [идентичность](../OPERATIONS.md) перед подключением. При штатном отключении сначала отключают VK. Подключение может быть настроено, но опрос недоступен. Для этого смотреть [мониторинг](operations.md).

Сервер — [`ChannelSetupController.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/operations/ChannelSetupController.java), [`ChannelRuntime.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/operations/ChannelRuntime.java), [`ChannelSettings.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/operations/ChannelSettings.java). Проверить [`setup-lifetime.test.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/frontend/pages/setup-lifetime.test.tsx), [`setup-discovery.test.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/frontend/pages/setup-discovery.test.tsx), [`setup-status.test.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/frontend/pages/setup-status.test.tsx), [`setup.spec.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/e2e/workflows/setup.spec.ts). Не подставлять действующие ключи в тестовые сценарии.
