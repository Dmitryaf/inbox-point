import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve, posix } from 'node:path';

const codePath =
  /^(?:(?:backend|frontend|tests|deploy|scripts)\/|(?:Dockerfile|compose\.yaml|eslint\.config\.js)$)/;
const rootPages = [
  'README.md',
  'PROJECT_MAP.md',
  'PRODUCT.md',
  'DECISIONS.md',
  'OPERATIONS.md',
];
const sections = ['architecture', 'modules', 'screens', 'flows', 'reference'];
const readText = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const captures = (text, regex) => Array.from(text.matchAll(regex), (m) => m[1]);

// Проверяем только договорённые формы маршрутов этого приложения.
// Не распознанная аннотация требует пересмотра проверки.
export function springRoutes(text) {
  const prefix = text.match(/@RequestMapping\("([^"]+)"\)/)?.[1] ?? '';
  const routes = [];
  for (const m of text.matchAll(/@(Get|Post|Delete|Put|Patch)Mapping(.*)/g)) {
    const tail = m[2].trim();
    const match = tail.match(/^\("([^"]+)"\)$/);
    if (tail && !match) throw Error('Неизвестная аннотация ' + m[0]);
    const url = prefix + (match?.[1] ?? '');
    if (url !== '/{*route}') routes.push(m[1].toUpperCase() + ' ' + url);
  }
  return routes;
}

function inputs(docs, app) {
  const pages = new Map();
  for (const path of rootPages) pages.set(path, readText(join(docs, path)));
  for (const section of sections) {
    for (const name of readdirSync(join(docs, section)).filter((n) =>
      n.endsWith('.md'),
    )) {
      const path = section + '/' + name;
      pages.set(path, readText(join(docs, path)));
    }
  }
  const java = 'backend/src/main/java/com/inboxpoint/';
  const read = (path) => {
    const full = join(app, path);
    return existsSync(full) && statSync(full).isFile()
      ? readText(full)
      : undefined;
  };
  const endpoints = readdirSync(join(app, java), { recursive: true })
    .filter((name) => name.endsWith('Controller.java'))
    .flatMap((name) => springRoutes(readText(join(app, java, name))));
  const routes = [
    'frontend/src/app/router.tsx',
    'frontend/src/entities/navigation/model/sections.ts',
  ].flatMap((name) =>
    captures(readText(join(app, name)), /\bpath:\s*['"](\/[^'"]+)['"]/g),
  );
  const db = join(app, 'backend/src/main/resources/db/sqlite');
  const schema = readdirSync(db)
    .filter((p) => /^schema-v\d+\.sql$/.test(p))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .at(-1);
  if (!schema) throw Error('Не найдена схема SQLite');
  const tables = captures(
    readText(join(db, schema)),
    /CREATE TABLE (?:IF NOT EXISTS )?(\w+)/gi,
  );
  return { pages, read, routes, endpoints, tables };
}

