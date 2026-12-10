import { B, CATEGORIES, PRODUCTS, FEATURED, ALL_SIZES, CUSTOM, GENDERS, KIND_LABEL } from './catalogue-data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wa = t => 'https://wa.me/' + B.wa + '?text=' + encodeURIComponent(t);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: wishlist just won't persist */ } }
};

/* ---------- garment illustrations (stand-ins until product photos are registered in IMG) ---------- */
const mix = (h, t, a) => {
  const p = s => { if (s.length === 4) s = '#' + [...s.slice(1)].map(c => c + c).join(''); return [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); }, A = p(h), T = p(t);
  return '#' + A.map((v, i) => Math.round(v + (T[i] - v) * a).toString(16).padStart(2, '0')).join('');
};
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
const JK = 'M64 40 32 56 14 148l26 8 16-54v70h88v-70l16 54 26-8-18-92-32-16c-8 10-22 16-36 16S72 50 64 40z';
const JO = 'M60 20h80l12 156h-38L100 92 86 176H48z';
const LG = 'M64 18h72l-4 164h-24L100 84 92 182H68z';
const CR = 'M58 26h12c4 22 14 36 30 36s26-14 30-36h12l6 34c4 18 4 36 0 54-34 12-70 12-104 0-4-18-4-36 0-54z';
const TEE = 'M70 30 40 44 16 84l28 12 12-16v88h88V80l12 16 28-12-24-40-30-14c-8 14-20 20-30 20S78 44 70 30z';
const jacket = (l, d) => `<path d="${JK}"/><path stroke="none" d="M64 40h72v18H64z"/><path fill="${l}" d="M72 36l8-10c10 6 30 6 40 0l8 10c-8 12-48 12-56 0z"/><path fill="none" d="M100 54v118M56 160h88M66 132l4 24M134 132l-4 24"/>`;
const SHAPES = {
  tee: () => `<path d="${TEE}"/><path fill="none" d="M70 30c8 14 20 20 30 20s22-6 30-20"/>`,
  polo: (l, d) => `<path d="${TEE}"/><path fill="${l}" d="M70 30l16-8 14 24-10 8z"/><path fill="${l}" d="M130 30l-16-8-14 24 10 8z"/><path fill="none" d="M100 46v40"/><circle cx="100" cy="60" r="1.8" fill="${d}"/><circle cx="100" cy="74" r="1.8" fill="${d}"/>`,
  hoodie: (l, d) => `<path d="${JK}"/><path d="M72 44C70 14 130 14 128 44c-8 8-18 12-28 12S80 52 72 44z"/><path fill="${d}" fill-opacity=".35" stroke="none" d="M82 40c4-10 32-10 36 0-4 12-32 12-36 0z"/><path fill="none" d="M92 56v26M108 56v26M72 128h56l8 30H64zM56 162h88"/>`,
  jacket,
  tracksuit: (l, d) => `<g transform="translate(38 80) scale(.62)"><path d="${JO}"/><path fill="none" d="M60 34h80"/></g><g transform="translate(38 2) scale(.62)">${jacket(l, d)}</g>`,
  shorts: () => `<g transform="translate(100 100) scale(1.12) translate(-100 -96)"><path d="M44 52h112l16 88h-58L100 96l-14 44H28z"/><path fill="none" d="M44 66h112M92 66v14M108 66v14"/></g>`,
  joggers: () => `<path d="${JO}"/><path fill="none" d="M60 34h80M92 34v14M108 34v14M49 160h37M114 160h37"/>`,
  leggings: () => `<path d="${LG}"/><path fill="none" d="M64 32h72M100 84v-52"/>`,
  crop: () => `<g transform="translate(100 100) scale(1.35) translate(-100 -70)"><path d="${CR}"/><path fill="none" d="M48 98c34 12 70 12 104 0"/></g>`,
  set: () => `<g transform="translate(32 52) scale(.72)"><path d="${LG}"/><path fill="none" d="M64 32h72"/></g><g transform="translate(38 4) scale(.62)"><path d="${CR}"/><path fill="none" d="M48 98c34 12 70 12 104 0"/></g>`,
  all: (l, d) => [[40, 40], [112, 40], [40, 112], [112, 112]].map(([x, y]) => `<rect x="${x}" y="${y}" width="48" height="48" rx="9"/>`).join('')
};
function art(p, hex) {
  if (p.img) return `<img src="${esc(p.img)}" alt="" loading="lazy" decoding="async">`;
  const dark = lum(hex) < 0.3, d = dark ? mix(hex, '#fff', .3) : mix(hex, '#000', .3), l = dark ? mix(hex, '#fff', .14) : mix(hex, '#fff', .35);
  return `<svg viewBox="0 0 200 200" fill="${hex}" stroke="${d}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false">${SHAPES[p.kind](l, d)}</svg>`;
}

