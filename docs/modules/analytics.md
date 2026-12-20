# Аналитика использования

Аналитика считает новые обращения и выборы в меню. Клик по «Записаться» не свидетельствует о полученной заявке или подтверждённом месте. Число реплик также нельзя подставлять в число обращений.

## Источник и период

[`SqliteClientMenu.java`](../../backend/src/main/java/com/inboxpoint/persistence/SqliteClientMenu.java) записывает действия в `usage_events`. В [`SqliteUsageAnalytics.java#report`](../../backend/src/main/java/com/inboxpoint/persistence/SqliteUsageAnalytics.java) используются `menu_action` и `new_request`. Запрос читает агрегаты в рамках одной транзакции. Начало периода — полночь UTC за N−1 дней до даты наблюдения. Правая граница — `observedAt`, обе границы включены. День без событий имеет нулевые значения.

[`UsageAnalyticsController.java`](../../backend/src/main/java/com/inboxpoint/operations/UsageAnalyticsController.java) проверяет параметры `period` и `channel`. Без фильтров берутся 30 дней и все каналы. [`use-analytics.ts`](../../frontend/src/pages/analytics/model/use-analytics.ts) управляет текущим набором фильтров. Время `lastRequestAt` относится к обращению выбранного периода. Подпись и график меняются на [экране отчёта](../screens/analytics.md).

## Если расходятся числа

Сначала сверить UTC, фильтры, тип события и один и тот же момент наблюдения. Затем сравнить summary, разбивку по каналам и дневные суммы. Для действий по кнопкам проверить устойчивый ключ и подпись. Повторить одно событие дважды на фикстуре. При добавлении события проверить и путь записи, и SQL-фильтр.

Тесты — [`UsageAnalyticsEndpointTest.java`](../../backend/src/test/java/com/inboxpoint/operations/UsageAnalyticsEndpointTest.java), [`analytics-context.test.tsx`](../../tests/frontend/pages/analytics-context.test.tsx), [`analytics-activity.test.tsx`](../../tests/frontend/pages/analytics-activity.test.tsx) и [`analytics.spec.ts`](../../tests/e2e/workflows/analytics.spec.ts).
