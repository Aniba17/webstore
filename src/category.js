import { CATS, DETAILS, DEMO } from './catalog.js';

/* Keep in sync with B in index.html. */
const B = { name: 'Jajopore Enterprises', wa: '920000000000' };

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wa = t => 'https://wa.me/' + B.wa + '?text=' + encodeURIComponent(t);
const gen = n => (/^Men’s/.test(n) ? 'men' : /^Women’s/.test(n) ? 'women' : 'all');
const rm = matchMedia('(prefers-reduced-motion:reduce)');
const cat = CATS.find(c => c.id === new URLSearchParams(location.search).get('c')) || CATS.find(c => c.id === 'sportswear') || CATS[0];
const flat = cat.groups.flatMap(g => g.items);

/* ---- line icons (placeholder artwork until photos are added) ---- */
const P = {
  tee: 'M18 8L7 13l4 7 4-2v22h20V18l4 2 4-7-11-5Q25 17 18 8z',
  jacket: 'M18 8L6 14l1 22h6l2-14v19h18V22l2 14h6l1-22L30 8l-6 6z M24 14v27',
  pants: 'M15 6h18l3 36H26l-2-22-2 22H12z',
  shorts: 'M14 10h20l4 22H26l-2-10-2 10H10z',
  jump: 'M19 6l-4 8 5 10-3 18h6l1-12 1 12h6l-3-18 5-10-4-8-5 4z',
  cap: 'M10 30C10 18 17 13 25 13s15 5 15 17z M40 30c4 0 7 1 7 3H11',
  bag: 'M10 18h28l2 24H8z M17 18v-5a7 7 0 0 1 14 0v5',
  sock: 'M18 6h12v22l8 8q3 6-4 6H21q-7 0-5-8z',
  patch: 'M24 6l16 6v12c0 10-7 16-16 18C15 40 8 34 8 24V12z M24 14l8 3v7c0 5-3 8-8 10-5-2-8-5-8-10v-7z'
};
const kind = n => { n = n.toLowerCase(); return /jacket|wind|rain|hood|coat|knit|track|sweatsuit|set|sleep/.test(n) ? 'jacket' : /pants|jeans|denim/.test(n) ? 'pants' : /short/.test(n) ? 'shorts' : /jump|romper/.test(n) ? 'jump' : /cap|hat/.test(n) ? 'cap' : /bag/.test(n) ? 'bag' : /sock/.test(n) ? 'sock' : /patch/.test(n) ? 'patch' : 'tee'; };
const ic = k => '<svg viewBox="0 0 48 48" fill="currentColor" fill-opacity=".1" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' + P[k] + '"/></svg>';

/* ---- product details: DETAILS overrides sample (DEMO) values ---- */
const PAL = [['Black', '#111111'], ['White', '#F2F2F2'], ['Navy', '#1F3A6B'], ['Red', '#B01E23'], ['Royal', '#1D4ED8'], ['Grey', '#8A8A8A'], ['Green', '#2F6B4F']];
const hs = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const code = cat.id.replace(/-/g, '').slice(0, 3).toUpperCase();
const D = {}, T = {};
cat.groups.forEach(g => g.items.forEach(n => {
  const x = hs(n), i = flat.indexOf(n);
  const d = DEMO ? { sku: 'JE-' + code + '-' + String(i + 1).padStart(2, '0'), moq: [25, 50, 100, 200][x % 4], colors: Array.from({ length: 3 + x % 2 }, (_, j) => PAL[(x + 3 * j) % 7]) } : {};
  const o = { ...d, ...(DETAILS[n] || {}) };
  o.colors = (o.colors || []).map(c => Array.isArray(c) ? c : [c, c]);
  D[n] = o; T[n] = kind(g.name);
}));

/* ---- page header ---- */
const total = flat.length;
document.title = cat.name + ' — ' + B.name;
$('#bc').textContent = cat.name;
$('#eye').textContent = cat.name;
$('#t').textContent = cat.tagline || 'Built for Teams. Made to Perform.';
$('#sub').textContent = cat.sub || 'Performance apparel for teams, brands and wholesale partners.';
$('#bd').innerHTML = [total + ' Products', 'Custom Branding', 'OEM / White Label'].map(t => '<li>' + t + '</li>').join('');
$('#yr').textContent = new Date().getFullYear();
$('#oc').innerHTML = CATS.map(c => '<a href="?c=' + c.id + '"' + (c === cat ? ' aria-current="page"' : '') + '>' + esc(c.name) + '</a>').join('');

