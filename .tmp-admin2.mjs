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

const scenarios = [];
let AdminPage;
let INITIAL_RUNNERS;
let RACE_RESULTS;
let DEFAULT_MERCH_PRODUCTS;
let DEFAULT_CURRENT_EVENT;

const mountAdmin = async (props, hostId) => {
  const host = document.getElementById(hostId);
  const root = createRoot(host);
  const captured = [];
  const origErr = console.error;
  console.error = (...a) => {
    const msg = a.map(String).join(' ');
    if (!msg.includes('not wrapped in act')) captured.push(msg.slice(0, 300));
  };
  let threw = null;
  try {
    await act(async () => {
      root.render(React.createElement(AdminPage, props));
    });
  } catch (e) {
    threw = e?.message;
  }
  console.error = origErr;
  return { root, host, captured, threw };
};

try {
  const mods = await Promise.all([
    server.ssrLoadModule('/src/components/AdminPage.jsx'),
    server.ssrLoadModule('/src/data/eventData.js'),
    server.ssrLoadModule('/src/data/merchData.js'),
    server.ssrLoadModule('/src/data/siteStore.js'),
  ]);
  AdminPage = mods[0].default;
  INITIAL_RUNNERS = mods[1].INITIAL_RUNNERS;
  RACE_RESULTS = mods[1].RACE_RESULTS;
  DEFAULT_MERCH_PRODUCTS = mods[2].DEFAULT_MERCH_PRODUCTS;
  DEFAULT_CURRENT_EVENT = mods[3].DEFAULT_CURRENT_EVENT;

  const baseProps = (over = {}) => ({
    isAdminAuthed: true,
    onLoginSuccess() {},
    onLogout() {},
    participants: INITIAL_RUNNERS,
    onToggleKitCollected() {},
    onUpdateParticipant() {},
    merchOrders: [],
    onToggleOrderShipped() {},
    onBackHome() {},
    currentEvent: DEFAULT_CURRENT_EVENT,
    setCurrentEvent() {},
    results: RACE_RESULTS,
    setResults() {},
    products: DEFAULT_MERCH_PRODUCTS.map((p) => ({ ...p })),
    setProducts() {},
    ...over,
  });

  scenarios.push(
    { name: 'data bersih (INITIAL_RUNNERS)', props: baseProps() },
    {
      name: 'peserta dari Supabase: tiada pkg + category 10KM',
      props: baseProps({
        participants: [
          {
            id: 'REG-1',
            regId: 'REG-1',
            bib: 'REG-1',
            fullName: 'DB Runner',
            category: '10KM',
            size: 'M',
            amount: 120,
            kitCollected: false,
          },
        ],
      }),
    },
    {
      name: 'peserta tiada bib/pkg/category langsung',
      props: baseProps({ participants: [{ fullName: 'Rokok', email: 'x@y.com' }] }),
    },
    {
      name: 'order tanpa items',
      props: baseProps({
        merchOrders: [
          {
            orderRef: 'MRC-OLD001',
            paidAt: '2026-01-01 10:00',
            total: 100,
            billing: { fullName: 'Old Buyer' },
            shipped: false,
          },
        ],
      }),
    },
    {
      name: 'order tiada orderRef',
      props: baseProps({
        merchOrders: [{ items: [], total: 10, billing: { fullName: 'No Ref' } }],
      }),
    },
    { name: 'products bukan array (objek)', props: baseProps({ products: { tee: {} } }) },
    { name: 'products undefined', props: baseProps({ products: undefined }) }
  );

  let idx = 0;
  for (const sc of scenarios) {
    const hostId = `host-${idx += 1}`;
    const host = document.createElement('div');
    host.id = hostId;
    document.body.appendChild(host);

    const { root, captured, threw } = await mountAdmin(sc.props, hostId);
    const text = host.textContent;
    console.log(`\n### ${sc.name}`);
    console.log('  rendered dashboard:', text.includes('Participant & Kit Verification'));
    console.log('  threw:', threw || '-');
    if (captured.length) captured.slice(0, 2).forEach((e) => console.log('  console.error:', e));

    if (!threw) {
      // cuba buka tab Orders + Catalog
      const tab = (label) =>
        [...host.querySelectorAll('[role="tab"]')].find((b) => b.textContent.includes(label));
      for (const label of ['Merchandise Orders', 'Merchandise Catalog']) {
        const btn = tab(label);
        try {
          await act(async () => {
            btn.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
          });
          console.log(`  tab "${label}" ok`);
        } catch (e) {
          console.log(`  tab "${label}" CRASH:`, e?.message);
        }
      }
      console.log('  content after tabs length:', host.textContent.length);
    }

    await act(async () => root.unmount());
  }
} catch (e) {
  console.log('THROWN (setup):', e?.message);
  console.log(e?.stack?.split('\n').slice(0, 8).join('\n'));
} finally {
  await server.close();
}
