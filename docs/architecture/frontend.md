# Веб-приложение · React и TypeScript

[`router.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/app/router.tsx) связывает страницу входа и защищённую часть с разделами из [`sections.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/entities/navigation/model/sections.ts). Для нового раздела нужно проверить также выдачу пути при прямой загрузке через [`FrontendController.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/admin/FrontendController.java) и переход после авторизации.

```mermaid
flowchart TD
  A[app · маршруты и провайдеры] --> P[pages · страницы]
  P --> W[widgets · рабочие области]
  W --> F[features · действия и состояние]
  F --> E[entities · предметные компоненты]
  E --> S[shared · общие элементы]
  W --> C[frontend/common · API и модели]
  F --> C
  E --> C
```

Направление импортов идёт вниз. Слой может пропустить промежуточный. Ограничения см. [`eslint.config.js`](https://github.com/Dmitryaf/inbox-point/blob/main/eslint.config.js). В `ui` лежат компоненты, в `model` — состояние и hooks, в `styles` — CSS Modules. Общие визуальные правила ищите в `frontend/src/app/styles/`.

| Данные | Кто отвечает | Что нельзя потерять |
|---|---|---|
| Сессия | [`SessionProvider.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/features/admin-auth/model/SessionProvider.tsx) и [`use-session-controller.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/features/admin-auth/model/use-session-controller.ts) | Смена поколения исключает поздний результат старого пользователя. |
| Серверный отчёт | [`use-analytics.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/pages/analytics/model/use-analytics.ts) | Выбранные канал и период принадлежат конкретному запросу. |
| Редактирование | [`use-content-workspace.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/content-workspace/model/use-content-workspace.ts) | Отдельный локальный черновик, последняя сохранённая копия и версия записи. |
| Диалог | [`use-operator-inbox.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/features/manage-operator-inbox/model/use-operator-inbox.ts) | Выбор, страницы, ключ повтора и текст по ID обращения. |
| Привязка каналов | [`use-setup-command.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/features/channel-setup/model/use-setup-command.ts) | Черновик секретов существует только внутри формы. Ошибка принадлежит проверенному вводу. |

Предпросмотр использует собственную реализацию клиентских ответов в TypeScript. При изменении меню сравнить [`client-preview.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/common/entities/content/lib/client-preview.ts) и серверный [`ClientMenu.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ClientMenu.java) на одной фикстуре. Проверить и реальное поведение сервера через [`ClientMenuTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/content/ClientMenuTest.java), и отображение через [`preview-contract.test.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/frontend/widgets/content-workspace/preview-contract.test.tsx).

Для ошибки навигации сначала локализуйте слой. Потеря фокуса после выбора версии относится к UI, исчезновение более позднего текста после сохранения — к модели документа, конфликт версии — к контракту [публикации](../flows/content-publishing.md).
