/* Jajopore: one place for contact details, button wording and link builders.
   Every page (home, catalogue, category, showroom) loads this file first.
   Change a value here and every button, link and prefilled message follows.
   Leave a value empty and whatever depends on it stays hidden. Nothing is invented. */
(function (w) {
  'use strict';

  const JP = {
    /* ---- brand and contact: replace the PLACEHOLDER values before launch ---- */
    name: 'Jajopore Enterprises',
    short: 'Jajopore',
    city: 'Sialkot, Pakistan',
    wa: '920000000000',           // PLACEHOLDER. WhatsApp number: digits only, with country code
    email: 'info@jajopore.com',   // confirm this mailbox exists (the home page used a placeholder before)
    phone: '',                    // e.g. '+92 300 0000000'. A call link appears when set
    address: '',                  // postal address. Shown in the contact block when set
    hours: '',                    // e.g. 'Mon to Sat, 9:00 to 18:00 PKT (UTC+5)'
    reply: '',                    // e.g. 'We reply within one business day.' Promise only what you keep

    /* ---- switches ---- */
    bar: true,                    // floating quote + WhatsApp bar on the home page
    preferChannel: 'wa',          // 'wa' or 'mail': channel for one-button quote links (showroom viewer, category cards)
    formEndpoint: '',             // optional form-service URL (e.g. Formspree) for the catalogue quote drawer

    /* ---- button wording: one name per action, the same on every page ---- */
    cta: {
      quote: 'Request a quote',
      quoteFor: 'Request a quote for this style',
      brief: 'Send your brief',
      whatsapp: 'Chat on WhatsApp',
      sendWa: 'Send on WhatsApp',
      sendMail: 'Send by email',
      browse: 'Browse all collections',
      view: 'View range'
    },

    /* ---- prefilled messages. {short} and {item} are filled in ---- */
    msg: {
      hello: 'Hello {short}, I’d like to discuss an order.',
      style: 'Hello {short}, I’m interested in the {item}. Could you send a quote and the minimum order for this style?'
    },

    /* ---- one-line questions behind the "Ask about" links on the home page ---- */
    asks: {
      develop: { label: 'Ask about private label', text: 'Question: can you develop a custom or private-label product for us (fabric, fit, branding, packaging)?' },
      quality: { label: 'Ask how we check quality', text: 'Question: how is bulk production checked against the approved sample?' },
      terms: { label: 'Ask about order terms', text: 'Question: what are your minimum order quantity, size and colour ratios, and sampling terms?' },
      export: { label: 'Ask about shipping', text: 'Question: how do you handle export packing, documents and shipping for our market?' },
      price: { label: 'Ask what a quote needs', text: 'Question: what details do you need from us to prepare a quotation?' },
      lead: { label: 'Ask about lead times', text: 'Question: what are your typical sampling and production lead times?' },
      docs: { label: 'Ask for documents', text: 'Question: which certificates and test reports can you share?' }
    },

    /* ---- messages shown after a send button is used ---- */
    text: {
      waOpening: 'WhatsApp is opening in a new tab. Press send there to deliver your message.',
      waFallback: 'Nothing opened? Open WhatsApp.',
      mailOpening: 'Your email app is opening with the request filled in. Press send there to deliver it.',
      needName: 'Please add your name first.'
    }
  };

  /* ---------------------------------------------------------------------------------------------
     Helpers. Nothing below needs editing.
     --------------------------------------------------------------------------------------------- */
  const get = (o, p) => String(p).split('.').reduce((a, k) => (a == null ? a : a[k]), o);

  JP.fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : JP[k] != null ? JP[k] : m));
  JP.waLink = t => 'https://wa.me/' + JP.wa + '?text=' + encodeURIComponent(t);
  JP.mailLink = (subject, body) => 'mailto:' + JP.email + '?subject=' + encodeURIComponent(subject || '') + '&body=' + encodeURIComponent(body || '');
  JP.telLink = () => (JP.phone ? 'tel:' + String(JP.phone).replace(/[^\d+]/g, '') : '');
  JP.quoteLink = (text, subject) => (JP.preferChannel === 'mail' ? JP.mailLink(subject || 'Quote request', text) : JP.waLink(text));

  /* Markup carries keys, this file carries the words:
       data-jp-text="cta.quote"  -> text from this file (the HTML text stays as the fallback)
       data-jp-href="wa|mail|tel" -> link built from the contact details (hidden when the detail is empty)
       data-jp-if="phone"         -> element is hidden while that value is empty */
  JP.hydrate = function (root) {
    root = root || document;
    root.querySelectorAll('[data-jp-if]').forEach(el => { el.hidden = !get(JP, el.getAttribute('data-jp-if')); });
    root.querySelectorAll('[data-jp-text]').forEach(el => { const v = get(JP, el.getAttribute('data-jp-text')); if (v) el.textContent = v; });
    root.querySelectorAll('[data-jp-href]').forEach(el => {
      const k = el.getAttribute('data-jp-href');
      const v = k === 'wa' ? JP.waLink(JP.fill(JP.msg.hello)) : k === 'mail' ? (JP.email ? 'mailto:' + JP.email : '') : k === 'tel' ? JP.telLink() : '';
      if (v) el.href = v; else el.hidden = true;
    });
  };

  /* Click tracking: any element with data-cta="id" is reported. Works with gtag or GTM's dataLayer if the site has
     one, does nothing otherwise. JP.track('id', { event: 'lead_intent', channel: 'whatsapp' }) reports a lead attempt. */
  const top = (() => { try { return w.parent !== w && w.parent.document ? w.parent : w; } catch (_) { return w; } })();
  JP.track = (id, extra) => {
    try {
      const e = Object.assign({ event: 'cta_click', cta_id: id, page: location.pathname.split('/').pop() || 'index.html' }, extra);
      if (typeof top.gtag === 'function') { const p = Object.assign({}, e); delete p.event; top.gtag('event', e.event, p); }
      else (top.dataLayer = top.dataLayer || []).push(e);
    } catch (_) { /* tracking never blocks a click */ }
  };
  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('[data-cta]');
    if (el) JP.track(el.getAttribute('data-cta'));
  }, true);

  const ready = () => {
    JP.hydrate();
    if (JP.wa === '920000000000') console.warn('[site-config.js] The WhatsApp number is still the placeholder. Set JP.wa before launch.');
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();

  w.JP = JP;
})(window);
