# От группы до подтверждения

**Предусловие.** Владелец сохранил направление и группу. У группы заданы встречи и открыт набор. Для нового обращения доступен приём.

| Шаг | Что должно сохраниться | Проверка на границе |
|---|---|---|
| Открыть группу | Действие с ID группы | Другой группе с таким же названием нельзя приписать заявку. |
| Выбрать запись | Контекст, вопрос и будущий текст подтверждения | Сервер снова проверяет набор. Старая кнопка не обходит закрытие. |
| Ответить | Сообщение и связь с активным обращением | После рестарта в пределах срока должен сохраниться контекст ввода. |
| Передать в тему | Соответствие сообщения клиента и оператора | Кнопку подтверждения нельзя применять к произвольной реплике. |
| Подтвердить | Доставка с ключом заявки | Повтор нажатия не создаёт вторую доставку. Проверить итог в исходном канале. |

## Развилки

Для закрытого набора оставить вопрос о группе. Не смешивать его с записью. При изменении шаблона подтверждения проверить уже принятую заявку — сервер использует текст, связанный с её сообщением. При проблеме доставки читать [процедуру сверки](delivery-recovery.md).

**Код.** [`ClassNavigation.java#prompt`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/content/ClassNavigation.java) → [`SqliteClientMenu.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteClientMenu.java) → [`TelegramTextHandoff.java#handleCallback`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/telegram/TelegramTextHandoff.java) → [`SqliteTextHandoff.java#confirmEnrollment`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/SqliteTextHandoff.java). Подробнее в [модуле записи](../modules/enrollment.md).

**Проверка.** [`ClientMenuTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/content/ClientMenuTest.java) и [`class-enrollment.spec.ts`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/e2e/class-enrollment.spec.ts). Матрица для тестового канала — открытая и закрытая группа, своя формулировка вопроса, возврат к меню, повторное нажатие, старый callback и неверная тема. Браузерный просмотр не отправляет сообщения.
