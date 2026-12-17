# Направления, группы и меню занятий

Направление объединяет группы. Группа хранит название, описание, последовательность встреч, признак открытого набора, вопрос и текст подтверждения. Ссылки зависят от ID. Переименование не должно создавать новую группу.

## Два представления

[`ClassScheduleEditor.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/entities/content/ui/ClassScheduleEditor.tsx) хранит выбранную цель. [`ClassGroupEditor.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/entities/content/ui/ClassGroupEditor.tsx) правит общий черновик, встречи вводятся строками. [`ClassEnrollmentSettings.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/src/entities/content/ui/ClassEnrollmentSettings.tsx) управляет набором. [`LegacySchedule.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/LegacySchedule.java) и [`ContentClasses.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ContentClasses.java) отвечают за старые записи и серверную допустимость. Нераспознанное расписание требует проверки. Не придумывать расписание и не открывать набор автоматически.

[`ClassNavigation.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ClassNavigation.java) разрешает группу, время, цены, вопрос и запись. Ключевое слово связывается с группой. Проверять, что при активном разговоре обычная реплика не превращается в рекламный переход. [`class-navigation.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/frontend/common/domain/application/class-navigation.ts) участвует в предпросмотре, поэтому правка одной серверной ветки не гарантирует совпадения экрана.

## Изменение и проверка

При переносе группы проверить идентификатор направления, дубли, кнопки из старого меню и связанное ключевое слово. При закрытии набора проверить прежнюю кнопку записи, вопрос о группе и уже отправленные заявки. См. [подтверждение](enrollment.md).

[`ClientMenuTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/content/ClientMenuTest.java), [`review-groups.test.tsx`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/frontend/widgets/content-workspace/review-groups.test.tsx), [`class-review.spec.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/e2e/class-review.spec.ts) и [`full-editor.spec.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/e2e/workflows/full-editor.spec.ts) проверяют разные уровни. При изменении полей дополнительно проверить Tab и видимость активного поля над панелью сохранения.
