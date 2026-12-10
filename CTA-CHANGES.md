# CTA and button changes (before → after)

Everything below reads its wording and contact details from `public/site-config.js`. Edit that one file, not the pages.

## Fill in first
| Setting | Before | Now |
|---|---|---|
| `wa` (WhatsApp) | placeholder `920000000000` in 3 places | one value in `site-config.js`. **Set your real number.** The console warns until you do |
| `email` | `hello@example.com` (home) and `info@jajopore.com` (catalogue) | `info@jajopore.com` everywhere. **Confirm the mailbox exists** |
| `phone`, `address`, `hours` | not on the site | empty = hidden. Fill them and they appear in the home contact block and footers |
| `reply` | not on the site | empty = hidden. e.g. `We reply within one business day.` It then shows next to the quote buttons. Only promise what you keep |

One name per action: "Request a quotation", "Request Quote", "Start a project" and "Start your project" are now **Request a quote** (and **Send your brief** for the custom-order block).

## Home (`index.html`)
| Where | Before | After |
|---|---|---|
| Top of page (3D storefront) | no button anywhere | floating **Chat on WhatsApp** + **Request a quote**, top right. Fades while the contact form is on screen. `bar: false` turns it off |
| Collections carousel | no visible cue, only 5 of 13 collections | **View range** badge on the front card, plus **Browse all collections** and **Request a quote** under the carousel |
| Why partner, pillars and strip | no action beside the claims | 7 "Ask about…" links (private label, quality, order terms, shipping, what a quote needs, lead times, documents). Each jumps to the form with the question already written |
| Brief builder → form | ticked chips were saved but the form ignored them | form shows "From your brief: …" and the message includes it |
| Contact form | **Send on WhatsApp** only | **Send on WhatsApp** + **Send by email**, a status line after sending, contact list (WhatsApp, email, plus phone, address, hours when set) |
| Footer | **Email us** | Catalogue, WhatsApp, phone (when set), Email us |
| Showroom product viewer | no way to act on a product | **Request a quote for this style**, product name already in the message |

## Catalogue (`catalogue.html`)
| Where | Before | After |
|---|---|---|
| Selection tray | **Compare (n)** only showed "not built yet" | **Quote selected (n)** sends the picks into the quote drawer |
| Phones | header quote button hidden below 860px, so no quote button after the hero | sticky bottom bar: **Request a quote (n)** + chat button. Hides while the tray is open |
| Quote drawer | email only | **Send request by email**, **Send on WhatsApp**, **Copy details** |
| How ordering works | no button after the 4 steps | **Request a quote** |
| Hero second button | ghost outline | faint fill so it reads as a button. Header button 40 → 44 px tall |
| Footer | email | WhatsApp, phone (when set), email, **Request a quote** |

## Category page (`category.html`, `src/category.*`)
| Where | Before | After |
|---|---|---|
| Header | **Start a project**; nav links to `#about`, `#process`, `#range` (not on the home page) | **Request a quote**; links point to `#why-partner-with-us`, `#jpc-flow`, `#collections` |
| Product cards | **Request Quote** repeated on every card | **Request a quote** with the product name for screen readers |
| Tap targets | compare toggle 28 px, tray remove 26 px, phone header button ~34 px | 36 px, 32 px, 44 px |
| Custom-order block | **Start your project** | **Send your brief** + **Chat on WhatsApp** |
| `vite.config.js` | built home + catalogue only (README said both pages) | also builds `category.html` |

## Measurement
Every button carries `data-cta="…"`. Clicks go to gtag or `window.dataLayer` if the site has one. Lead attempts are `lead_intent` events with `channel` = `whatsapp`, `email` or `form`.

## Not changed: your decisions
- Home collection cards open `catalogue.html?c=streetwear` (and gym-wear, fitness-wear, sportswear, hats-caps). The catalogue has no categories with those names, so they show all products. Either point `ROUTE` in `index.html` at `category.html?c=`, or add those categories to the catalogue data.
- `DEMO = true` in `src/category.js` shows invented SKUs, MOQs and colours. Set it to `false` before launch.
- `catalogue.html` uses stock photos and 12 sample products. Its proof section stays hidden until you add logos, certificates or quotes.
- `public/images/why-choose-us-hero.jpg` is missing (the home page requests it and gets a 404). This was already the case.
- The compare icon on catalogue cards still has no side-by-side view. Its tray now quotes the selection.
- The "to confirm" and "evidence to add" notes in Why partner are still yours to fill.

## Checked
Syntax check of every script, `vite build`, and 97 scripted checks in headless Chromium (desktop and phone sizes): buttons, links, messages, tray flow, drawer, form, tracking. No new console errors.
