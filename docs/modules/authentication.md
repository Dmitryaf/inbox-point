# Доступ к управлению

Задача — отделить публичную навигацию и проверку процесса от чтения и изменения данных организации. Публичный HTML сам по себе не даёт прав на API.

## Где проверяется доступ

- [`AdminRequestOrigin.java`](../../backend/src/main/java/com/inboxpoint/admin/AdminRequestOrigin.java) вычисляет источник с учётом доверенных прокси. [`AdminAccess.java`](../../backend/src/main/java/com/inboxpoint/admin/AdminAccess.java) применяет правила к административным маршрутам. Локальный обход возможен только для loopback без настроенного пароля вне защищённого режима.
- [`AdminSessionController.java`](../../backend/src/main/java/com/inboxpoint/admin/AdminSessionController.java) принимает login, logout и отзыв сессий, возвращает cookie. [`AdminSessions.java`](../../backend/src/main/java/com/inboxpoint/admin/AdminSessions.java) различает обычный сеанс на 12 часов и запомненный на 30 дней. Долгоживущие записи обслуживает [`SqliteAdminSessions.java`](../../backend/src/main/java/com/inboxpoint/persistence/SqliteAdminSessions.java).
- В браузере [`use-session-controller.ts`](../../frontend/src/features/admin-auth/model/use-session-controller.ts) меняет поколение сессии. Серверный кэш привязан к нему. Поздняя ошибка старого запроса не должна завершить новую сессию.

## Что может сломаться

При 401 в редакторе сохранить только предназначенный для восстановления черновик. Пароли, ключи подключения и cookie не включать в него. После входа применять черновик только к успешно прочитанному документу. Не повторять запись автоматически. Сценарий — [публикация](../flows/content-publishing.md).

Проверить [`AdminSessionEndpointTest.java`](../../backend/src/test/java/com/inboxpoint/admin/AdminSessionEndpointTest.java), [`session-lifetime.test.tsx`](../../tests/frontend/features/admin-auth/session-lifetime.test.tsx), [`protected-cache.test.tsx`](../../tests/frontend/features/admin-auth/protected-cache.test.tsx) и [`auth.spec.ts`](../../tests/e2e/workflows/auth.spec.ts). При изменении прокси проверить прямой запрос и запрос через доверенного посредника. При изменении формы смотреть [экран входа](../screens/login.md).