/* ---------- state ---------- */
const BY = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
const CAT = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));
const S = { q: '', cats: new Set(), gender: new Set(), size: new Set(), color: new Set(), fabric: new Set(), cust: new Set(), sort: 'feat', view: 'grid', saved: false };
const W = new Set(store.get('je-wish', []).filter(id => BY[id]));
const CMP = [];
const AC = {}; /* active colour index per product */
const inCat = (p, id) => (CAT[id].match ? CAT[id].match(p) : p.cat === id);
const any = (set, arr) => !set.size || arr.some(v => set.has(v));
const ok = p => (!S.cats.size || [...S.cats].some(id => inCat(p, id))) && any(S.gender, [p.gender]) && any(S.size, p.sizes) &&
  any(S.color, p.colors.map(c => c[0])) && any(S.fabric, [p.fabric]) && any(S.cust, p.custom) && (!S.saved || W.has(p.id)) && (!S.q || p.hay.includes(S.q));
const rank = { feat: p => (p.label === 'feat' ? 0 : p.label === 'new' ? 1 : 2), new: p => (p.label === 'new' ? 0 : 1) };
const SORTS = { feat: (a, b) => rank.feat(a) - rank.feat(b), new: (a, b) => rank.new(a) - rank.new(b), az: (a, b) => a.name.localeCompare(b.name), moq: (a, b) => a.moq - b.moq };
const range = s => (s.length > 1 ? s[0] + '–' + s[s.length - 1] : s[0]);
const custom = p => p.custom.slice(0, 2).join(', ') + (p.custom.length > 2 ? ' +' + (p.custom.length - 2) : '');
const meta = p => KIND_LABEL[p.kind] + ' · ' + GENDERS.find(g => g[0] === p.gender)[1];
const quoteUrl = (p, ci = AC[p.id] || 0) => wa(`Hello ${B.name}, I would like a quotation for:\n• ${p.name} (${p.fabric})\n• Colour: ${p.colors[ci][0]}\n• Sizes: ${range(p.sizes)}\n• Quantity: \nPlease share MOQ, pricing and lead time.`);

/* ---------- filter definitions (one object per group; the sidebar is generated from this) ---------- */
const fabrics = [...new Set(PRODUCTS.map(p => p.fabric))].sort();
const colours = [...new Map(PRODUCTS.flatMap(p => p.colors).map(c => [c[0], c])).values()];
const G = [
  { k: 'cats', t: 'Category', open: 1, opts: CATEGORIES.map(c => [c.id, c.name, PRODUCTS.filter(p => inCat(p, c.id)).length]) },
  { k: 'gender', t: 'Gender', open: 1, opts: GENDERS.map(([v, n]) => [v, n, PRODUCTS.filter(p => p.gender === v).length]) },
  { k: 'size', t: 'Size', type: 'chip', opts: ALL_SIZES.map(s => [s, s]) },
  { k: 'color', t: 'Colour', type: 'sw', opts: colours.map(c => [c[0], c[0], c[1]]) },
  { k: 'fabric', t: 'Fabric', opts: fabrics.map(f => [f, f, PRODUCTS.filter(p => p.fabric === f).length]) },
  { k: 'cust', t: 'Customization', opts: Object.values(CUSTOM).map(c => [c, c, PRODUCTS.filter(p => p.custom.includes(c)).length]) }
];
const label = (k, v) => G.find(g => g.k === k).opts.find(o => o[0] === v)[1];

