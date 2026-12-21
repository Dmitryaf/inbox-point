# Поиск по разделам

## От симптома к проверке

- Процесс отвечает, но сервис не готов. Сравните [диагностику](README.md#диагностика) и [состояние доставки](flows/delivery-recovery.md). Уточните исход операции до повтора.
- Не видно ответа. Проверьте [входящее сообщение](flows/client-message.md), затем [обратный путь](flows/operator-reply.md). Для теста нужен отдельный канал.
- Подозрение на потерю данных. Сначала сверьте экземпляр и том по [инструкции](OPERATIONS.md). Проверяйте восстановление на отдельной копии.

## По компоненту

- [Сервер · Java 25 и Spring Boot](architecture/backend.md)
- [Хранение и восстановление](architecture/database.md)
- [Веб-приложение · React и TypeScript](architecture/frontend.md)
- [Интеграции](architecture/integrations.md)
- [Границы системы](architecture/overview.md)
- [От группы до подтверждения](flows/class-enrollment.md)
- [Путь входящего сообщения](flows/client-message.md)
- [Публикация, конфликт и восстановление](flows/content-publishing.md)
- [Восстановление после сбоя доставки](flows/delivery-recovery.md)
- [От ответа сотрудника до клиента](flows/operator-reply.md)
- [Жизненный цикл обращения](flows/request-lifecycle.md)
- [Аналитика использования](modules/analytics.md)
- [Доступ к управлению](modules/authentication.md)
- [Резервное копирование](modules/backup.md)
- [Направления, группы и меню занятий](modules/classes.md)
- [Ответы клиентам и версии](modules/content.md)
- [Доставка ответа клиенту](modules/delivery.md)
- [Заявка и подтверждение записи](modules/enrollment.md)
- [Обращения и передача человеку](modules/handoff.md)
- [Готовность сервиса и диагностика](modules/monitoring.md)
- [Резервная переписка](modules/operator-inbox.md)
- [Telegram · клиент и рабочая группа](modules/telegram.md)
- [VK · сообщения сообщества](modules/vk.md)
- [Карта HTTP-контрактов](reference/api.md)
- [Модель данных](reference/data-model.md)
- [Аналитика · /analytics](screens/analytics.md)
- [Вход · /login](screens/login.md)
- [Ответы клиентам · /manage](screens/manage.md)
- [Мониторинг · /ops](screens/operations.md)
- [Каналы · /setup](screens/setup.md)

[Доступные функции](PRODUCT.md) · [Решения](DECISIONS.md) · [Эксплуатация](OPERATIONS.md)
