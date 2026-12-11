import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
});

globalThis.window = dom.window;
globalThis.document = dom.window.document;
Object.defineProperty(globalThis, 'navigator', {
  value: dom.window.navigator,
  configurable: true,
});
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.Node = dom.window.Node;
globalThis.MouseEvent = dom.window.MouseEvent;
globalThis.Event = dom.window.Event;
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

const click = async (el) => {
  await act(async () => {
    el.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
  });
};

const byText = (root, text, selector = 'button') =>
  [...root.querySelectorAll(selector)].find((n) => n.textContent.trim() === text);

let errors = [];
const originalError = console.error;
console.error = (...args) => {
  errors.push(args.map(String).join(' '));
  originalError(...args);
};

try {
  const [{ default: AdminPage }, { INITIAL_RUNNERS, RACE_RESULTS }, { DEFAULT_MERCH_PRODUCTS }, { DEFAULT_CURRENT_EVENT }] =
    await Promise.all([
      server.ssrLoadModule('/src/components/AdminPage.jsx'),
      server.ssrLoadModule('/src/data/eventData.js'),
      server.ssrLoadModule('/src/data/merchData.js'),
      server.ssrLoadModule('/src/data/siteStore.js'),
    ]);

  const orders = [
    {
      orderRef: 'MRC-123456',
      receiptNo: 'TXN-MERCH-654321',
      fpxTxnId: 'FPX12345678',
      paidAt: '2026-01-01 10:00',
      bank: 'Maybank2u',
      items: [
        { id: 'tee', name: 'PENANG FERRY HERITAGE TEE', category: 'APPAREL', size: 'M', color: 'Red', qty: 2, price: 55 },
      ],
      subtotal: 110,
      tax: 6.6,
      shipping: 10,
      total: 126.6,
      billing: { fullName: 'Ali', email: 'ali@example.com', phone: '0123', address: 'Penang' },
      shipped: false,
    },
  ];

  let products = DEFAULT_MERCH_PRODUCTS.map((p) => ({ ...p }));
  const container = document.getElementById('root');
  const root = createRoot(container);

  const renderAdmin = async (authed) => {
    await act(async () => {
      root.render(
        React.createElement(AdminPage, {
          isAdminAuthed: authed,
          onLoginSuccess() {},
          onLogout() {},
          participants: INITIAL_RUNNERS,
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
          setProducts(next) {
            products = next;
          },
        })
      );
    });
  };

  await renderAdmin(false);
  console.log('login page rendered:', container.textContent.includes('Organizer & Admin Portal'));

  await renderAdmin(true);
  console.log('dashboard rendered:', container.textContent.includes('Participant & Kit Verification'));
  console.log('participants tab rows:', container.querySelectorAll('tbody tr').length);

  const tabClick = async (label) => {
    const btn = [...container.querySelectorAll('[role="tab"]')].find((b) =>
      b.textContent.includes(label)
    );
    await click(btn);
    console.log(`tab "${label}" ok:`, Boolean(btn));
  };

  await tabClick('Merchandise Orders');
  console.log('orders tab shows order:', container.textContent.includes('MRC-123456'));

  await tabClick('Merchandise Catalog');
  console.log('catalog tab items:', container.querySelectorAll('input[type="text"]').length);

  await tabClick('Site Editor');
  console.log('editor tab rendered:', container.textContent.includes('Site') || Boolean(container.querySelector('.site-editor')));

  // Buka modal detail pesanan
  await tabClick('Merchandise Orders');
  await click(byText(container, 'Details'));
  console.log('order modal:', container.textContent.includes('Shipping Address'));

  await act(async () => root.unmount());
} catch (e) {
  console.log('THROWN:', e?.message);
  console.log(e?.stack?.split('\n').slice(0, 6).join('\n'));
} finally {
  await server.close();
}

const realErrors = errors.filter((e) => !e.includes('not wrapped in act'));
if (realErrors.length) {
  console.log('\nCONSOLE ERRORS:');
  realErrors.slice(0, 10).forEach((e) => console.log('-', e.slice(0, 400)));
}