/* ---------- renderers ---------- */
const ICON = {
  heart: '<svg class="hrt" viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/></svg>',
  cmp: '<svg viewBox="0 0 24 24"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/></svg>'
};
const swatches = (p, ci) => p.colors.map((c, i) => `<button type="button" class="sw" style="--c:${c[1]}" data-act="color" data-i="${i}" aria-pressed="${i === ci}" aria-label="${esc(c[0])}" title="${esc(c[0])}"></button>`).join('');

function card(p) {
  const ci = AC[p.id] || 0, w = W.has(p.id), c = CMP.includes(p.id);
  return `<article class="card" data-id="${p.id}">
<div class="im"><button type="button" class="imb" data-act="open" aria-label="View details: ${esc(p.name)}">${art(p, p.colors[ci][1])}</button>
${p.label ? `<span class="tag t-${p.label}">${p.label === 'new' ? 'New' : 'Featured'}</span>` : ''}
<div class="ctl"><button type="button" class="ib" data-act="wish" aria-pressed="${w}" aria-label="${w ? 'Remove from' : 'Add to'} wishlist: ${esc(p.name)}">${ICON.heart}</button><button type="button" class="ib" data-act="cmp" aria-pressed="${c}" aria-label="${c ? 'Remove from' : 'Add to'} comparison: ${esc(p.name)}">${ICON.cmp}</button></div></div>
<div class="cb"><h3><button type="button" data-act="open">${esc(p.name)}</button></h3>
<p class="meta">${esc(meta(p))}</p>
<p class="row"><span>Sizes</span>${range(p.sizes)}</p>
<div class="sws" role="group" aria-label="Colours">${swatches(p, ci)}</div>
<p class="row cu"><span>Custom</span>${esc(custom(p))}</p>
<div class="act"><a class="btn" href="${quoteUrl(p)}" target="_blank" rel="noopener">Request Quote</a><button type="button" class="btn ghost" data-act="open">Details</button></div></div></article>`;
}
function mini(p) {
  return `<article class="fc" data-id="${p.id}"><div class="im"><button type="button" class="imb" data-act="open" aria-label="View details: ${esc(p.name)}">${art(p, p.colors[0][1])}</button></div>
<div class="cb"><h3><button type="button" data-act="open">${esc(p.name)}</button></h3><p class="meta">${esc(meta(p))}</p><a class="btn" href="${quoteUrl(p, 0)}" target="_blank" rel="noopener">Request Quote</a></div></article>`;
}
function renderRail() {
  const all = { id: 'all', name: 'View All', kind: 'all', color: '#1F4D3A', n: PRODUCTS.length };
  $('#rail').innerHTML = [...CATEGORIES.map(c => ({ ...c, n: PRODUCTS.filter(p => inCat(p, c.id)).length })), all].map(c =>
    `<button type="button" class="rc" data-act="cat" data-v="${c.id}" aria-pressed="false"><span class="th">${art({ kind: c.kind }, c.color)}</span><strong>${esc(c.name)}</strong><small>${c.n} ${c.id === 'all' ? 'products' : 'items'}</small></button>`).join('');
}
function renderFilters() {
  $('#fbody').innerHTML = G.map(g => {
    const body = g.type === 'chip' ? `<div class="fo chips2">${g.opts.map(([v, n]) => `<button type="button" class="chip" data-act="chip" data-k="${g.k}" data-v="${esc(v)}" aria-pressed="false">${esc(n)}</button>`).join('')}</div>`
      : g.type === 'sw' ? `<div class="fo cs">${g.opts.map(([v, n, hex]) => `<button type="button" class="cw" style="--c:${hex}" data-act="chip" data-k="${g.k}" data-v="${esc(v)}" aria-pressed="false" aria-label="${esc(n)}" title="${esc(n)}"></button>`).join('')}</div>`
      : `<div class="fo">${g.opts.map(([v, n, c]) => `<label class="ck"><input type="checkbox" data-k="${g.k}" value="${esc(v)}"><span>${esc(n)}</span><small>${c}</small></label>`).join('')}</div>`;
    return `<details class="fg"${g.open ? ' open' : ''}><summary>${g.t}<em class="n" data-n="${g.k}"></em></summary>${body}</details>`;
  }).join('');
}
function renderFeatured() {
  const h = FEATURED.hero;
  $('#featured').innerHTML = `<div class="feat"><div class="fh2"><h2>Featured Collection</h2><p>Hand-picked styles from our current range</p></div>
<div class="hero"><div class="ph"><img src="${esc(h.img)}" alt="Model wearing the ${esc(h.name)}" loading="lazy"></div><div class="hc"><strong>${esc(h.name)}</strong><span>${esc(h.sub)}</span>
<a class="btn" target="_blank" rel="noopener" href="${wa(`Hello ${B.name}, I would like a quotation for the ${h.name} (${h.sub}). Quantity: `)}">Request Quote</a></div></div>
<div class="fgrid">${FEATURED.ids.map(id => mini(BY[id])).join('')}</div></div>`;
}

