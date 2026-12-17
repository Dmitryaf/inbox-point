# Мониторинг · /ops

Оператор выясняет причину задержки, разбирает инцидент или отвечает через резервную переписку. Вход — [`OperationsDashboardPage.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/pages/operations-dashboard/ui/OperationsDashboardPage.tsx).

| Что видно | Владелец и поведение |
|---|---|
| Сводка и переходы | [`OperationsNavigation.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/operations-overview/ui/OperationsNavigation.tsx) показывает каналы при наличии очереди обращений и ведёт к доступным категориям. Для общего числа проблем используется серверный счётчик. |
| Карточки решений | [`OperationsOverview.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/operations-overview/ui/OperationsOverview.tsx) и [`OperationsAttentionPanel.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/operations-overview/ui/OperationsAttentionPanel.tsx) выводят подробности. Независимые команды выполняются с подтверждением. |
| Обращения | [`OperatorInbox.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/operator-inbox/ui/OperatorInbox.tsx) читает список и выбранный диалог отдельно. Пустое состояние появляется после успешного чтения. |
| Управление | [`MessageFlowControl.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/message-flow-control/ui/MessageFlowControl.tsx) разделяет приём новых обращений и исходящую доставку. |

[`use-operations-dashboard.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/pages/operations-dashboard/model/use-operations-dashboard.ts) обновляет статус, управление и переписку каждые 30 секунд и по явному запросу. Ошибка чтения статуса скрывает решения и управление до свежего ответа. Остаются время предыдущих данных и повтор проверки. Возможность ответить определяется чтением самого обращения.

**Регрессия.** Проверить 200 → 503 → 200 именно для `/api/ops/status`. Во время сбоя обе кнопки спорной доставки отсутствуют, POST не уходит. После восстановления видна актуальная карточка. Эта последовательность проверяется в [`operations-read.test.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/frontend/pages/operations-read.test.tsx). Начальная ошибка и повтор чтения — [`design-direction.spec.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/e2e/design-direction.spec.ts). Опрос и ручные решения — [`operations.spec.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/e2e/workflows/operations.spec.ts). Отличать от [503 на проверке готовности](../modules/monitoring.md), когда сводка по-прежнему читается.
