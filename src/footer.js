/* Shared site footer: the ONE place for contact facts, links and certificates.

   Every page holds only the marker  <!--site-footer page="checkout"-->
   vite.config.js swaps it for renderFooter() below (in `npm run dev` and `npm run build`).
   This file runs in Node, so keep it plain JavaScript: no DOM, no browser APIs.

   Rules
   - A fact left empty ('') is not shown.
   - A link with an empty href is not shown, and a column with no live link is hidden,
     so nothing points at a page that does not exist yet. Paste the address next to the label and it appears.
   - `npm run dev` / `npm run build` print whatever is still missing (see missingFacts).
*/

/* ---- Facts ----------------------------------------------------------------------------------------------- */
export const SITE = {
  name:         'Jajopore Enterprises',
  tagline:      'Performance apparel for teams, brands and businesses.',
  email:        'info@jajopore.com',   // from catalogue.html; index.html still has the placeholder hello@example.com
  whatsapp:     '920000000000',        // PLACEHOLDER: same number as B.wa in index.html, category.js, catalogue-data.js, checkout.js
  phone:        '',                    // e.g. '+92 300 0000000'
  address:      'Sialkot, Pakistan',   // add street / area when you want it shown
  hours:        '',                    // e.g. 'Mon–Sat, 9:00–18:00 (PKT)'
  registration: '',                    // e.g. 'NTN 1234567-8' or your company registration number
  linkedin:     '',                    // full URL of the company page
};

/* ---- Certificates: add only what you hold, with a link a buyer can use to verify it ---------------------- */
// { name: 'OEKO-TEX Standard 100', href: 'https://…', detail: 'Certificate no. …, valid to …' }
export const CERTS = [];

/* ---- Link columns ---------------------------------------------------------------------------------------- */
// `page` marks the link that is the current page (gets aria-current). href '' = not built yet, hidden.
export const LINKS = [
  { title: 'Shop', links: [
    { label: 'Catalogue',       href: 'catalogue.html#catalogue', page: 'catalogue' },
    { label: 'Collections',     href: 'catalogue.html#featured' },
    { label: 'Fitting room',    href: 'store.html',               page: 'store' },
    { label: 'My Kit',          href: 'checkout.html',            page: 'checkout' },
  ] },
  { title: 'Company', links: [
    { label: 'About',                 href: 'catalogue.html#about' },
    { label: 'How we work',           href: 'catalogue.html#process' },
    { label: 'MOQ and lead times',    href: '' },   // page not built yet
    { label: 'Certifications',        href: '' },   // page not built yet
  ] },
  { title: 'Get in touch', links: [
    { label: 'Request a quote', href: 'index.html#contact', ev: 'quote_click' },
    { label: 'Back to home',    href: 'index.html', page: 'index' },
  ] },
];

/* Small print on the bottom line. Same rule: empty href = hidden. */
export const LEGAL = [
  { label: 'Privacy policy',   href: '' },
  { label: 'Terms of service', href: '' },
];

/* ---- Helpers --------------------------------------------------------------------------------------------- */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const digits = s => String(s || '').replace(/\D/g, '');
const live = l => l && l.href && l.href.trim() !== '';
const PLACEHOLDER_WA = '920000000000';

/* What is still to fill in. Printed by vite.config.js on every dev start / build. */
export function missingFacts() {
  const m = [];
  if (!SITE.email)    m.push('SITE.email');
  if (!SITE.whatsapp) m.push('SITE.whatsapp');
  else if (digits(SITE.whatsapp) === PLACEHOLDER_WA) m.push('SITE.whatsapp is still the placeholder number (' + PLACEHOLDER_WA + ')');
  if (!SITE.phone)        m.push('SITE.phone');
  if (!SITE.address)      m.push('SITE.address');
  if (!SITE.hours)        m.push('SITE.hours');
  if (!SITE.registration) m.push('SITE.registration');
  if (!SITE.linkedin)     m.push('SITE.linkedin');
  if (!CERTS.length)      m.push('CERTS (add only certificates you hold)');
  LINKS.forEach(c => c.links.forEach(l => { if (!live(l)) m.push('link "' + l.label + '" in "' + c.title + '" has no address yet'); }));
  LEGAL.forEach(l => { if (!live(l)) m.push('legal link "' + l.label + '" has no address yet'); });
  return m;
}