/* ---------- main update ---------- */
function update() {
  const list = PRODUCTS.filter(ok).sort(SORTS[S.sort]);
  $('#grid').className = 'grid' + (S.view === 'list' ? ' list' : '');
  $('#grid').innerHTML = list.map(card).join('');
  $('#empty').hidden = !!list.length; $('#grid').hidden = !list.length;
  $('#count').textContent = list.length === PRODUCTS.length ? `${list.length} products` : `${list.length} of ${PRODUCTS.length} products`;
  syncUI();
}
function activeFilters() {
  const a = [];
  G.forEach(g => S[g.k].forEach(v => a.push([g.k, v, label(g.k, v)])));
  if (S.saved) a.push(['saved', '', 'Wishlist only']);
  if (S.q) a.push(['q', '', 'Search: “' + S.q + '”']);
  return a;
}
function syncUI() {
  $$('#fbody input[data-k]').forEach(i => { i.checked = S[i.dataset.k].has(i.value); });
  $$('#fbody [data-act=chip]').forEach(b => b.setAttribute('aria-pressed', S[b.dataset.k].has(b.dataset.v)));
  G.forEach(g => { $(`[data-n="${g.k}"]`).textContent = S[g.k].size || ''; });
  $$('.rc').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === 'all' ? !S.cats.size : S.cats.size === 1 && S.cats.has(b.dataset.v)));
  $$('.vt button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  $('#wbtn').setAttribute('aria-pressed', S.saved);
  $('#wb').textContent = W.size; $('#wb').hidden = !W.size;
  const act = activeFilters(), n = act.length - (S.q ? 1 : 0);
  $('#chips').innerHTML = act.map(([k, v, t]) => `<button type="button" class="fchip" data-act="rm" data-k="${k}" data-v="${esc(v)}" aria-label="Remove filter: ${esc(t)}">${esc(t)}</button>`).join('') + (act.length > 1 ? '<button type="button" class="link" data-act="clear">Clear all</button>' : '');
  $('#fclear').hidden = !act.length;
  $('#fn').textContent = n; $('#fn').hidden = !n;
  $('#fshow').textContent = `Show ${$$('#grid .card').length} product${$$('#grid .card').length === 1 ? '' : 's'}`;
}
function clearAll() {
  G.forEach(g => S[g.k].clear()); S.q = ''; S.saved = false; $('#q').value = ''; update();
}
function refresh(id) {
  $$(`.card[data-id="${id}"]`).forEach(el => {
    const f = document.activeElement, key = f && el.contains(f) ? [f.dataset.act, f.dataset.i] : null;
    const n = document.createElement('div'); n.innerHTML = card(BY[id]); el.replaceWith(n.firstElementChild);
    if (key && key[0]) $(`.card[data-id="${id}"] [data-act="${key[0]}"]${key[1] != null ? `[data-i="${key[1]}"]` : ''}`)?.focus();
  });
  if ($('#dd').open && $('#dd').dataset.id === id) renderDetail();
  syncUI(); renderTray();
}

