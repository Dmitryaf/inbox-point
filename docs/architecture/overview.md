# Границы системы

Один экземпляр обслуживает организацию. Рабочий инструмент сотрудника — темы Telegram, веб-панель дополняет их. Приложение запускается одним процессом Spring Boot. Отдельно собирается статический клиент. Изменения в интерфейсе администратора могут повлиять на текст и кнопки в двух каналах.

```mermaid
flowchart LR
  Visitor[Клиент] --> TG[Telegram Bot API]
  Visitor --> VK[VK Long Poll]
  Team[Сотрудник] <--> TG
  Owner[Владелец] --> UI[React]
  subgraph Service[Один экземпляр Inbox Point]
    Web[HTTP и сессия] --> Editor[Контент]
    Web --> Ops[Мониторинг и команды]
    Runtime[Фоновый цикл] --> Menu[Меню и запись]
    Runtime --> Chat[Обращения]
    Editor --> JSON[(Файлы настроек)]
    Menu --> JSON
    Chat --> DB[(SQLite)]
    Ops --> DB
    Ops --> Runtime
    Runtime --> DB
  end
  UI <--> Web
  TG <--> Runtime
  VK <--> Runtime
```

## Выбор направления

| Вопрос                                                       | Где продолжить                      |
| ------------------------------------------------------------ | ----------------------------------- |
| Кто запускает обработку, что живёт в памяти, где транзакция? | [Сервер](backend.md)                |
| Что происходит между кнопкой в браузере и API?               | [Клиент](frontend.md)               |
| Что переживает рестарт, что входит в снимок?                 | [Хранение](database.md)             |
| Как связываются каналы, где могут появиться дубли?           | [Интеграции](integrations.md)       |
| Почему нельзя заменить существующую границу?                 | [Принятые решения](../DECISIONS.md) |

Точки сборки — [`Dockerfile`](../../Dockerfile), [`compose.yaml`](../../compose.yaml), [`InboxPointApplication.java`](../../backend/src/main/java/com/inboxpoint/InboxPointApplication.java) и [`FrontendController.java`](../../backend/src/main/java/com/inboxpoint/admin/FrontendController.java). Список активных подключений и состояние конкретной установки устанавливаются при диагностике. По структуре исходников этого определить нельзя.
