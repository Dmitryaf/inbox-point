import { useEditorNavigation } from '@frontend/widgets/content-workspace/model/use-editor-navigation';
import { validateContentDraft } from '@frontend-common/entities/content/lib/content-validation';
import { ClassScheduleEditor } from '@frontend/entities/content/ui/ClassScheduleEditor';
import { CustomSectionsEditor } from '@frontend/entities/content/ui/CustomSectionsEditor';
import { InformationEditor } from '@frontend/entities/content/ui/InformationEditor';
import { OrganizationNameField } from '@frontend/entities/content/ui/OrganizationNameField';
import { ContentSummary } from '@frontend/entities/content/ui/ContentSummary';
import { SaveBar } from '@frontend/features/save-content/ui/SaveBar';
import type { useContentWorkspace } from '@frontend/widgets/content-workspace/model/use-content-workspace';
import {
  previewPosition,
  resumePreview,
} from '@frontend/widgets/content-workspace/model/preview-position';
import { ContentHistory } from './ContentHistory';
import { ContentPreview } from './ContentPreview';
import { WorkspaceNavigation } from './WorkspaceNavigation';

import styles from '@frontend/widgets/content-workspace/styles/content-workspace.module.css';

export function EditorPanels({
  editor,
}: {
  editor: ReturnType<typeof useContentWorkspace>;
}) {
  const {
    section,
    view,
    setView,
    preview,
    setPreview,
    classJump,
    openSection,
    openClass,
    saveBar,
    revealField,
  } = useEditorNavigation();
  const draft = editor.draft;
  if (!draft) {
    return null;
  }
  const validation = validateContentDraft(draft);
  const props = { draft, edit: editor.edit, issues: validation.issues };
  function save() {
    const issue = validation.issues[0];
    if (issue) {
      openSection(issue.section, issue.fieldId);
    }
    void editor.save();
  }
  return (
    <div className={styles.workspace} onFocusCapture={revealField}>
      <WorkspaceNavigation
        section={section}
        view={view}
        setView={(next) => {
          if (next === 'preview' && view !== 'preview') {
            setPreview((value) => resumePreview(draft, value));
          }
          setView(next);
        }}
        openSection={openSection}
      />
      <div className={styles['workspace-main']}>
        <section
          className={styles['workspace-panel']}
          aria-label="Рабочая область"
        >
          <div hidden={view !== 'edit'} className={styles.editor}>
            <OrganizationNameField {...props} />
            <div hidden={section !== 'core'}>
              <ClassScheduleEditor
                key={classJump.sequence}
                initialTarget={classJump}
                renderPreview={(action) =>
                  view === 'edit' &&
                  section === 'core' && (
                    <ContentPreview
                      key={action}
                      start={{ action, sequence: 0 }}
                      draft={draft}
                    />
                  )
                }
                {...props}
                preview={(action) => {
                  setPreview((value) =>
                    previewPosition(draft, action, value.sequence + 1),
                  );
                  setView('preview');
                }}
              />
            </div>
            <div hidden={section !== 'faq'}>
              <InformationEditor {...props} revision={editor.draftRevision} />
            </div>
            <div hidden={section !== 'custom'}>
              <CustomSectionsEditor key={editor.draftRevision} {...props} />
            </div>
          </div>
          {view === 'preview' && (
            <ContentPreview
              key={preview.sequence}
              draft={draft}
              start={preview}
              editing={props}
              onNavigate={(action) =>
                setPreview((value) =>
                  previewPosition(draft, action, value.sequence),
                )
              }
              onEditSection={openSection}
              onEditClass={openClass}
            />
          )}
          {view === 'history' && <ContentHistory editor={editor} />}
        </section>
        <ContentSummary draft={draft} />
        <SaveBar
          barRef={saveBar}
          dirty={editor.dirty}
          saving={editor.saving}
          restoring={editor.restoring}
          validationMessage={validation.message}
          onSave={save}
        />
      </div>
    </div>
  );
}