/* ---- filters ---- */
const f = { q: '', g: 'all', o: 'f', c: '', m: '0' };
const cols = [...new Set(flat.flatMap(n => D[n].colors.map(c => c[0])))];
$('#co').innerHTML = '<option value="">All colours</option>' + cols.map(c => '<option>' + esc(c) + '</option>').join('');
$('#cw').hidden = !cols.length;
$('#mw').hidden = !flat.some(n => D[n].moq);
const ok = n => (f.g === 'all' || gen(n) === f.g) && n.toLowerCase().includes(f.q) && (!f.c || D[n].colors.some(c => c[0] === f.c)) && (!+f.m || (D[n].moq && D[n].moq <= +f.m));
const order = a => f.o === 'a' ? [...a].sort((x, y) => x.localeCompare(y)) : f.o === 'z' ? [...a].sort((x, y) => y.localeCompare(x)) : f.o === 'm' ? [...a].sort((x, y) => (D[x].moq || 1e9) - (D[y].moq || 1e9)) : a;

/* ---- compare tray (select up to 4, then request one quote) ---- */
const sel = [];
const thumb = n => D[n].img ? '<img src="' + esc(D[n].img) + '" alt="">' : ic(T[n]);
function tray() {
  $('#tray').hidden = !sel.length;
  $('#tl').innerHTML = sel.map(n => '<li><span class="ti">' + thumb(n) + '</span><span>' + esc(n) + '</span><button type="button" data-n="' + esc(n) + '" aria-label="Remove ' + esc(n) + '">✕</button></li>').join('');
  $('#tq').href = wa('Hello, I’d like a quote for: ' + sel.join(', ') + ' (' + cat.name + ').');
}
function tog(n) {
  const i = sel.indexOf(n);
  if (i > -1) sel.splice(i, 1);
  else if (sel.length >= 4) { $('#live').textContent = 'You can select up to 4 products.'; return; }
  else sel.push(n);
  $$('.ck').forEach(b => { if (b.dataset.n === n) { b.setAttribute('aria-pressed', sel.includes(n)); b.closest('.c').classList.toggle('on', sel.includes(n)); } });
  tray();
}
document.addEventListener('click', e => { const b = e.target.closest('.ck,.tray li button'); if (b) tog(b.dataset.n); });
$('#tc').onclick = () => { sel.splice(0); $$('.ck').forEach(b => { b.setAttribute('aria-pressed', 'false'); b.closest('.c').classList.remove('on'); }); tray(); };

/* ---- cards ---- */
function card(n, lg) {
  const d = D[n], on = sel.includes(n);
  const im = d.img ? '<img src="' + esc(d.img) + '" alt="' + esc(n) + '" loading="lazy" decoding="async">'
    : lg && cat.photo ? '<img src="' + cat.photo + '" alt="" loading="lazy" decoding="async">'
    : ic(T[n]) + '<span class="sl">Photo slot</span>';
  return '<article class="c' + (lg ? ' lg' : '') + (on ? ' on' : '') + '"><button type="button" class="ck" data-n="' + esc(n) + '" aria-pressed="' + on + '" aria-label="Compare ' + esc(n) + '"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>' +
    '<div class="im">' + im + '</div><div class="cb"><h3>' + esc(n) + '</h3>' +
    (d.sku ? '<p class="mt">' + esc(d.sku) + '</p>' : '') +
    (d.moq || d.price ? '<p class="mt">' + [d.moq ? 'MOQ ' + d.moq + ' pcs' : '', d.price].filter(Boolean).map(esc).join(' · ') + '</p>' : '') +
    (d.colors.length ? '<div class="sw">' + d.colors.map(c => '<i title="' + esc(c[0]) + '" style="background:' + esc(c[1]) + '"></i>').join('') + '</div>' : '') +
    '<a class="qb" target="_blank" rel="noopener" href="' + wa('Hello, I’d like a quote for ' + n + ' (' + cat.name + ').') + '">Request Quote</a></div></article>';
}

