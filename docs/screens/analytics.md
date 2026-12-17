# Аналитика · /analytics

Откройте [`AnalyticsPage.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/pages/analytics/ui/AnalyticsPage.tsx). Выберите период 7, 30 или 90 дней и канал. [`analytics-api.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/common/entities/analytics/api/analytics-api.ts) читает отчёт. Кнопки фильтров и цифры должны описывать один запрос.

- [`AnalyticsOverview.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/analytics-overview/ui/AnalyticsOverview.tsx) показывает границы периода и последнее обращение в UTC. Для всех каналов есть разбивка. Число переходов к вопросу получается из действий `handoff` и `new_question`.
- [`AnalyticsActivity.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/analytics-overview/ui/AnalyticsActivity.tsx) строит две серии по дням. Для максимума 1 на оси только 0 и 1. Для остальных значений средняя целая отметка позиционируется по её реальной доле. Проверить точные значения в раскрываемой таблице.
- Различать загрузку, ошибку с повтором, нулевой отчёт и отсутствие действий меню при наличии обращений. Если число обращений положительное, а время недоступно, не объявлять период пустым.

Источник агрегатов и границы периода — [модуль аналитики](../modules/analytics.md). Проверить [`analytics.test.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/frontend/pages/analytics.test.tsx), [`analytics-activity.test.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/frontend/pages/analytics-activity.test.tsx) и [`analytics.spec.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/e2e/analytics.spec.ts). При изменении фильтров сравнить результат быстрых переключений и одной явной загрузки с теми же параметрами.
