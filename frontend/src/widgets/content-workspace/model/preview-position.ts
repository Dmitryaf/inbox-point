import type { ContentDraft } from '@frontend-common/entities/content/model/types';
import { buildClientResponsePreviews } from '@frontend-common/entities/content/lib/client-response-preview';

export function previewPosition(
  draft: ContentDraft,
  action: string,
  sequence: number,
) {
  const section = draft.customSections.find(
    (item) => action === 'reply:' + item.label.trim(),
  );
  return { action, sequence, sectionId: section?.id, reset: false };
}

export function resumePreview(
  draft: ContentDraft,
  position: ReturnType<typeof previewPosition>,
) {
  const { action, sectionId, sequence } = position;
  const [family, operation, id] = action.split(':');
  if (action === 'main' || action === 'reply:Задать вопрос') {
    return position;
  }
  const reset = { ...previewPosition(draft, 'main', sequence), reset: true };
  if (family === 'reply') {
    const label = sectionId
      ? draft.customSections.find((item) => item.id === sectionId)?.label.trim()
      : action.slice('reply:'.length);
    return buildClientResponsePreviews(draft).some(
      (item) => item.label === label,
    )
      ? previewPosition(draft, 'reply:' + label, sequence)
      : reset;
  }
  if (!draft.visibleSections.includes('schedule')) {
    return reset;
  }
  if (
    operation === 'direction' &&
    !draft.directions.some((item) => item.id === id)
  ) {
    return reset;
  }
  if (
    ['group', 'times', 'prices', 'signup', 'question'].includes(operation ?? '')
  ) {
    const group = draft.groups.find((item) => item.id === id);
    if (!group || group.review) {
      return reset;
    }
    if (operation === 'signup' && !group.enrollmentOpen) {
      return { ...position, action: 'classes:group:' + id };
    }
  }
  return position;
}