/* ---------- wishlist / compare ---------- */
let tm;
const say = t => { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(tm); tm = setTimeout(() => { el.hidden = true; }, 2600); };
function toggleWish(id) {
  W.has(id) ? W.delete(id) : W.add(id); store.set('je-wish', [...W]);
  refresh(id);
  if (S.saved) { if (!W.size) S.saved = false; update(); }
}
function toggleCmp(id) {
  const i = CMP.indexOf(id);
  if (i > -1) CMP.splice(i, 1);
  else if (CMP.length >= 4) return say('You can compare up to 4 products');
  else CMP.push(id);
  refresh(id);
}
function renderTray() {
  const t = $('#tray'); t.hidden = !CMP.length;
  $('#tn').textContent = CMP.length < 2 ? 'Select at least 2' : CMP.length + ' of 4 selected';
  $('#tbtn').disabled = CMP.length < 2;
  $('#tl').innerHTML = CMP.map(id => { const p = BY[id]; return `<li class="ti" data-id="${id}"><span class="th">${art(p, p.colors[AC[id] || 0][1])}</span><span>${esc(p.name)}</span><button type="button" data-act="cmp" aria-label="Remove ${esc(p.name)} from comparison">&times;</button></li>`; }).join('');
  fitTray();
}
const fitTray = () => {
  const h = $('#tray').hidden ? 0 : $('#tray').offsetHeight;
  document.body.style.paddingBottom = h ? h + 'px' : ''; document.documentElement.style.setProperty('--tray', h + 'px');
};

