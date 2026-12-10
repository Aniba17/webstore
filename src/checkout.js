/* My Kit (checkout.html).
   Items come from the quote list on catalogue.html (localStorage "je_qb"); quantities are kept here ("je_kit").
   Removing an item here also removes it from the catalogue's quote list, so both pages always agree. */
const B = { name: 'Jajopore Enterprises', wa: '920000000000' };   // keep in sync with index.html / category.js / catalogue.html
const CUR = '₹';                                                   // only used when an item has a price
const DEMO = true;   // SAMPLE: shows the three design items when the kit and the quote list are both empty. Set to false before going live.

/* Catalogue products by id (keep in sync with the data rows in catalogue.html). Colours are what is offered, not a chosen variant. */
const CAT = {
  1: { name: 'Performance Training T-Shirt', colors: 'Blue / Black / White', img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=240&q=80' },
  2: { name: 'Classic Cotton Polo Shirt', colors: 'Navy / White / Red', img: 'https://images.unsplash.com/photo-1625910513413-5fc3b6f7c4b1?auto=format&fit=crop&w=240&q=80' },
  3: { name: 'Essential Training Shorts', colors: 'Black / Navy', img: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=240&q=80' },
  4: { name: 'Performance Crew Socks', colors: 'Black / White', img: 'https://images.unsplash.com/photo-1586350977771-b3b0abc6a7c7?auto=format&fit=crop&w=240&q=80' },
  5: { name: 'Classic Training Hoodie', colors: 'Black / Olive / Navy', img: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=240&q=80' },
  6: { name: 'Dynamic Training Jogger', colors: 'Black / Grey', img: 'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?auto=format&fit=crop&w=240&q=80' },
  7: { name: 'Lightweight Track Jacket', colors: 'Olive / Black / Navy', img: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=240&q=80' },
  8: { name: 'Everyday Performance Top', colors: 'Black / White / Red', img: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=240&q=80' },
  9: { name: 'Essential Zip Sweatshirt', colors: 'Grey / Black', img: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=240&q=80' },
  10: { name: 'Core Training Pant', colors: 'Black / Navy', img: 'https://images.unsplash.com/photo-1506629905607-d9a8d7b0f9f0?auto=format&fit=crop&w=240&q=80' },
  11: { name: "Women's Active Leggings", colors: 'Black / Navy', img: 'https://images.unsplash.com/photo-1506629905607-d9a8d7b0f9f0?auto=format&fit=crop&w=240&q=80' },
  12: { name: 'Team Training Tracksuit', colors: 'Navy / Black / Olive', img: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=240&q=80' }
};
const SAMPLE = {
  's-tee':    { name: 'Performance Training T-Shirt', variant: 'Black • Size: M',       price: 1299, img: CAT[1].img },
  's-pant':   { name: 'Performance Track Pant',       variant: 'Bottle Green • Size: M', price: 1499, img: CAT[10].img },
  's-jacket': { name: 'Performance Zip Jacket',       variant: 'Black • Size: M',       price: 1999, img: CAT[7].img }
};
const info = k => k[0] === 's' ? SAMPLE[k] : k[0] === 'f' ? {} :   /* 'f' = fitting-room item from store.html: name, variant, price, cur, img travel with the item */
   CAT[k.slice(1)] && { name: CAT[k.slice(1)].name, variant: 'Colours: ' + CAT[k.slice(1)].colors, img: CAT[k.slice(1)].img };

const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: kit just won't persist */ } }
};
const $ = id => document.getElementById(id);
const fmt = (n, c = CUR) => c + n.toLocaleString('en-IN');

/* ---------- state ---------- */
let kit = store.get('je_kit', []).filter(i => info(i.key));          // [{ key: 'p7' | 's-tee', qty }]
const qb = store.get('je_qb', {});                                    // { [productId]: '' } from catalogue.html
Object.keys(qb).forEach(id => { const key = 'p' + id; if (CAT[id] && !kit.some(i => i.key === key)) kit.push({ key, qty: 1 }); });
if (kit.some(i => 'pf'.includes(i.key[0]))) kit = kit.filter(i => 'pf'.includes(i.key[0]));   // real items replace the samples
else if (DEMO && !kit.length && !store.get('je_kit_seeded', false)) { kit = Object.keys(SAMPLE).map(key => ({ key, qty: 1 })); store.set('je_kit_seeded', true); }
let sent = false;

function save() { store.set('je_kit', kit); }
function dropFromQuoteList(key) {
  if (key[0] !== 'p') return;
  const cur = store.get('je_qb', {}); delete cur[key.slice(1)]; store.set('je_qb', cur);
}

/* ---------- render ---------- */
const rows = () => kit.map(i => ({ ...i, ...info(i.key) }));

function quoteUrl(r) {
  const lines = r.map(x => `• ${x.name} (${x.variant}) × ${x.qty}`).join('\n');
  const text = `Hello ${B.name}, I would like a quotation for my kit:\n${lines}\nPlease share MOQ, lead time, shipping and final pricing.`;
  return 'https://wa.me/' + B.wa + '?text=' + encodeURIComponent(text);
}

function render(focus) {
  const r = rows(), count = r.reduce((s, x) => s + x.qty, 0), priced = r.length > 0 && r.every(x => x.price);
  $('count').textContent = count;
  $('has').hidden = !r.length;
  $('empty').hidden = !!r.length;
  $('list').innerHTML = r.map(x => `<div class="k-row">
  <div class="k-th"><img src="${x.img}" alt="${x.name}" width="96" height="104" loading="lazy"></div>
  <div class="k-in"><div class="k-nm">${x.name}</div><div class="k-vr">${x.variant}</div><div class="k-un">${x.price ? fmt(x.price, x.cur) : 'Price on quote'}</div></div>
  <div class="k-qty">
    <button type="button" class="qb" data-act="dec" data-k="${x.key}" aria-label="Decrease quantity of ${x.name}">−</button>
    <span aria-live="polite">${x.qty}</span>
    <button type="button" class="qb" data-act="inc" data-k="${x.key}" aria-label="Increase quantity of ${x.name}">+</button>
  </div>
  <div class="k-ln2">${x.price && x.qty > 1 ? fmt(x.price * x.qty, x.cur) : ''}</div>
  <button type="button" class="ib" data-act="rm" data-k="${x.key}" aria-label="Remove ${x.name}">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>
  </button>
</div>`).join('');
  $('subL').textContent = `Subtotal (${count} ${count === 1 ? 'Item' : 'Items'})`;
  $('subT').textContent = priced ? fmt(r.reduce((s, x) => s + x.price * x.qty, 0), r[0].cur) : 'On quote';
  $('sent').hidden = !(sent && r.length);
  const q = $('quote');
  q.href = r.length ? quoteUrl(r) : '#';
  q.setAttribute('aria-disabled', r.length ? 'false' : 'true');
  if (focus) { const el = $('list').querySelector(`[data-act="${focus.act}"][data-k="${focus.key}"]`); if (el) el.focus(); }
}

/* ---------- events ---------- */
$('list').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const key = b.dataset.k, act = b.dataset.act, it = kit.find(i => i.key === key); if (!it) return;
  if (act === 'dec') it.qty = Math.max(1, it.qty - 1);
  else if (act === 'inc') it.qty = Math.min(99, it.qty + 1);
  else { kit = kit.filter(i => i.key !== key); dropFromQuoteList(key); }
  save(); render(act === 'rm' ? null : { act, key });
});
$('rmAll').addEventListener('click', () => { kit.forEach(i => dropFromQuoteList(i.key)); kit = []; save(); render(); });
$('quote').addEventListener('click', e => { if (!kit.length) { e.preventDefault(); return; } sent = true; $('sent').hidden = false; });

/* back links: to the store when the kit holds fitting-room items, else to the catalogue */
const BACK = kit.some(i => i.key[0] === 'f') ? 'store.html' : 'catalogue.html';
document.querySelectorAll('a[href="catalogue.html"]').forEach(a => { a.href = BACK; });

render();
