# Карта HTTP-контрактов

Методы и пути сверяются с аннотациями Spring. Здесь описаны назначение и критичные поля. Полный состав ответа смотреть в контроллере и клиенте. Параметры в фигурных скобках принадлежат пути. Все маршруты управления требуют проверки доступа. Вход и проверка сессии имеют отдельные правила.

## Процесс и доступ

[`HealthController.java`](../../backend/src/main/java/com/inboxpoint/operations/HealthController.java), [`AdminSessionController.java`](../../backend/src/main/java/com/inboxpoint/admin/AdminSessionController.java), [`session-api.ts`](../../frontend/common/features/admin-auth/api/session-api.ts). Правила доступа — [сессия](../modules/authentication.md).

| Запрос                                | Что означает                                                                  |
| ------------------------------------- | ----------------------------------------------------------------------------- |
| `GET /health`                         | Доступность процесса.                                                         |
| `GET /ready`                          | Готовность обработки. При 503 читать [диагностику](../modules/monitoring.md). |
| `GET /api/admin/session`              | Состояние входа.                                                              |
| `POST /api/admin/login`               | `password` и необязательный `rememberDevice`. Успех устанавливает cookie.     |
| `POST /api/admin/logout`              | Завершение текущего сеанса.                                                   |
| `POST /api/admin/sessions/revoke-all` | Отзыв всех сеансов.                                                           |

## Документ и ревизии

[`ContentManagementController.java`](../../backend/src/main/java/com/inboxpoint/content/ContentManagementController.java) и [`content-api.ts`](../../frontend/common/entities/content/api/content-api.ts). Для записи обязательно сверить [конкурирующие изменения](../flows/content-publishing.md).

| Запрос                                       | Данные                                     |
| -------------------------------------------- | ------------------------------------------ |
| `GET /api/manage/content`                    | `content` и `version`.                     |
| `POST /api/manage/content`                   | Весь `content` и исходная `version`.       |
| `GET /api/manage/content/history`            | Список `history` с метаданными.            |
| `GET /api/manage/content/history/{revision}` | Снимок для просмотра выбранного номера.    |
| `POST /api/manage/content/restore`           | `revision` из истории и текущая `version`. |

## Подключение

[`ChannelSetupController.java`](../../backend/src/main/java/com/inboxpoint/operations/ChannelSetupController.java) и [`setup-api.ts`](../../frontend/common/entities/setup/api/setup-api.ts). Условия и обработка ошибок — [Каналы](../screens/setup.md). В документации и журналах использовать только имена полей.

| Запрос                              | Назначение                                                    |
| ----------------------------------- | ------------------------------------------------------------- |
| `GET /api/setup/status`             | Состояние Telegram и вложенное `vk`.                          |
| `POST /api/setup/telegram/discover` | `botToken` для поиска групп.                                  |
| `POST /api/setup/telegram/connect`  | `botToken` и числовой `operatorChatId`.                       |
| `POST /api/setup/vk/connect`        | `accessToken` и `community`. До Telegram возвращает конфликт. |
| `DELETE /api/setup/vk`              | Отключение сообщества.                                        |
| `DELETE /api/setup/telegram`        | Отключение бота после VK.                                     |

## Наблюдение и управление

[`OperationsStatusController.java`](../../backend/src/main/java/com/inboxpoint/operations/OperationsStatusController.java), [`UsageAnalyticsController.java`](../../backend/src/main/java/com/inboxpoint/operations/UsageAnalyticsController.java), [`ServiceControlController.java`](../../backend/src/main/java/com/inboxpoint/operations/ServiceControlController.java), [`service-control-api.ts`](../../frontend/common/entities/service-control/api/service-control-api.ts).

| Запрос                                          | Назначение                                                                         |
| ----------------------------------------------- | ---------------------------------------------------------------------------------- |
| `GET /api/analytics`                            | `period` из 7d, 30d, 90d и `channel` из all, telegram, vk.                         |
| `GET /api/ops/status`                           | Текущая сводка, включая состояния и списки инцидентов.                             |
| `GET /api/ops/usage-metrics`                    | Отдельная эксплуатационная статистика событий.                                     |
| `GET /api/ops/service-control`                  | Состояние приёма и отправки.                                                       |
| `POST /api/ops/service-control/{target}/pause`  | Для telegram и vk приостанавливает новый приём, для delivery — исходящую доставку. |
| `POST /api/ops/service-control/{target}/resume` | Снимает выбранную паузу.                                                           |

## Инциденты и резервная переписка

[`IncidentController.java`](../../backend/src/main/java/com/inboxpoint/operations/IncidentController.java), [`OperatorInboxController.java`](../../backend/src/main/java/com/inboxpoint/operations/OperatorInboxController.java), [`operations-api.ts`](../../frontend/common/entities/operations/api/operations-api.ts). Перед командой установить сторону эффекта и прочитать [матрицу решений](../flows/delivery-recovery.md).

| Запрос                                             | Назначение                                                                       |
| -------------------------------------------------- | -------------------------------------------------------------------------------- |
| `POST /api/ops/deliveries/{id}/retry`              | Повтор допустимой неуспешной доставки.                                           |
| `POST /api/ops/deliveries/{id}/resolve`            | `resolution` для спорной клиентской доставки.                                    |
| `POST /api/ops/operator-actions/{id}/resolve`      | `resolution` зависит от действия в группе.                                       |
| `POST /api/ops/inbound-events/{id}/resolve`        | `source` и `resolution` для входящего события.                                   |
| `GET /api/ops/inbox/requests`                      | Активные веб-обращения. Для следующей страницы передать `cursor`.                |
| `GET /api/ops/inbox/requests/{requestId}/messages` | История конкретного обращения, свой `cursor`.                                    |
| `POST /api/ops/inbox/requests/{requestId}/replies` | `text` до 4000 символов и `idempotencyKey`. Успех означает постановку в очередь. |
| `POST /api/ops/inbox/requests/{requestId}/close`   | Закрытие по ID обращения с `idempotencyKey`.                                     |

**Разбор отказа.** 400 — проверить вход, 401 — состояние сессии, 409 — перечитать целевой ресурс и оценить конфликт. При потере подтверждения команды отделить сбой транспорта от фактического результата. Повтор POST зависит от его контракта.
