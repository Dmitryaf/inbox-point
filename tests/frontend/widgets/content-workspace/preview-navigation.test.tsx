import { fireEvent, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { mockContent } from '@test/frontend/support/mock-content';
import { renderApp } from '@test/frontend/support/render-app';

it('returns from a renamed custom answer by id and opens the FAQ form', async () => {
  mockContent();
  renderApp('/manage');
  await screen.findByLabelText('Название организации');
  const click = (name: string) =>
    fireEvent.click(screen.getByRole('button', { name }));
  click('Предпросмотр');
  click('О школе');
  click('Изменить раздел');
  expect(document.activeElement?.id).toBe('section-text-0');
  fireEvent.change(screen.getByLabelText('Название кнопки'), {
    target: { value: 'О студии' },
  });
  click('Предпросмотр');
  expect(screen.getByLabelText('Пример переписки').textContent).toContain(
    'Сохранённый текст',
  );
  click('Начать с меню');
  click('Частые вопросы');
  click('Изменить вопросы');
  expect(document.activeElement?.id).toBe('faq-question-0');
});
