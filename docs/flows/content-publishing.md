# Публикация, конфликт и восстановление

**Начало.** Редактор прочитал документ и версию V. Локальный текст A ещё не опубликован.

```mermaid
sequenceDiagram
    participant U as Редактор
    participant A as API
    participant F as Документ
    U->>A: POST content с A и V
    A->>F: Сверка версии
    alt Версия совпала
        F-->>A: Документ и версия V2
        A-->>U: Сохранённое состояние
        U->>A: GET history
    else Документ изменился
        A-->>U: 409
        Note over U: Черновик остаётся в форме
    end
```

## Проверить четыре гонки

| Наблюдение                             | Ожидаемое поведение                                                                                                               | Источник                                                                                                                                                                                     |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| После отправки A пользователь набрал B | База сравнения обновлена по ответу, B сохранён в форме. Если B отличается, он остаётся несохранённым.                             | [`editor-save.ts`](../../frontend/src/widgets/content-workspace/model/editor-save.ts), [`save.test.tsx`](../../tests/frontend/widgets/content-workspace/save.test.tsx)                       |
| История не прочиталась после успеха    | Сообщить о проблеме чтения, не повторять сохранение                                                                               | [`editor-reads.ts`](../../frontend/src/widgets/content-workspace/model/editor-reads.ts), [`save.test.tsx`](../../tests/frontend/widgets/content-workspace/save.test.tsx)                     |
| Пользователь открыл две ревизии подряд | Разрешать подтверждение лишь последней успешно открытой цели                                                                      | [`revision-ownership.test.tsx`](../../tests/frontend/widgets/content-workspace/revision-ownership.test.tsx)                                                                                  |
| Истекла сессия                         | Сохранить черновик, снимок и версию для одноразового восстановления. После актуальной загрузки вернуть ввод без повторной команды | [`draft-recovery.ts`](../../frontend/common/features/content-draft/model/draft-recovery.ts), [`restore-auth.test.tsx`](../../tests/frontend/widgets/content-workspace/restore-auth.test.tsx) |

Восстановление — явный POST с номером выбранной ревизии и текущей версией. При изменении содержимого создаётся новая ревизия. Если во время восстановления появились правки, сверить их с серверным результатом. См. [`editor-restore.ts`](../../frontend/src/widgets/content-workspace/model/editor-restore.ts) и [историю документа](../modules/content.md).

При изменении формы дополнительно проверить возврат в предпросмотр, привязку полей, видимость ошибок и полную повторную загрузку в [`full-editor.spec.ts`](../../tests/e2e/workflows/full-editor.spec.ts).
