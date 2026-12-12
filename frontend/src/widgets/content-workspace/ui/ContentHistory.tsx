import { useLayoutEffect, useRef } from 'react';
import { RestoreConfirmation } from './RestoreConfirmation';
import type { useContentWorkspace } from '@frontend/widgets/content-workspace/model/use-content-workspace';
import { ContentRevision } from '@frontend/entities/content/ui/ContentRevision';
import styles from '@frontend/widgets/content-workspace/styles/content-history.module.css';

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'medium',
  timeStyle: 'short',
});
export function ContentHistory({
  editor,
}: {
  editor: ReturnType<typeof useContentWorkspace>;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  const origin = useRef<HTMLButtonElement>(null);
  const revision = editor.reviewedRevision;
  const change = editor.history.find((item) => item.revision === revision);
  useLayoutEffect(() => {
    if (revision) {
      title.current?.focus();
    }
  }, [revision]);
  function cancel() {
    editor.cancelPreview();
    origin.current?.focus();
  }
  return (
    <section className="card">
      <div className={styles.header}>
        <h2 className={styles.heading}>Предыдущие версии</h2>
        {editor.historyLoading ? (
          <p className={styles.loading} role="status">
            Обновляем историю…
          </p>
        ) : (
          <button
            className="quiet"
            type="button"
            onClick={() => {
              void editor.refreshHistory();
            }}
          >
            Обновить историю
          </button>
        )}
      </div>
      {!editor.historyLoading &&
        !editor.historyError &&
        !editor.history.length && <p>Изменений пока нет.</p>}
      <ol className={styles.list} role="list">
        {editor.history.map((change, index) => (
          <li
            className={styles.row}
            key={`${change.changedAt}-${change.revision ?? index}`}
          >
            <span className={styles.details}>
              {dateFormat.format(new Date(change.changedAt))} · Версия{' '}
              {change.revision ?? 'неизвестна'}
            </span>
            {index === 0 ? (
              <small className="status-pill status-pill--neutral">
                Текущая версия
              </small>
            ) : (
              change.revision && (
                <button
                  className="quiet"
                  type="button"
                  disabled={editor.saving || editor.restoring}
                  onClick={(event) => {
                    origin.current = event.currentTarget;
                    void editor.previewRevision(change.revision!);
                  }}
                >
                  Посмотреть версию
                </button>
              )
            )}
          </li>
        ))}
      </ol>
      {editor.previewLoading && <p role="status">Загружаем версию…</p>}
      {editor.previewLoading && (
        <button
          type="button"
          className="quiet"
          disabled={editor.restoring}
          onClick={cancel}
        >
          Отмена
        </button>
      )}
      {editor.preview && (
        <section aria-label="Просмотр версии">
          <h2 tabIndex={-1} ref={title}>
            Версия {revision}
            {change && ' · ' + dateFormat.format(new Date(change.changedAt))}
          </h2>
          <button
            type="button"
            className="quiet"
            disabled={editor.restoring}
            onClick={cancel}
          >
            Назад к списку
          </button>
          <ContentRevision snapshot={editor.preview} />
          <RestoreConfirmation editor={editor} cancel={cancel} />
        </section>
      )}
    </section>
  );
}
