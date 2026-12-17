# Ответы клиентам и версии

Владелец публикует единый документ с названием, меню, занятиями и настройками видимости. Черновик принадлежит [рабочей области браузера](../screens/manage.md). Опубликованный документ принадлежит серверу.

## Чтение и запись

| Участок | Решение |
|---|---|
| Форма | [`use-content-workspace.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/content-workspace/model/use-content-workspace.ts) собирает изменения разделов в один draft. [`editor-save.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/content-workspace/model/editor-save.ts) отправляет его копию вместе с исходной версией. |
| Валидация | [`ContentManagementController.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ContentManagementController.java) проверяет формат запроса. [`ContentFields.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ContentFields.java) и [`ContentClasses.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ContentClasses.java) проверяют допустимость содержимого и ссылки. |
| Фиксация | [`ContentEditor.java#save`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ContentEditor.java) сверяет версию, назначает идентификаторы разделов и сравнивает содержимое. [`ContentSettingsFile.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ContentSettingsFile.java) хранит документ и ревизии в одном JSON. |
| Ответ клиенту | [`ClientCatalog.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ClientCatalog.java) и [`ClientMenu.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ClientMenu.java) строят доступные ответы. Для расписания открыть [занятия](classes.md). |

Версия вычисляется по содержимому. Номер ревизии выбирает элемент истории. При реальном изменении новая ревизия ставится первой, остаётся максимум 20. Если разделы совпадают, запись не создаёт лишнюю ревизию. [`ContentEditor.java#restore`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ContentEditor.java) требует версию текущего документа, находит выбранный номер и убирает устаревшие ключевые слова, не относящиеся к группам.

## Проверить перед правкой

409 означает конкурирующую запись. Сохраняйте ввод пользователя. Ошибка чтения истории после успеха не является основанием для повторного POST. При изменении формата проверять старый файл, полный цикл сохранения и [восстановление](../flows/content-publishing.md). Тесты — [`ContentManagementEndpointTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/content/ContentManagementEndpointTest.java), [`save.test.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/frontend/widgets/content-workspace/save.test.tsx), [`restore.test.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/frontend/widgets/content-workspace/restore.test.tsx).
