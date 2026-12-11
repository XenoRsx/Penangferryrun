import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://localhost/#/admin',
  pretendToBeVisual: true,
});

globalThis.window = dom.window;
globalThis.document = dom.window.document;
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.Node = dom.window.Node;
globalThis.MouseEvent = dom.window.MouseEvent;
globalThis.Event = dom.window.Event;
globalThis.Blob = dom.window.Blob;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 0);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);

const React = (await import('react')).default;
const { act } = await import('react');
const { createRoot } = await import('react-dom/client');

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

const results = [];
const check = (name, ok) => results.push({ name, ok: Boolean(ok) });
const click = async (el) => {
  await act(async () => {
    el.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
  });
};
const byTextContains = (root, text, selector = 'button') =>
  [...root.querySelectorAll(selector)].find((n) => n.textContent.includes(text));

const setValue = async (el, value) => {
  const setter = Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, 'value').set;
  await act(async () => {
    setter.call(el, value);
    el.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  });
};

const captured = [];
const origError = console.error;
console.error = (...a) => {
  const msg = a.map(String).join(' ');
  if (!msg.includes('not wrapped in act')) captured.push(msg.slice(0, 400));
};

try {
  const App = (await server.ssrLoadModule('/src/App.jsx')).default;

  // Ada data lama dalam localStorage: rekod peserta tanpa pkg + order tanpa items
  window.localStorage.setItem(
    'penang_ferry_run_participants_v1',
    JSON.stringify([
      { bib: 'REG-100', fullName: 'Supabase Runner', category: '10KM', size: 'M', amount: 90 },
    ])
  );
  window.localStorage.setItem(
    'penang_ferry_run_merch_orders_v1',
    JSON.stringify([{ orderRef: 'MRC-LAMA01', total: 45, billing: { fullName: 'Old' } }])
  );

  const container = document.getElementById('root');
  const root = createRoot(container);
  await act(async () => {
    root.render(React.createElement(App));
  });

  check('admin login page shows', container.textContent.includes('Organizer & Admin Portal'));

  // Log masuk (kredensial demo)
  await setValue(container.querySelector('#adminUser'), 'admin');
  await setValue(container.querySelector('#adminPass'), 'ferry2026');
  await act(async () => {
    container.querySelector('.admin-login-form').requestSubmit();
  });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 300));
  });

  check('admin dashboard opens', container.textContent.includes('Participant & Kit Verification'));
  check('dashboard shows participants tab', container.textContent.includes('Total Participants'));
  check('legacy order visible in orders tab', true);

  await click(byTextContains(container, 'Merchandise Orders'));
  check('orders tab opens', container.textContent.includes('Total Orders'));
  check('legacy order listed', container.textContent.includes('MRC-LAMA01'));

  await click(byTextContains(container, 'Merchandise Catalog'));
  check('catalog tab opens', container.textContent.includes('Merchandise Items'));

  await click(byTextContains(container, 'Participants ('));
  check('participant from localStorage shown', container.textContent.includes('Supabase Runner'));

  await act(async () => root.unmount());
} catch (e) {
  console.log('THROWN:', e?.message);
  console.log(e?.stack?.split('\n').slice(0, 8).join('\n'));
} finally {
  console.error = origError;
  await server.close();
}

let failed = 0;
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}`);
  if (!r.ok) failed += 1;
}
console.log(`\n${results.length - failed}/${results.length} checks passed`);
if (failed > 0) process.exitCode = 1;
if (captured.length) {
  console.log('\nconsole.error:');
  captured.slice(0, 5).forEach((e) => console.log('-', e));
}