/* ---- render: tiles on top, one section per product type ---- */
function render() {
  const gs = cat.groups.map(g => ({ ...g, items: order(g.items.filter(ok)) })).filter(g => g.items.length);
  $('#clr').hidden = !(f.q || f.g !== 'all' || f.c || +f.m);

  $('#rl').innerHTML = gs.map(g => {
    const p = g.items.find(n => D[n].img);
    return '<button type="button" data-t="g-' + g.id + '"><span class="ti">' + (p ? '<img src="' + esc(D[p].img) + '" alt="">' : ic(kind(g.name))) + '</span><strong>' + esc(g.name) + '</strong><small>' + g.items.length + (g.items.length > 1 ? ' products' : ' product') + '</small></button>';
  }).join('');
  $('#rail').hidden = gs.length < 2;

  $('#secs').innerHTML = gs.length ? gs.map(g => {
    const n = g.items.length;
    const body = n >= 5 ? '<div class="ft">' + card(g.items[0], true) + '<div class="g3">' + g.items.slice(1).map(x => card(x)).join('') + '</div></div>' : '<div class="g">' + g.items.map(x => card(x)).join('') + '</div>';
    return '<section class="sec" id="g-' + g.id + '" aria-labelledby="h-' + g.id + '"><div class="sh"><h2 id="h-' + g.id + '">' + esc(g.name) + '</h2><span>' + n + (n > 1 ? ' products' : ' product') + '</span></div>' + body + '</section>';
  }).join('') : '<p class="none">No products match these filters.</p>';

  sizeRail(); spy();
}

function sizeRail() { document.documentElement.style.setProperty('--rh', ($('#rail').hidden ? 0 : $('#rail').offsetHeight) + 'px'); }
addEventListener('resize', sizeRail);

/* Tiles scroll to their section. */
$('#rl').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const s = document.getElementById(b.dataset.t); if (!s) return;
  s.scrollIntoView({ behavior: rm.matches ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', '#' + b.dataset.t.slice(2));
});

/* Scroll-spy: the active tile is the last section whose top has passed the sticky rail. */
let cur = '', tk = 0;
function mark() {
  tk = 0;
  const tabs = $$('#rl button'), secs = $$('.sec'); if (!tabs.length) return;
  const y = 68 + $('#rail').offsetHeight + 40;
  let a = secs[0]; secs.forEach(x => { if (x.getBoundingClientRect().top <= y) a = x; });
  if (a.id === cur) return; cur = a.id;
  tabs.forEach(t => {
    const on = t.dataset.t === cur;
    on ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current');
    if (on) { const r = $('#rl'); r.scrollTo({ left: t.offsetLeft - (r.clientWidth - t.offsetWidth) / 2, behavior: rm.matches ? 'auto' : 'smooth' }); }
  });
}
const spy = () => { cur = ''; mark(); };
addEventListener('scroll', () => { tk || (tk = requestAnimationFrame(mark)); }, { passive: true });

$('#q').addEventListener('input', e => { f.q = e.target.value.trim().toLowerCase(); render(); });
$('#so').onchange = e => { f.o = e.target.value; render(); };
$('#ge').onchange = e => { f.g = e.target.value; render(); };
$('#co').onchange = e => { f.c = e.target.value; render(); };
$('#mq').onchange = e => { f.m = e.target.value; render(); };
$('#clr').onclick = () => { Object.assign(f, { q: '', g: 'all', c: '', m: '0' }); $('#q').value = ''; $('#ge').value = 'all'; $('#co').value = ''; $('#mq').value = '0'; render(); };

$('#secs').classList.add('go');
render();
setTimeout(() => $('#secs').classList.remove('go'), 1200);
/* Deep link: category.html?c=jackets#bomber-jackets opens at that section. */
const h = location.hash.slice(1), hs2 = h && document.getElementById('g-' + h);
if (hs2) requestAnimationFrame(() => hs2.scrollIntoView());
