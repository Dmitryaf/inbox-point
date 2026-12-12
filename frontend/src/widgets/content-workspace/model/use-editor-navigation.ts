import { useLayoutEffect, useRef, useState, type FocusEvent } from 'react';
import type { OpenClass } from '@frontend/entities/content/model/editor-props';
import type { EditorSection, WorkspaceView } from './navigation';
import type { previewPosition } from './preview-position';
export function useEditorNavigation() {
  const [section, setSection] = useState<EditorSection>('core');
  const [view, setView] = useState<WorkspaceView>('edit');
  const [preview, setPreview] = useState<ReturnType<typeof previewPosition>>({
    action: 'main',
    sequence: 0,
    sectionId: undefined,
    reset: false,
  });
  const [classJump, setClassJump] = useState<{
    type: Parameters<OpenClass>[0];
    id: string;
    sequence: number;
  }>({ type: 'direction', id: '', sequence: 0 });
  const saveBar = useRef<HTMLDivElement>(null);
  const focus = useRef<string | undefined>(undefined);
  useLayoutEffect(() => {
    if (focus.current) {
      const field = document.getElementById(focus.current);
      const details = field?.closest('details');
      if (details) {
        details.open = true;
      }
      field?.focus();
      focus.current = undefined;
    }
  });

  function revealField({ target }: FocusEvent<HTMLElement>) {
    const bar = saveBar.current;
    if (
      bar &&
      !bar.contains(target) &&
      !target.matches(':active') &&
      target.getBoundingClientRect().bottom + 8 >
        bar.getBoundingClientRect().top
    ) {
      target.scrollIntoView?.({ block: 'center' });
    }
  }
  return {
    section,
    view,
    setView,
    preview,
    setPreview,
    classJump,
    openSection: (next: EditorSection, fieldId?: string) => {
      focus.current = fieldId;
      setSection(next);
      setView('edit');
    },
    openClass: (type: Parameters<OpenClass>[0], id: string) => {
      focus.current = 'class-directions';
      setClassJump((previous) => ({
        type,
        id,
        sequence: previous.sequence + 1,
      }));
      setSection('core');
      setView('edit');
    },
    saveBar,
    revealField,
  };
}