/* ---------- dialogs ---------- */
const dd = $('#dd'), cd = $('#cd');
let pushed = false;
function renderDetail() {
  const p = BY[dd.dataset.id], ci = AC[p.id] || 0, w = W.has(p.id), c = CMP.includes(p.id);
  dd.innerHTML = `<button type="button" class="x" data-act="dclose" aria-label="Close">&times;</button><div class="dg"><div class="da">${art(p, p.colors[ci][1])}</div>
<div class="di"><div>${p.label ? `<span class="meta">${p.label === 'new' ? 'New arrival' : 'Featured'} · </span>` : ''}<span class="meta">${esc(meta(p))}</span></div><h2>${esc(p.name)}</h2>
<p class="desc">${esc(p.name)} in ${esc(p.fabric.toLowerCase())}, made to order in Sialkot for teams, brands and wholesale partners.</p>
<dl class="spec"><dt>Fabric</dt><dd>${esc(p.fabric)}</dd><dt>Sizes</dt><dd class="pills">${p.sizes.map(s => `<span>${s}</span>`).join('')}</dd>
<dt>Colour</dt><dd><div class="sws">${swatches(p, ci)}<span class="cname">${esc(p.colors[ci][0])}</span></div></dd>
<dt>Customization</dt><dd class="pills">${p.custom.map(s => `<span>${esc(s)}</span>`).join('')}</dd><dt>Minimum order</dt><dd>${p.moq} pcs per style</dd></dl>
<div class="dact"><a class="btn" href="${quoteUrl(p)}" target="_blank" rel="noopener">Request Quote</a><button type="button" class="btn ghost" data-act="wish">${w ? 'Saved to wishlist' : 'Add to wishlist'}</button><button type="button" class="btn ghost" data-act="cmp">${c ? 'Remove from compare' : 'Add to compare'}</button></div></div></div>`;
}
function openDetail(id) {
  dd.dataset.id = id; renderDetail();
  if (!dd.open) dd.showModal();
  if (location.hash !== '#product=' + id) { history.pushState(null, '', '#product=' + id); pushed = true; }
}
dd.addEventListener('close', () => {
  if (location.hash.startsWith('#product=')) { pushed ? history.back() : history.replaceState(null, '', location.pathname + location.search); }
  pushed = false;
});
function route() {
  const m = location.hash.match(/^#product=([\w-]+)$/);
  if (m && BY[m[1]]) { dd.dataset.id = m[1]; renderDetail(); if (!dd.open) dd.showModal(); } else if (dd.open) dd.close();
}
addEventListener('popstate', route);

function openCompare() {
  const P = CMP.map(id => BY[id]), row = (h, f) => `<tr><th scope="row">${h}</th>${P.map(p => `<td>${f(p)}</td>`).join('')}</tr>`;
  cd.innerHTML = `<button type="button" class="x" data-act="dclose" aria-label="Close">&times;</button><div class="ch"><h2>Compare products</h2></div><div class="tw"><table class="ct"><thead><tr><td></td>${P.map(p => `<th scope="col"><span class="th">${art(p, p.colors[AC[p.id] || 0][1])}</span>${esc(p.name)}</th>`).join('')}</tr></thead><tbody>
${row('Type', p => esc(meta(p)))}${row('Fabric', p => esc(p.fabric))}${row('Sizes', p => range(p.sizes))}
${row('Colours', p => `<div class="sws">${p.colors.map(c => `<span class="sw" style="--c:${c[1]}" title="${esc(c[0])}"></span>`).join('')}</div>`)}
${row('Customization', p => esc(p.custom.join(', ')))}${row('MOQ', p => p.moq + ' pcs')}</tbody></table></div>
<div class="cf"><a class="btn" target="_blank" rel="noopener" href="${wa(`Hello ${B.name}, I would like a quotation for:\n` + P.map(p => `• ${p.name} (${p.colors[AC[p.id] || 0][0]})`).join('\n') + '\nQuantity per style: \nPlease share MOQ, pricing and lead time.')}">Request quote for ${P.length} products</a></div>`;
  cd.showModal();
}

/* ---------- filter sheet (mobile) ---------- */
const sheet = open => {
  document.body.classList.toggle('sheet', open); $('#bd').hidden = !open; $('#fbtn').setAttribute('aria-expanded', open);
  if (open) $('.fh .x').focus(); else if (matchMedia('(max-width:1023px)').matches) $('#fbtn').focus({ preventScroll: true });
};
matchMedia('(min-width:1024px)').addEventListener('change', e => { if (e.matches) { document.body.classList.remove('sheet'); $('#bd').hidden = true; } });
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('sheet')) sheet(false); });
addEventListener('resize', fitTray);

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const id = t.closest('[data-id]')?.dataset.id;
  switch (t.dataset.act) {
    case 'open': openDetail(id); break;
    case 'wish': toggleWish(id); break;
    case 'cmp': toggleCmp(id); break;
    case 'color': AC[id] = +t.dataset.i; refresh(id); break;
    case 'cat': S.cats.clear(); if (t.dataset.v !== 'all') S.cats.add(t.dataset.v); update(); t.scrollIntoView({ block: 'nearest', inline: 'center' }); break;
    case 'chip': { const s = S[t.dataset.k]; s.has(t.dataset.v) ? s.delete(t.dataset.v) : s.add(t.dataset.v); update(); break; }
    case 'rm':
      if (t.dataset.k === 'q') { S.q = ''; $('#q').value = ''; } else if (t.dataset.k === 'saved') S.saved = false; else S[t.dataset.k].delete(t.dataset.v);
      update(); break;
    case 'clear': clearAll(); break;
    case 'view': S.view = t.dataset.v; update(); break;
    case 'saved': if (!W.size && !S.saved) return say('Tap the heart on a product to save it'); S.saved = !S.saved; update(); break;
    case 'compare': openCompare(); break;
    case 'cclear': CMP.splice(0).forEach(refresh); renderTray(); break;
    case 'dclose': t.closest('dialog').close(); break;
    case 'fopen': sheet(true); break;
    case 'fclose': sheet(false); break;
    case 'menu': { const o = $('#nav').classList.toggle('open'); t.setAttribute('aria-expanded', o); break; }
    case 'gosearch': $('#nav').classList.remove('open'); $('#tb').scrollIntoView({ block: 'start' }); $('#q').focus({ preventScroll: true }); break;
  }
});
document.addEventListener('change', e => {
  const i = e.target.closest('input[data-k]');
  if (i) { const s = S[i.dataset.k]; i.checked ? s.add(i.value) : s.delete(i.value); update(); }
});
$('#sort').addEventListener('change', e => { S.sort = e.target.value; update(); });
$('#q').addEventListener('input', e => { S.q = e.target.value.trim().toLowerCase(); update(); });
[dd, cd].forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
$('#nav').addEventListener('click', e => { if (e.target.closest('.links a')) $('#nav').classList.remove('open'); });

/* ---------- init ---------- */
$('#yr').textContent = new Date().getFullYear();
$('#bn').textContent = PRODUCTS.length + ' products';
$('#ctaq').href = wa(`Hello ${B.name}, I would like to discuss a custom order. Product: \nQuantity: \nTiming: `);
const c0 = new URLSearchParams(location.search).get('c'); if (c0 && CAT[c0]) S.cats.add(c0);
renderRail(); renderFilters(); renderFeatured(); renderTray(); update(); route();