export function validate({ pages, read, routes, endpoints, tables }) {
  const errors = [];

  const links = new Map();
  const code = new Set();
  const screens = [];
  let diagrams = 0;
  for (const [name, body] of pages) {
    const targets = [];
    links.set(name, targets);
    if (!body.trim()) errors.push(name + ' пуст');
    if ((body.match(/^```/gm) ?? []).length % 2)
      errors.push(name + ' незакрытый блок');
    diagrams += (body.match(/^```mermaid$/gm) ?? []).length;
    for (const [, script] of body.matchAll(
      /\bnpm(?:\.cmd)? run ([a-z0-9:-]+)/gi,
    )) {
      if (
        !Object.hasOwn(
          JSON.parse(read('package.json') ?? '{}').scripts ?? {},
          script,
        )
      )
        errors.push(name + ' неизвестная команда npm run ' + script);
    }
    for (const [, script] of body.matchAll(
      /\b(?:node|bash) ((?:scripts|deploy|docs\/tools)\/[a-zA-Z0-9-]+\.(?:mjs|sh))\b/g,
    )) {
      if (read(script) === undefined)
        errors.push(name + ' отсутствует сценарий ' + script);
    }
    const prose = body.replace(/^```[^\n]*\n[\s\S]*?^```/gm, '');
    let test = false,
      implementation = false;
    for (const [, label, url] of prose.matchAll(
      /\[([^\]\n]+)\]\(([^)\n]+)\)/g,
    )) {
      if (/^https?:\/\//.test(url)) continue;
      const local = posix.normalize(
        posix.join('docs', posix.dirname(name), url.split('#')[0]),
      );
      if (codePath.test(local)) {
        const path = local;
        if (
          !path ||
          path.includes('..') ||
          /[\\:]/.test(path) ||
          path.startsWith('/')
        ) {
          errors.push(name + ' неверный путь ' + path);
          continue;
        }
        code.add(path);
        const source = read(path);
        if (source === undefined) {
          errors.push(name + ' отсутствует ' + path);
          continue;
        }
        const symbol = label.replaceAll('`', '').split('#')[1];
        if (
          symbol &&
          (!/^\w+$/.test(symbol) ||
            !new RegExp(
              '^\\s*(?:(?:private|public|protected|static|final|synchronized)\\s+)*(?!return\\b|new\\b)[\\w.\\[\\]]+(?:<[^;(){}\\n]+>)?\\s+' +
                symbol +
                '\\s*\\(',
              'm',
            ).test(source))
        ) {
          errors.push(name + ' нет символа ' + path + '#' + symbol);
        }
        if (/^(tests\/|backend\/src\/test\/)/.test(path)) test = true;
        else implementation = true;
      } else {
        if (
          /^openspec\//.test(local) ||
          ['AGENTS.md', 'standard.lock.json', 'docs/project.json'].includes(
            local,
          )
        ) {
          if (read(local) === undefined)
            errors.push(name + ' отсутствует ' + local);
          continue;
        }
        const path = posix.normalize(
          posix.join(
            posix.dirname(name),
            url.split('#')[0] || posix.basename(name),
          ),
        );
        if (!pages.has(path)) errors.push(name + ' неверная ссылка ' + url);
        else targets.push(path);
      }
    }
    if (/^(modules|screens|flows)\//.test(name)) {
      if (!test || !implementation)
        errors.push(name + ' нужны ссылки на реализацию и тест');
    }
    if (name.startsWith('screens/')) {
      const route = body.match(/^# .+ · (\/\S+)\s*$/m)?.[1];
      if (route) screens.push(route);
      else errors.push(name + ' укажите маршрут в заголовке');
    }
  }
  const visited = new Set(['README.md']);
  for (const path of visited)
    for (const next of links.get(path) ?? []) visited.add(next);
  for (const path of pages.keys())
    if (!visited.has(path)) errors.push(path + ' недостижим из README');
  function compare(label, expected, documented) {
    const actual = new Set(documented);
    for (const key of new Set(expected))
      if (!actual.has(key)) errors.push(label + ' без описания ' + key);
    for (const key of actual)
      if (!expected.includes(key)) errors.push(label + ' устарел ' + key);
    if (actual.size !== documented.length) errors.push(label + ' дубликат');
    if (!expected.length) errors.push(label + ' источник пуст');
  }
  compare('Экран', routes, screens);
  compare(
    'HTTP',
    endpoints,
    captures(
      pages.get('reference/api.md') ?? '',
      /^\|\s*`([A-Z]+ \/\S+?)`\s*\|/gm,
    ),
  );
  compare(
    'SQLite',
    tables,
    captures(
      pages.get('reference/data-model.md') ?? '',
      /^\|\s*`(\w+)`\s*\|/gm,
    ),
  );
  return {
    pages: pages.size,
    code: code.size,
    diagrams,
    screens: screens.length,
    endpoints: endpoints.length,
    tables: tables.length,
    errors,
  };
}

if (import.meta.main) {
  const result = validate(
    inputs(
      resolve(import.meta.dirname, '..'),
      resolve(import.meta.dirname, '../..'),
    ),
  );
  console.log(JSON.stringify(result, null, 2));
  if (result.errors.length) process.exitCode = 1;
}
