import test from 'node:test';
import assert from 'node:assert/strict';
import { validate, springRoutes } from './check.mjs';

const source = '../../';
function fixture() {
  const pages = new Map([
    ['README.md', '[Карта](PROJECT_MAP.md)'],
    [
      'PROJECT_MAP.md',
      '[Вход](screens/login.md) [API](reference/api.md) [Таблицы](reference/data-model.md)',
    ],
    [
      'screens/login.md',
      '# Вход · /login\n[`Auth.java#login`](' +
        source +
        'backend/Auth.java) [`Test.java`](' +
        source +
        'backend/src/test/Test.java)',
    ],
    ['reference/data-model.md', '| `sessions` | Описание |'],
    ['reference/api.md', '| `POST /api/login` | Доступ |'],
  ]);
  const files = new Map([
    ['backend/Auth.java', 'class Auth {\n void login() {}\n}'],
    ['backend/src/test/Test.java', 'class Test {}'],
  ]);
  return {
    pages,
    read: (path) => files.get(path),
    routes: ['/login'],
    endpoints: ['POST /api/login'],
    tables: ['sessions'],
  };
}
test('связанная карта проходит', () =>
  assert.deepEqual(validate(fixture()).errors, []));

for (const [label, edit, match] of [
  [
    'битая ссылка',
    (x) => x.pages.set('README.md', '[Карта](missing.md)'),
    /missing.md/,
  ],
  [
    'выход за каталог',
    (x) => x.pages.set('README.md', '[Ссылка](../external.md)'),
    /external.md/,
  ],
  [
    'страница без перехода',
    (x) => x.pages.set('architecture/alone.md', '# Один'),
    /alone.md/,
  ],
  [
    'устаревший сценарий npm',
    (x) => x.pages.set('README.md', 'npm run missing'),
    /npm run missing/,
  ],
  [
    'удалённый сценарий Bash',
    (x) => x.pages.set('README.md', 'bash deploy/old.sh'),
    /отсутствует сценарий deploy/,
  ],
  [
    'удалённый сценарий Node',
    (x) => x.pages.set('README.md', 'node scripts/old.mjs'),
    /отсутствует сценарий scripts/,
  ],
  ['отсутствующий файл', (x) => (x.read = () => undefined), /Auth.java/],
  ['метод исчез', (x) => (x.read = () => 'class Auth {}'), /login/],
  [
    'остался только вызов метода',
    (x) => (x.read = () => 'class Auth { void start() { login(); } }'),
    /нет символа/,
  ],
  ['новый маршрут', (x) => x.routes.push('/settings'), /settings/],
  ['новый запрос', (x) => x.endpoints.push('GET /api/history'), /history/],
  ['устаревший запрос', (x) => (x.endpoints = []), /POST \/api\/login/],
  ['новая таблица', (x) => x.tables.push('requests'), /requests/],
  [
    'ошибка в схеме',
    (x) => x.pages.set('README.md', '```mermaid\nflowchart LR'),
    /блок/,
  ],
])
  test(label, () => {
    const x = fixture();
    edit(x);
    assert.match(validate(x).errors.join('\n'), match);
  });

test('сохраняет префикс контроллера и переменные пути', () => {
  assert.deepEqual(
    springRoutes(
      '@RequestMapping("/api/items")\n@GetMapping\n@DeleteMapping("/{id}")',
    ),
    ['GET /api/items', 'DELETE /api/items/{id}'],
  );
  assert.deepEqual(springRoutes('@GetMapping("/{*route}")'), []);
  assert.throws(
    () => springRoutes('@GetMapping(path="/api/login")'),
    /аннотация/,
  );
});
