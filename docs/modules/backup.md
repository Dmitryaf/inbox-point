# Резервное копирование

Цель — получить проверяемое состояние приложения для восстановления. Доступность файлов на той же машине ещё не доказывает, что переживём потерю сервера.

## Что запускается

[`ServiceCommands.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/operations/ServiceCommands.java) различает `snapshot-create`, `snapshot-verify`, `snapshot-restore` и `backup-create`. [`ServiceSnapshot.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/ServiceSnapshot.java) снимает согласованную копию SQLite, применяет политику хранения к копии, добавляет доступные файлы контента и управления. Манифест описывает состав, версию схемы и контрольные суммы. Учетные данные каналов восстанавливаются отдельно.

[`ServiceSnapshot.java#restore`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/main/java/com/inboxpoint/persistence/ServiceSnapshot.java) требует новый целевой каталог. Проверяет манифест и файлы, переносит БД, инициализирует схему, инвалидирует запомненные входы и проверяет базу. Внешний экспорт требует отдельного каталога и адреса оповещений. Команды и предпосылки — в [инструкции](../OPERATIONS.md).

## Как проверять изменение

1. На синтетической базе предусмотреть запись, видимую через WAL, закрытое обращение за сроком хранения и незавершённую доставку.
2. Сравнить результат проверки снимка, новую БД после восстановления и исходную БД. Убедиться, что очистка в копии не изменила оригинал.
3. В изоляции без секретов ожидаемые каналы могут дать `configuration_missing`. Отдельно проверять доступность процесса, чтение состояния и [критерии готовности](monitoring.md).
4. Проверить чтение новых записей старым runtime до решения об откате. Не запускать двух обработчиков на одной БД.

Сценарии — [`ServiceSnapshotTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/persistence/ServiceSnapshotTest.java), [`SqliteRetentionTest.java`](https://github.com/Dmitryaf/inbox-point/blob/main/backend/src/test/java/com/inboxpoint/persistence/SqliteRetentionTest.java) и [`run-update-instance-tests.mjs`](https://github.com/Dmitryaf/inbox-point/blob/main/tests/deploy/run-update-instance-tests.mjs). Изменение структуры снимка затрагивает также [`update-instance.sh`](https://github.com/Dmitryaf/inbox-point/blob/main/deploy/update-instance.sh) и служебные команды образа.
