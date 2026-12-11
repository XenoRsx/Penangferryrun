import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
});

globalThis.window = dom.window;
globalThis.document = dom.window.document;
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.Node = dom.window.Node;
globalThis.MouseEvent = dom.window.MouseEvent;
globalThis.Event = dom.window.Event;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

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
const byText = (root, text, selector = 'button') =>
  [...root.querySelectorAll(selector)].find((n) => n.textContent.trim() === text);
const byTextContains = (root, text, selector = 'button') =>
  [...root.querySelectorAll(selector)].find((n) => n.textContent.includes(text));

const setValue = async (el, value) => {
  const setter = Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, 'value').set;
  await act(async () => {
    setter.call(el, value);
    el.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  });
};

try {
  const mods = await Promise.all([
    server.ssrLoadModule('/src/components/AdminPage.jsx'),
    server.ssrLoadModule('/src/data/eventData.js'),
    server.ssrLoadModule('/src/data/merchData.js'),
    server.ssrLoadModule('/src/data/siteStore.js'),
  ]);
  const AdminPage = mods[0].default;
  const { INITIAL_RUNNERS, RACE_RESULTS } = mods[1];
  const { DEFAULT_MERCH_PRODUCTS } = mods[2];
  const { DEFAULT_CURRENT_EVENT } = mods[3];

  let products = DEFAULT_MERCH_PRODUCTS.map((p) => ({ ...p }));
  const orders = [
    { orderRef: 'MRC-OLD002', total: 30, billing: { fullName: 'Legacy Buyer' }, shipped: false },
    {
      orderRef: 'MRC-NEW003',
      paidAt: '2026-02-02 11:00',
      bank: 'Maybank2u',
      fpxTxnId: 'FPX777',
      items: [{ id: 'tee', name: 'TEE', size: 'M', color: 'Red', qty: 2, price: 55 }],
      subtotal: 110,
      tax: 6.6,
      shipping: 10,
      total: 126.6,
      billing: { fullName: 'New Buyer' },
      shipped: true,
    },
  ];

  const container = document.getElementById('root');
  const root = createRoot(container);

  const render = async () => {
    await act(async () => {
      root.render(
        React.createElement(AdminPage, {
          isAdminAuthed: true,
          onLoginSuccess() {},
          onLogout() {},
          participants: [
            ...INITIAL_RUNNERS,
            { bib: 'REG-9', fullName: 'DB Runner', category: '10KM', size: 'L', amount: 100 },
            { fullName: 'Rokok' },
          ],
          onToggleKitCollected() {},
          onUpdateParticipant() {},
          merchOrders: orders,
          onToggleOrderShipped() {},
          onBackHome() {},
          currentEvent: DEFAULT_CURRENT_EVENT,
          setCurrentEvent() {},
          results: RACE_RESULTS,
          setResults() {},
          products,
          setProducts: (next) => {
            products = next;
            render();
          },
        })
      );
    });
  };

  await render();
  check('dashboard renders', container.textContent.includes('Participant & Kit Verification'));
  check('participants tab default', container.textContent.includes('Total Participants'));

  // --- Orders tab ---
  await click(byTextContains(container, 'Merchandise Orders'));
  check('orders tab renders stats', container.textContent.includes('Total Orders'));
  check('orders tab shows both orders', container.textContent.includes('MRC-OLD002'));
  check('order without items shows fallback text', container.textContent.includes('No item details'));

  const detailButtons = [...container.querySelectorAll('button')].filter(
    (b) => b.textContent.trim() === 'Details'
  );
  await click(detailButtons[0]);
  check('order modal opens without crash', container.textContent.includes('Shipping Address'));
  check('modal shows empty-items notice', container.textContent.includes('No item details recorded'));
  await click(byText(container, 'Close'));
  check('order modal closes', !container.textContent.includes('No item details recorded'));

  // --- Catalog tab ---
  await click(byTextContains(container, 'Merchandise Catalog'));
  check('catalog tab renders', container.textContent.includes('Merchandise Items'));

  const beforeCount = container.querySelectorAll('input[type="text"]').length;
  await click(byTextContains(container, '+ Add New Item'));
  const afterCount = container.querySelectorAll('input[type="text"]').length;
  check('add new item adds a row', afterCount === beforeCount + 2);
  check('new item persisted', products.some((p) => p.name === 'NEW MERCHANDISE ITEM (TBA)'));

  await click(byTextContains(container, 'Set All Non-Tee Items'));
  check('bulk coming soon works', products.filter((p) => p.comingSoon).length >= products.length - 1);

  const firstNameInput = container.querySelector('input[type="text"]');
  await setValue(firstNameInput, 'PENANG FERRY HERITAGE TEE 2026');
  check('edit product name works', products[0].name === 'PENANG FERRY HERITAGE TEE 2026');

  await click(byTextContains(container, 'Set Coming Soon'));
  check(
    'set coming soon works',
    products[0].comingSoon === true && products[0].images[0] === 'COMING_SOON'
  );

  const deleteButtons = [...container.querySelectorAll('button')].filter(
    (b) => b.textContent.trim() === 'Delete'
  );
  const beforeDelete = products.length;
  await click(deleteButtons[deleteButtons.length - 1]);
  check('delete product works', products.length === beforeDelete - 1);

  // --- Participants search ---
  await click(byTextContains(container, 'Participants ('));
  const search = container.querySelector('#participantSearch');
  await setValue(search, 'rokok');
  check('search tolerates incomplete record', container.textContent.includes('Rokok'));
  await setValue(search, 'REG-9');
  check('search works for db runner', container.textContent.includes('DB Runner'));
  await setValue(search, '');

  // --- Site editor tab ---
  await click(byTextContains(container, 'Site Editor'));
  check('site editor renders', container.textContent.length > 500);

  await act(async () => root.unmount());
} catch (e) {
  console.log('THROWN:', e?.message);
  console.log(e?.stack?.split('\n').slice(0, 6).join('\n'));
} finally {
  await server.close();
}

let failed = 0;
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}`);
  if (!r.ok) failed += 1;
}
console.log(`\n${results.length - failed}/${results.length} checks passed`);
if (failed > 0) process.exitCode = 1;
