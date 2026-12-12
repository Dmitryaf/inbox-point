import { OperatorHistory } from './OperatorHistory';
import type { useOperatorInbox } from '@frontend/features/manage-operator-inbox/model/use-operator-inbox';
import type { OperatorInboxRequest } from '@frontend-common/entities/operations/model/types';
import styles from '@frontend/widgets/operator-inbox/styles/operator-conversation.module.css';

export function OperatorConversation({
  inbox,
  request,
}: {
  inbox: ReturnType<typeof useOperatorInbox>;
  request: OperatorInboxRequest;
}) {
  const { state } = inbox;
  const draft = state.drafts[request.id] ?? '';
  function close() {
    if (
      window.confirm(
        'Закрыть обращение «' +
          (request.displayName?.trim() ? request.displayName : 'Без имени') +
          '» (' +
          (request.channel === 'vk' ? 'VK' : 'Telegram') +
          ')? ' +
          (draft.trim() ? 'Несохранённый ответ будет потерян. ' : '') +
          'Чтобы обратиться снова, клиенту нужно будет выбрать «Задать вопрос» и написать сообщение.',
      )
    ) {
      inbox.close();
    }
  }
  return (
    <article
      id="selected-conversation"
      className={styles['operator-conversation']}
      aria-label="Выбранное обращение"
    >
      <button
        type="button"
        className={'quiet ' + styles.back}
        onClick={() => document.getElementById('active-request')?.focus()}
      >
        К списку обращений
      </button>
      <header className={styles['operator-conversation-heading']}>
        <div>
          <h3 tabIndex={-1} id="selected-request">
            {request.displayName?.length ? request.displayName : 'Без имени'}
          </h3>
          <p>{request.channel === 'telegram' ? 'Telegram' : 'VK'}</p>
        </div>
        <button
          className="secondary-button"
          type="button"
          disabled={Boolean(state.pending) || !inbox.ready}
          onClick={close}
        >
          {state.pending?.kind === 'close' &&
          state.pending.requestId === request.id
            ? 'Закрываем…'
            : 'Закрыть обращение'}
        </button>
      </header>
      <OperatorHistory inbox={inbox} />
      <form
        className={styles['operator-reply-form']}
        onSubmit={(event) => {
          event.preventDefault();
          inbox.reply(draft);
        }}
      >
        <label htmlFor="operator-reply">Ответ</label>
        <textarea
          id="operator-reply"
          value={draft}
          onChange={(event) => inbox.setDraft(request.id, event.target.value)}
          maxLength={4000}
          required
          rows={4}
        />
        <div className={styles['operator-reply-actions']}>
          <span>{draft.length} / 4000</span>
          <button
            type="submit"
            disabled={Boolean(state.pending) || !inbox.ready || !draft.trim()}
          >
            {state.pending?.requestId === request.id &&
            state.pending.kind === 'reply'
              ? 'Готовим к отправке…'
              : 'Отправить'}
          </button>
        </div>
      </form>
    </article>
  );
}
