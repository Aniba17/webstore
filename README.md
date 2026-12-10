# Jajopore — storefront walk-in + showroom

Scroll (or press **Scroll to open**) on the street, the shop opens at ten, the camera walks through the door and
lands in your showroom. **Back to street** (or a firm scroll up) walks you back out.

```
npm install
npm run dev        # http://localhost:5173
npm run build      # -> dist/ (fully relative paths, works from any folder)
```

## What is what

| Part | Where | Status |
|---|---|---|
| Street, facade, door, walk-in (Three.js + GSAP) | `src/main.js`, `src/style.css`, `index.html` | your *fio-store-transition*, kept as it was; only the inside was replaced |
| The showroom (rail, mannequins, every animation) | `public/showroom/` | your *jajopore-site* `index.html` + `assets/`, **byte-for-byte unchanged**, loaded in an iframe |
| The glue: the room the camera walks into | `src/interior.js`, `src/showroom-layout.js` | new |

## How the hand-off works
`interior.js` projects the showroom picture onto a simple 3D room behind the door and stands the rail and the three
mannequins where the showroom puts them when it opens. The walk's last stop is exactly the showroom's own camera and
lens, so the last 3D frame equals the showroom page; the page then fades in over it and takes over the mouse and keys.
Leaving the shop reloads the page, so it opens in its starting arrangement every time.

## Edit here
- The opening view is just the shopfront, full screen: no header, caption or scroll button. Scrolling (wheel, touch, keys) opens the shop.
- Add products / change the showroom: edit `public/showroom/` as before. Images update everywhere automatically. If you
  move a display or change the background plate, update the matching numbers in `src/showroom-layout.js`
  (in `npm run dev` the console warns when they differ).
- Size of the room relative to the shop front: `scale` / `zBack` in the `createInterior(...)` call in `src/main.js`.

Your `incoming/`, `tools/` and `docs/` folders are only for building the showroom's images; they are not needed here.

## Category product page (`category.html`)
Clicking a category card (or "View full collection" in The range) opens `category.html?c=<category-id>`, e.g. `category.html?c=jackets`.
Layout follows the reference: heading block, product-type tiles on top (click = scroll to that section; the active tile follows your scroll),
filter bar (search, sort, gender, colour, MOQ), equal-card rows, a dark featured panel for types with 5+ products, and a compare tray
(tick the circle on a card, up to 4, then "Request quote for selected" sends one WhatsApp message).

- **Data**: `src/catalog.js` (generated from the home-page families; edit freely). `DETAILS` holds per-product `img`, `sku`, `moq`, `price`, `colors`.
- **SAMPLE values**: `DEMO = true` in `src/catalog.js` shows sample SKU / MOQ / colours on every card. Set it to `false` before going live, or fill `DETAILS` for each product.
- **Photos**: drop files in `public/products/` and set `img` in `DETAILS`. Cards without a photo show an icon and a "Photo slot" label. Jacket cards for leather, puffer, bomber and denim use your showroom rail photos.
- **Heading text**: `tagline` / `sub` per category in `src/catalog.js` (defaults to the reference wording). Look: `src/category.css`. Panel colour: `--panel` (set it to a navy to match the reference exactly).
- Phone number / brand: `B` at the top of `src/category.js` (keep in sync with `index.html`).
- `vite.config.js` builds both pages (`npm run build`).

## Footer (shared by every page)
One footer for `index.html`, `catalogue.html` and `category.html`. Each page holds only the marker `<!--site-footer page="…"-->`;
`vite.config.js` fills it in from `src/footer.js` (dev and build), and `src/footer.css` styles it (everything is scoped to `.jf`).

- **Edit facts and links in `src/footer.js` only**: `SITE` (email, WhatsApp, phone, address, hours, registration, LinkedIn), `CERTS` (certificates), `LINKS`, `LEGAL`.
- A field or link left empty is not shown. A link with an empty address is switched off, and a column with no live link is hidden, so nothing points at a page that does not exist.
  When you build a page (MOQ and lead times, Certifications, Privacy policy, …) paste its address next to the label and it appears.
- `npm run dev` and `npm run build` print what is still missing. The WhatsApp number is a placeholder, the same one as `B.wa` in `index.html`, `category.js` and `catalogue-data.js`.
- Certificates: add only what you hold, with a link that lets a buyer verify it, e.g. `{ name: 'OEKO-TEX Standard 100', href: '…', detail: 'Certificate no. …, valid to …' }`.

## My Kit (`checkout.html`)
Review page before a quote request: item list with quantities, summary, **Request a quote** (opens WhatsApp with the kit as the message, tracked as `quote_click`), shared footer.

- **Items** come from the quote list on `catalogue.html` (`localStorage` key `je_qb`); quantities are kept in `je_kit`. Removing an item here also removes it from the catalogue's quote list.
- **Data**: the `CAT` table at the top of `src/checkout.js` mirrors the product rows in `catalogue.html` (keep in sync). Items have no price yet, so they read "Price on quote"; add `price` to a row and the line and subtotal appear (`CUR` sets the symbol).
- **SAMPLE values**: `DEMO = true` in `src/checkout.js` shows the three design items when the kit is empty. Set it to `false` before going live.
- **Look**: `src/checkout.css`. The accent is `--gold`; the note at the top of the file says how to switch to the site's coral.
- Link to it with `<a href="checkout.html">`. The WhatsApp number is `B.wa` in `src/checkout.js` (same placeholder as the other pages).

## Store, fitting room (`store.html`)
The fitting-room storefront (hoodie, suede trucker, linen shirt) as a page of this site, wired to My Kit.

- The cart icon and the "View My Kit" link open `checkout.html`. Adding a piece (orange corner) saves it into the same `je_kit` list the checkout reads,
  with its name, colour, price and a small picture, so My Kit shows exactly what the shopper dressed. The same piece in the same colour adds to its quantity.
- Catalogue quote-list items and fitting-room items live side by side in My Kit. On My Kit, Continue shopping returns to `store.html` when the kit holds fitting-room items, otherwise to `catalogue.html`.
- **Edit**: products `P` and swatches `SWATCH` in `src/store.js`; pictures in `public/store/` (`<product>-f` flat garment, `-o` worn garment, `-m` model). `CUR` (top of the My Kit block in `store.js`) is the currency symbol saved with each item.
- Colour names saved to My Kit are in `NAMES`; add one if you add a swatch.
- Link to it from the rest of the site with `<a href="store.html">`. It uses the shared footer marker like the other pages.
- Look: `src/store.css` (light/dark follow the visitor's system). My Kit keeps its own dark and gold look.
