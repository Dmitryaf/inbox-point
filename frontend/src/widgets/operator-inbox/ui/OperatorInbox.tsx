import type { useOperatorInbox } from '@frontend/features/manage-operator-inbox/model/use-operator-inbox';
import { AsyncMessage } from '@frontend/shared/ui/AsyncMessage';
import styles from '@frontend/widgets/operator-inbox/styles/operator-inbox.module.css';
import { OperatorConversation } from './OperatorConversation';
import { OperatorRequestList } from './OperatorRequestList';
export function OperatorInbox({
  inbox,
}: {
  inbox: ReturnType<typeof useOperatorInbox>;
}) {
  const { state } = inbox;
  const selected = state.requests.find(
    (request) => request.id === state.selectedId,
  );
  return (
    <>
      <AsyncMessage kind="error" text={state.actionError} />
      <AsyncMessage kind="success" text={state.notice} />
      {state.loaded && !state.readError && !state.requests.length && (
        <p role="status">Обращений для ответа здесь нет.</p>
      )}
      {state.requests.length > 0 && (
        <section
          className={`card ${styles['operator-inbox']}`}
          aria-labelledby="operator-inbox-title"
        >
          <header className={styles['operator-inbox-heading']}>
            <div>
              <p>
                <span className="status-pill status-pill--neutral">
                  Ответы через приложение
                </span>
              </p>
              <h2 id="operator-inbox-title">Входящие обращения</h2>
              <p>
                Здесь можно отвечать, если группа администраторов в Telegram
                недоступна.
              </p>
            </div>
            <span className="status-pill status-pill--neutral">
              Показано: {state.requests.length}
              {state.requestsCursor ? '+' : ''}
            </span>
          </header>

          <div className={styles['operator-inbox-layout']}>
            <div>
              <OperatorRequestList
                requests={state.requests}
                selectedId={state.selectedId}
                onSelect={(id) => {
                  inbox.select(id);
                  if (window.matchMedia?.('(max-width: 699px)').matches) {
                    requestAnimationFrame(() => {
                      document
                        .getElementById('selected-request')
                        ?.focus({ preventScroll: true });
                      document
                        .getElementById('selected-conversation')
                        ?.scrollIntoView?.({ block: 'start' });
                    });
                  }
                }}
              />
              <AsyncMessage kind="error" text={state.moreRequestsError} />
              {state.requestsCursor && (
                <button
                  type="button"
                  disabled={
                    state.loading ||
                    state.moreRequestsLoading ||
                    Boolean(state.pending)
                  }
                  onClick={inbox.loadMore}
                >
                  {state.moreRequestsLoading
                    ? 'Загружаем обращения…'
                    : 'Загрузить ещё обращения'}
                </button>
              )}
            </div>
            {selected && (
              <OperatorConversation
                key={selected.id}
                inbox={inbox}
                request={selected}
              />
            )}
          </div>
        </section>
      )}
    </>
  );
}
