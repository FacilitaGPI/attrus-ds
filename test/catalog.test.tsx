/** Every component page is reachable from the catalog, and its stylesheet is listed in the README. */
import fs from 'fs';
import path from 'path';

const read = (file: string) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

const PAGES = [
  'account-details', 'admin-layout', 'app-footer', 'conversation', 'email', 'error-summary', 'flow-graph', 'instructions-editor',
  'numbered-sections', 'secret', 'spend-limit', 'version-compare', 'wizard',
];

it.each(['preview/index.html', 'preview/components.html'])('%s has one card per new component', (file) => {
  const doc = new DOMParser().parseFromString(read(file), 'text/html');
  PAGES.forEach((page) => {
    expect([page, doc.querySelectorAll(`a.ds-card[href="${page}.html"]`).length]).toEqual([page, 1]);
    expect(fs.existsSync(path.join(__dirname, '../preview', `${page}.html`))).toBe(true);
  });
});

it('names the file at the foot of each new component card in components.html', () => {
  const doc = new DOMParser().parseFromString(read('preview/components.html'), 'text/html');
  // the cards added with this catalog update
  ['account-details', 'app-footer', 'email', 'flow-graph', 'instructions-editor', 'numbered-sections', 'secret', 'spend-limit', 'version-compare'].forEach((page) => {
    expect(doc.querySelector(`a.ds-card[href="${page}.html"] .ds-card-foot`)?.textContent).toBe(`${page}.html`);
  });
});

it('the README lists the stylesheet of every new component', () => {
  const list = read('README.md').split('Available component stylesheets:')[1].split('###')[0];
  // email is an HTML layout, not a stylesheet
  PAGES.filter((page) => page !== 'email').forEach((page) => expect(list).toContain(`\`${page}\``));
});
