import { useContentWorkspace } from '@frontend/widgets/content-workspace/model/use-content-workspace';
import { EditorPanels } from './EditorPanels';

export function ContentWorkspace() {
  const editor = useContentWorkspace();

  return (
    <>
      {editor.error && (
        <p className="message message--error" role="alert">
          {editor.error}
        </p>
      )}
      {editor.notice && (
        <div className="message message--success">
          <span role="status">{editor.notice}</span>
          {!editor.dirty && (
            <details>
              <summary>Что будет со старыми кнопками?</summary>
              Кнопки обновятся со следующим ответом бота. Если клиент нажмёт
              кнопку из недавней версии меню, бот покажет актуальные варианты
              без создания обращения.
            </details>
          )}
        </div>
      )}
      {editor.historyError && (
        <p className="message message--error" role="alert">
          {editor.historyError}
        </p>
      )}
      {editor.loading ? (
        <p role="status" className="card">
          Загружаем информацию…
        </p>
      ) : !editor.draft ? (
        <section className="card">
          <p>Редактор не открыт. Повторите загрузку.</p>
          <button
            type="button"
            onClick={() => {
              void editor.load();
            }}
          >
            Повторить
          </button>
        </section>
      ) : (
        <EditorPanels editor={editor} />
      )}
    </>
  );
}
