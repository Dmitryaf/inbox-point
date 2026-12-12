import { useLayoutEffect, useRef, useState, type UIEvent } from 'react';
import type { useOperatorInbox } from '@frontend/features/manage-operator-inbox/model/use-operator-inbox';
export function useMessageScroll(
  messages: ReturnType<typeof useOperatorInbox>['state']['messages'],
) {
  const list = useRef<HTMLOListElement>(null);
  const previous = useRef<
    { first: string; last: string; height: number } | undefined
  >(undefined);
  const [unread, setUnread] = useState(false);
  const atEnd = useRef(true);
  useLayoutEffect(() => {
    const node = list.current;
    const first = messages[0]?.id;
    const last = messages.at(-1)?.id;
    const before = previous.current;
    if (!node || !first || !last) {
      previous.current = undefined;
      return;
    }
    if (!before || (last !== before.last && atEnd.current)) {
      node.scrollTop = node.scrollHeight;
    } else if (first !== before.first && last === before.last) {
      node.scrollTop += node.scrollHeight - before.height;
    } else if (last !== before.last) {
      setUnread(true);
    }
    const snapshot = { first, last, height: node.scrollHeight };
    previous.current = snapshot;
    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    const resize = new ResizeObserver(() => {
      if (atEnd.current) {
        node.scrollTop = node.scrollHeight;
      }
      snapshot.height = node.scrollHeight;
    });
    resize.observe(node);
    if (node.lastElementChild) {
      resize.observe(node.lastElementChild);
    }
    return () => resize.disconnect();
  }, [messages]);

  function onScroll(event: UIEvent<HTMLOListElement>) {
    const node = event.currentTarget;
    atEnd.current = node.scrollHeight - node.clientHeight - node.scrollTop < 2;
    if (atEnd.current) {
      setUnread(false);
    }
  }
  function goToEnd() {
    const node = list.current;
    if (node) {
      node.scrollTop = node.scrollHeight;
      node.focus();
      setUnread(false);
    }
  }
  return { list, onScroll, unread, goToEnd };
}
