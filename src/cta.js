/* Jajopore CTA tracking (shared by index.html and catalogue.html).

   What it does
   - Any element with data-cta="<section>" reports a `cta_click` event with page_name, section_name, button_label
     (and product_name when the element has data-product).
   - data-ev="quote_click | whatsapp_click | email_click | sample_click | add_to_quote" also reports that named event.
   - Forms marked data-rfq report `rfq_form_start` on first focus. Call window.jpTrack('rfq_form_submit', {...}) on submit.

   Where it goes
   - Events are pushed to window.dataLayer (Google Tag Manager) and sent through gtag() if Google Analytics is on the page.
   - Nothing leaves the browser until you add GA4 or GTM yourself. Without them this file does nothing visible.
*/
(() => {
  const bodyPage = document.body && document.body.dataset.page;
  const page = bodyPage || (location.pathname.split('/').pop().replace(/\.html$/, '') || 'home');
  const device = () => (matchMedia('(max-width:860px)').matches ? 'mobile' : 'desktop');

  function send(name, params) {
    const p = Object.assign({ page_name: page, device_category: device() }, params || {});
    (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name }, p));
    if (typeof window.gtag === 'function') window.gtag('event', name, p);
  }
  window.jpTrack = send;

  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('[data-cta]');
    if (!el) return;
    const label = (el.dataset.label || el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
    const p = { section_name: el.dataset.cta, button_label: label };
    if (el.dataset.product) p.product_name = el.dataset.product;
    send('cta_click', p);
    if (el.dataset.ev) send(el.dataset.ev, p);
  }, true);

  document.addEventListener('focusin', e => {
    const f = e.target.closest && e.target.closest('form[data-rfq]');
    if (f && !f.dataset.started) { f.dataset.started = '1'; send('rfq_form_start', { section_name: f.dataset.rfq }); }
  });
})();
