# Вход · /login

Экран нужен для получения административной сессии. Публичный GET страницы не проверяет пароль.

1. [`router.tsx`](../../frontend/src/app/router.tsx) выводит [`AdminLoginPage.tsx`](../../frontend/src/pages/admin-login/ui/AdminLoginPage.tsx). [`AdminLoginForm.tsx`](../../frontend/src/features/admin-auth/ui/AdminLoginForm.tsx) принимает пароль и выбор запомнить устройство. До входа не загружать защищённые данные.
2. [`session-api.ts`](../../frontend/common/features/admin-auth/api/session-api.ts) запрашивает состояние сессии и отправляет команду входа. За обработку отвечает [сервер доступа](../modules/authentication.md).
3. [`auth-navigation.ts`](../../frontend/src/features/admin-auth/lib/auth-navigation.ts) участвует в выборе адреса возврата. Проверить прямой вход, переход на защищённый URL, истечение доступа во время редактирования и явный выход.

При 401 повторно пройти вход. При ограничении попыток не запускать автоматический цикл. Потеря сети и неверный пароль требуют разных сообщений. Даже после нового входа запоздавший ответ прежней сессии не должен менять данные.

**Проверки.** [`auth.spec.ts`](../../tests/e2e/workflows/auth.spec.ts), [`entry.spec.ts`](../../tests/e2e/workflows/entry.spec.ts), [`shell-expiry.test.tsx`](../../tests/frontend/widgets/content-workspace/shell-expiry.test.tsx). После logout проверить недоступность защищённого API и отсутствие старого содержимого при возврате назад.
