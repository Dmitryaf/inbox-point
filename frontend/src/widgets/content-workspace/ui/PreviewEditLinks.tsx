import type { OpenClass } from '@frontend/entities/content/model/editor-props';
import type { ContentDraft } from '@frontend-common/entities/content/model/types';
import { scheduleButton } from '@core/application/client-information';
import styles from '@frontend/widgets/content-workspace/styles/content-preview.module.css';
export function PreviewEditLinks({
  action,
  draft,
  onEditClass,
  onEditSection,
}: {
  action: string;
  draft: ContentDraft;
  onEditClass: OpenClass | undefined;
  onEditSection: ((section: 'faq' | 'custom', id: string) => void) | undefined;
}) {
  const [family, operation, targetId] = action.split(':');
  const customIndex = draft.customSections.findIndex(
    (item) => 'reply:' + item.label.trim() === action,
  );

  const classTarget =
    family === 'classes' && targetId && operation === 'direction'
      ? {
          type: 'direction' as const,
          id: targetId,
          label: 'Изменить направление',
        }
      : family === 'classes' &&
          targetId &&
          ['group', 'times', 'signup', 'question'].includes(operation ?? '')
        ? { type: 'group' as const, id: targetId, label: 'Изменить группу' }
        : action === `reply:${scheduleButton}` ||
            (family === 'classes' && operation !== 'prices')
          ? { type: 'direction' as const, id: '', label: 'Изменить расписание' }
          : undefined;

  return (
    <>
      {' '}
      {onEditSection && action === 'reply:Частые вопросы' && (
        <button
          className={`secondary-button ${styles['edit-class']}`}
          type="button"
          onClick={() => onEditSection('faq', 'faq-question-0')}
        >
          Изменить вопросы
        </button>
      )}
      {onEditSection && customIndex >= 0 && (
        <button
          className={`secondary-button ${styles['edit-class']}`}
          type="button"
          onClick={() => onEditSection('custom', `section-text-${customIndex}`)}
        >
          Изменить раздел
        </button>
      )}
      {onEditClass && classTarget && (
        <button
          type="button"
          className={`secondary-button ${styles['edit-class']}`}
          onClick={() => onEditClass(classTarget.type, classTarget.id)}
        >
          {classTarget.label}
        </button>
      )}
    </>
  );
}
