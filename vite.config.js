import { fileURLToPath } from 'node:url';
import { renderFooter, missingFacts } from './src/footer.js';
const p = f => fileURLToPath(new URL(f, import.meta.url));

/* Shared footer: replaces <!--site-footer page="index"--> in every page with the markup from src/footer.js
   (one source of truth for contact facts, links and certificates), in `npm run dev` and `npm run build`. */
const siteFooter = () => ({
  name: 'site-footer',
  buildStart() { const m = missingFacts(); if (m.length) console.warn('\n[footer] still to fill in (src/footer.js):\n  - ' + m.join('\n  - ') + '\n'); },
  transformIndexHtml: { order: 'pre', handler: html => html.replace(/<!--\s*site-footer([^>]*?)-->/, (_, a) => renderFooter(Object.fromEntries([...a.matchAll(/(\w+)="([^"]*)"/g)].map(m => [m[1], m[2]])))) }
});

// base './' keeps every URL relative, so the site works from any folder or sub-path.
export default { base: './', plugins: [siteFooter()], server: { host: true }, build: { rollupOptions: { input: { main: p('./index.html'), catalogue: p('./catalogue.html'), checkout: p('./checkout.html'), store: p('./store.html') } } } };
