# Ответы клиентам · /manage

Владелец меняет общий документ организации. [`ContentManagementPage.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/pages/content-management/ui/ContentManagementPage.tsx) открывает [`ContentWorkspace.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/content-workspace/ui/ContentWorkspace.tsx). Выбор режима и раздела принадлежит [`EditorPanels.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/content-workspace/ui/EditorPanels.tsx), навигация и фокус — [`use-editor-navigation.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/content-workspace/model/use-editor-navigation.ts).

| Задача | Путь пользователя | Связь с кодом |
|---|---|---|
| Изменить время или набор | Занятия → направление → группа | [Редактор группы](../modules/classes.md). На ширине от 1100 px доступен просмотр рядом. |
| Изменить цены и адрес | Информация или кнопка в режиме предпросмотра | [`ContentPreview.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/content-workspace/ui/ContentPreview.tsx) изменяет общий черновик. Отдельной отправки в канал нет. |
| Вернуться к FAQ или своей кнопке | Из ответа открыть форму, изменить и вернуться | [`preview-position.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/content-workspace/model/preview-position.ts) сохраняет путь, для собственной кнопки использует ID. При исчезновении цели предусмотрен возврат к меню. |
| Восстановить документ | История → посмотреть версию → проверить отличия → подтвердить | [`ContentHistory.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/content-workspace/ui/ContentHistory.tsx) и [`RestoreConfirmation.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/widgets/content-workspace/ui/RestoreConfirmation.tsx). Заменяются и скрытые разделы. |

[Сохранение](../flows/content-publishing.md) распространяется на все разделы. Если сервер ещё обрабатывает запись, можно продолжать ввод. Позднее подтверждение старой копии не должно объявлять новые правки сохранёнными.

**Проверки.** С клавиатуры пройти форму до сохранения без перекрытия поля. На телефоне проверить переключение режима и возврат из просмотра версии. [`class-feedback.spec.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/e2e/class-feedback.spec.ts), [`preview-navigation.test.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/frontend/widgets/content-workspace/preview-navigation.test.tsx), [`editor.spec.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/e2e/workflows/editor.spec.ts) и [`full-editor.spec.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/e2e/workflows/full-editor.spec.ts).