const link = (l, page) => {
  const cur = l.page && page && l.page === page ? ' aria-current="page"' : '';
  const ev = l.ev ? ' data-ev="' + esc(l.ev) + '"' : '';
  return '<a href="' + esc(l.href) + '"' + cur + ' data-cta="footer"' + ev + '>' + esc(l.label) + '</a>';
};

function contactRows() {
  const rows = [];
  const ext = ' target="_blank" rel="noopener"';
  if (SITE.email)    rows.push(['Email',    '<a href="mailto:' + esc(SITE.email) + '" data-cta="footer" data-ev="email_click">' + esc(SITE.email) + '</a>']);
  if (SITE.whatsapp) rows.push(['WhatsApp', '<a href="https://wa.me/' + digits(SITE.whatsapp) + '"' + ext + ' data-cta="footer" data-ev="whatsapp_click">Message us on WhatsApp</a>']);
  if (SITE.phone)    rows.push(['Phone',    '<a href="tel:' + esc(SITE.phone.replace(/[^\d+]/g, '')) + '" data-cta="footer">' + esc(SITE.phone) + '</a>']);
  if (SITE.address)  rows.push(['Address',  '<span>' + esc(SITE.address) + '</span>']);
  if (SITE.hours)    rows.push(['Hours',    '<span>' + esc(SITE.hours) + '</span>']);
  if (SITE.linkedin) rows.push(['LinkedIn', '<a href="' + esc(SITE.linkedin) + '"' + ext + ' data-cta="footer">Jajopore on LinkedIn</a>']);
  return rows;
}

/* The markup that replaces <!--site-footer page="…"-->. `opts` = the marker's attributes, e.g. { page: 'checkout' }. */
export function renderFooter(opts = {}) {
  const page = opts.page || '';

  const rows = contactRows();
  const contact = rows.length
    ? '<ul class="jf-contact">' + rows.map(([k, v]) => '<li><span class="jf-k">' + k + '</span>' + v + '</li>').join('') + '</ul>'
    : '';

  const cols = LINKS
    .map(c => ({ title: c.title, links: c.links.filter(live) }))
    .filter(c => c.links.length)
    .map(c => '<nav class="jf-col" aria-label="' + esc(c.title) + '"><h2>' + esc(c.title) + '</h2><ul>' +
      c.links.map(l => '<li>' + link(l, page) + '</li>').join('') + '</ul></nav>')
    .join('');

  const certs = CERTS.length
    ? '<section class="jf-certs" aria-label="Certificates"><h2>Certificates</h2><ul>' +
      CERTS.map(c => '<li>' + (c.href
        ? '<a href="' + esc(c.href) + '" target="_blank" rel="noopener" data-cta="footer">' + esc(c.name) + '</a>'
        : '<span>' + esc(c.name) + '</span>') +
        (c.detail ? '<small>' + esc(c.detail) + '</small>' : '') + '</li>').join('') + '</ul></section>'
    : '';

  const legal = LEGAL.filter(live).map(l => link(l, page)).join('');
  const reg = SITE.registration ? '<span>' + esc(SITE.registration) + '</span>' : '';
  const year = new Date().getFullYear();

  return '<footer class="jf" data-footer-page="' + esc(page) + '"><div class="jf-w">' +
    '<div class="jf-top">' +
      '<div class="jf-brand"><div class="jf-logo"><span class="jf-mark" aria-hidden="true">J</span>' + esc(SITE.name.toUpperCase()) + '</div>' +
      (SITE.tagline ? '<p>' + esc(SITE.tagline) + '</p>' : '') + contact + '</div>' +
      (cols ? '<div class="jf-cols">' + cols + '</div>' : '') +
    '</div>' +
    certs +
    '<div class="jf-bot"><span>© ' + year + ' ' + esc(SITE.name) + (SITE.address ? ' · ' + esc(SITE.address) : '') + '</span>' +
      (reg || legal ? '<span class="jf-sm">' + reg + legal + '</span>' : '') +
    '</div>' +
  '</div></footer>';
}
