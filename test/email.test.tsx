/**
 * Transactional email layout: what `npm run build` publishes must survive mail
 * clients (tables, inline styles, no CSS variables) and follow the tokens.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..');
const read = (file: string) => readFileSync(join(root, file), 'utf8');

const VARIANTS = { information: 'info', alert: 'warning', error: 'danger', success: 'success' };
const SLOTS = [
  'action_label', 'action_url', 'badge_label', 'closing', 'footer_notice', 'footer_reason',
  'greeting', 'intro', 'lang', 'note_body', 'note_title', 'preheader', 'row_label', 'row_value',
  'sender_name', 'subject', 'title',
];

const slotsIn = (html: string) =>
  [...new Set([...html.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]))].sort();

const paletteValue = (name: string) =>
  read('src/tokens/palette.css').match(new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6})`))![1];

const luminance = (rgb: string) =>
  rgb.match(/\d+/g)!.slice(0, 3)
    .map((c) => Number(c) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);

const contrast = (a: string, b: string) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

const backgroundOf = (el: HTMLElement | null): string =>
  el!.style.backgroundColor || backgroundOf(el!.parentElement);

const colorOf = (el: HTMLElement | null): string => el!.style.color || colorOf(el!.parentElement);

beforeAll(() => {
  execFileSync('node', ['scripts/build.mjs'], { cwd: root, stdio: 'pipe' });
}, 60000);

test('the source takes every colour and size from a token', () => {
  const source = read('src/email/layout.html');
  expect(source).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  // Structural sizes only: widths, breakpoint, note rule and the hidden preheader.
  const literals = [...source.matchAll(/(\d+)px/g)].map((m) => m[1]);
  expect([...new Set(literals)].sort()).toEqual(['1', '3', '600', '620']);
  expect(source).not.toMatch(/(font-weight|font-family):(?!var\()/);
});

test('the package exports the folder the build writes', () => {
  expect(JSON.parse(read('package.json')).exports['./email/*']).toBe('./dist/email/*');
});

test('the preview contract lists exactly the slots of the template', () => {
  const api = read('preview/email.html').match(/id="ds-api">(.*?)<\/script>/)![1];
  expect(JSON.parse(api).props.map((p: { name: string }) => p.name).sort()).toEqual(SLOTS);
});

describe.each(Object.entries(VARIANTS))('%s', (variant, tone) => {
  const html = () => read(`dist/email/${variant}.html`);
  const parse = () => new DOMParser().parseFromString(html(), 'text/html');

  test('is static: resolved values, no script and no remote content', () => {
    expect(html()).not.toMatch(/var\(|color-mix|calc\(|\{\{tone\}\}|undefined/);
    expect(html()).not.toMatch(/<(script|link|img|iframe|form)\b|@import|url\(|https?:\/\//i);
    expect(slotsIn(html())).toEqual(SLOTS);
  });

  test('is laid out with presentation tables inside a 600px container', () => {
    const doc = parse();
    const tables = [...doc.querySelectorAll('table')];
    expect(tables.length).toBeGreaterThan(1);
    tables.forEach((t) => expect(t.getAttribute('role')).toBe('presentation'));
    expect(tables[1].getAttribute('width')).toBe('600');
    expect(tables[1].style.maxWidth).toBe('600px');
    expect(doc.querySelectorAll('h1')).toHaveLength(1);
    expect(doc.querySelectorAll('a')).toHaveLength(1);
    expect(doc.querySelectorAll('div:not([style*="display:none"])')).toHaveLength(0);
  });

  test('keeps the optional blocks removable as whole rows', () => {
    for (const block of ['row', 'note']) {
      const match = html().match(new RegExp(`<!-- begin:${block} -->([\\s\\S]*?)<!-- end:${block} -->`));
      expect(match![1].trim()).toMatch(/^<tr>[\s\S]*<\/tr>$/);
      expect(slotsIn(match![1]).every((slot) => slot.startsWith(`${block}_`))).toBe(true);
    }
  });

  test('uses the tone of the variant and the brand on header and button', () => {
    const rgb = (name: string) => {
      const probe = document.createElement('i');
      probe.style.color = paletteValue(name);
      return probe.style.color;
    };
    const cells = [...parse().querySelectorAll('td')];
    const badge = cells.find((td) => td.textContent === '{{badge_label}}')!;
    const header = cells.find((td) => td.textContent === '{{sender_name}}')!;
    expect(badge.style.color).toBe(rgb(`--color-${tone}-700`));
    expect(badge.style.backgroundColor).toBe(rgb(`--color-${tone}-50`));
    expect(header.style.backgroundColor).toBe(rgb('--color-brand-primary-500'));
    expect(backgroundOf(parse().querySelector('a'))).toBe(rgb('--color-brand-primary-500'));
  });

  test('keeps every text at 4.5:1 or more against its background', () => {
    const texts = [...parse().body.querySelectorAll<HTMLElement>('td, p, h1, a')].filter((el) =>
      [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()),
    );
    expect(texts.length).toBeGreaterThan(10);
    texts.forEach((el) => {
      expect([el.textContent, contrast(colorOf(el), backgroundOf(el)) >= 4.5]).toEqual([el.textContent, true]);
    });
  });
});
