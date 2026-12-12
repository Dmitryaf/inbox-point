import { useLayoutEffect, useRef, useState } from 'react';
import type {
  ContentEditorProps,
  OpenClass,
} from '@frontend/entities/content/model/editor-props';
import { ClassDirectionList } from './ClassDirectionList';
import { ClassDirectionEditor } from './ClassDirectionEditor';
import { ClassGroupEditor } from './ClassGroupEditor';
import styles from '@frontend/entities/content/styles/class-editor.module.css';

export function ClassScheduleEditor(
  props: ContentEditorProps & {
    renderPreview?: (action: string) => React.ReactNode;
    preview: (action: string) => void;
    initialTarget?: { type: Parameters<OpenClass>[0]; id: string };
  },
) {
  const { draft } = props;
  const [target, setTarget] = useState(
    props.initialTarget ?? { type: 'direction', id: '' },
  );
  const [pinned, setPinned] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const focus = useRef(false);
  useLayoutEffect(() => {
    if (focus.current) {
      document.getElementById('class-directions')?.focus();
      focus.current = false;
    }
  });
  const open: OpenClass = (type, id) => {
    focus.current = true;
    setTarget({ type, id });
  };
  const group =
    target.type === 'group'
      ? draft.groups.find((item) => item.id === target.id)
      : undefined;
  const direction = draft.directions.find(
    (item) =>
      item.id ===
      (group?.directionId ?? (target.type === 'direction' ? target.id : '')),
  );

  return (
    <section
      className={`card ${styles['class-workspace']}`}
      aria-label="Занятия"
    >
      {(!!direction || !!group || reviewing) && (
        <button
          className="secondary-button"
          type="button"
          onClick={() => {
            if (group) {
              open('direction', group.directionId);
            } else {
              open('direction', '');
              setReviewing(false);
            }
          }}
        >
          {group && direction
            ? `К направлению «${direction.name}»`
            : 'Все направления'}
        </button>
      )}
      <h2 id="class-directions" tabIndex={-1}>
        {group
          ? `${direction?.name ?? 'Группа'} → ${group.name || 'Занятие'}`
          : (direction?.name ?? (reviewing ? 'Старое расписание' : 'Занятия'))}
      </h2>
      {group ? (
        <>
          {props.renderPreview && (
            <button
              className={`secondary-button ${styles.pin}`}
              type="button"
              aria-pressed={pinned}
              onClick={() => setPinned(!pinned)}
            >
              {pinned ? 'Скрыть предпросмотр' : 'Показать рядом'}
            </button>
          )}
          <div className={pinned ? styles.split : undefined}>
            <ClassGroupEditor
              key={group.id}
              {...props}
              groupId={group.id}
              open={open}
            />
            {pinned && (
              <div className={styles.pinned}>
                {props.renderPreview?.(`classes:group:${group.id}`)}
              </div>
            )}
          </div>
        </>
      ) : direction ? (
        <ClassDirectionEditor
          key={direction.id}
          {...props}
          directionId={direction.id}
          open={open}
        />
      ) : (
        <ClassDirectionList
          {...props}
          reviewing={reviewing}
          review={() => setReviewing(true)}
          open={open}
        />
      )}
    </section>
  );
}
