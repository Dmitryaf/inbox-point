import { normalizeContentDraft } from '@frontend-common/entities/content/model/content-draft';
import type { ContentDraft } from '@frontend-common/entities/content/model/types';
import type { useContentWorkspace } from '@frontend/widgets/content-workspace/model/use-content-workspace';

const sections: Record<string, (keyof ContentDraft)[]> = {
  'название организации': ['organizationName'],
  занятия: ['directions', 'groups', 'keywords', 'schedule', 'legacySchedule'],
  цены: ['prices'],
  адрес: ['address'],
  'частые вопросы': ['faq'],
  'свои разделы': ['customSections'],
  'видимость кнопок': ['visibleSections'],
};
function differences(current: ContentDraft, old: ContentDraft) {
  return Object.keys(sections)
    .filter((label) =>
      sections[label]?.some(
        (key) => JSON.stringify(current[key]) !== JSON.stringify(old[key]),
      ),
    )
    .join(', ');
}

export function RestoreConfirmation({
  editor,
  cancel,
}: {
  editor: ReturnType<typeof useContentWorkspace>;
  cancel: () => void;
}) {
  const revision = editor.reviewedRevision;
  const changed =
    editor.preview &&
    editor.draft &&
    differences(editor.draft, normalizeContentDraft(editor.preview.content));

  return (
    <>
      {' '}
      <p>
        {changed
          ? 'Отличия от черновика — ' + changed + '.'
          : 'Содержимое совпадает с черновиком.'}
      </p>
      <p>
        Заменить все разделы, включая скрытые, версией {revision}? После
        восстановления информация сразу появится в Telegram и VK.
      </p>
      {editor.dirty && (
        <p className="warning-text">Несохранённые изменения будут потеряны.</p>
      )}
      <button
        type="button"
        disabled={editor.restoring || editor.saving || editor.previewLoading}
        onClick={() => {
          if (editor.reviewedRevision) {
            void editor.restore(editor.reviewedRevision);
          }
        }}
      >
        {editor.restoring ? 'Восстанавливаем…' : 'Да, восстановить'}
      </button>
      <button
        className="quiet"
        type="button"
        disabled={editor.restoring}
        onClick={cancel}
      >
        Отмена
      </button>
    </>
  );
}
