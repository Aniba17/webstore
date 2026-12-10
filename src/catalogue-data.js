/* Data for catalogue.html. Nothing here is hardcoded in the page: cards, filters, rail and featured panel are all built from this file.

   TO CONNECT REAL DATA LATER: keep the same product shape (see mk() below) and replace PRODUCTS with your API / JSON result.
   PHOTOS: put files in public/products/ and register them in IMG ({ 'product-id': 'products/file.webp' }).
           Products without a photo show a clean garment illustration in the selected colour, so the layout stays consistent.
   SAMPLE values: sizes, colours, fabrics, MOQ and customisation below are dummy data. */

export const B = { name: 'Jajopore Enterprises', wa: '920000000000' }; /* keep in sync with category.js / index.html */

export const COLORS = {
  black: ['Black', '#1A1C20'], white: ['White', '#F5F5F2'], navy: ['Navy', '#1B2A49'], royal: ['Royal Blue', '#2250B8'],
  red: ['Red', '#B3262B'], green: ['Forest Green', '#1F4D3A'], grey: ['Grey', '#9096A0'], charcoal: ['Charcoal', '#3D424A'],
  pink: ['Pink', '#E58AA6'], olive: ['Olive', '#5E6B48'], sky: ['Sky Blue', '#7DB0DA']
};
export const SIZE_SETS = { full: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'], std: ['S', 'M', 'L', 'XL', '2XL'], w: ['XS', 'S', 'M', 'L', 'XL'] };
export const ALL_SIZES = SIZE_SETS.full;
export const CUSTOM = { sub: 'Sublimation', scr: 'Screen print', emb: 'Embroidery', ht: 'Heat transfer', lbl: 'Woven labels' };
export const GENDERS = [['men', 'Men'], ['women', 'Women'], ['unisex', 'Unisex']];
export const KIND_LABEL = { tee: 'T-shirt', polo: 'Polo shirt', tracksuit: 'Tracksuit', hoodie: 'Hoodie', jacket: 'Jacket', shorts: 'Shorts', joggers: 'Joggers', leggings: 'Leggings', crop: 'Crop top', set: '2-piece set' };

/* Category rail. `kind` + `color` draw the thumbnail. `match` (optional) lets a category be a rule instead of a field. */
export const CATEGORIES = [
  { id: 'tshirts', name: 'T-shirts', kind: 'tee', color: '#2250B8' },
  { id: 'polos', name: 'Polo Shirts', kind: 'polo', color: '#3D424A' },
  { id: 'tracksuits', name: 'Tracksuits', kind: 'tracksuit', color: '#1B2A49' },
  { id: 'hoodies', name: 'Hoodies', kind: 'hoodie', color: '#9096A0' },
  { id: 'jackets', name: 'Jackets', kind: 'jacket', color: '#1F4D3A' },
  { id: 'shorts', name: 'Shorts', kind: 'shorts', color: '#B3262B' },
  { id: 'joggers', name: 'Joggers', kind: 'joggers', color: '#1A1C20' },
  { id: 'leggings', name: 'Leggings', kind: 'leggings', color: '#3D424A' },
  { id: 'women', name: 'Women’s Wear', kind: 'set', color: '#E58AA6', match: p => p.gender === 'women' }
];

export const IMG = { /* 'pro-perf-tee': 'products/pro-perf-tee.webp' */ };

/* id, name, category, kind, gender, fabric, colours, size set, customisation, MOQ, label ('new' | 'feat' | '') */
const ROWS = [
  ['pro-perf-tee', 'Pro Performance Tee', 'tshirts', 'tee', 'unisex', 'Dri-fit Mesh', 'royal,red,black,white,navy', 'full', 'sub,scr,ht', 50, 'new'],
  ['classic-crew', 'Classic Crew Training Tee', 'tshirts', 'tee', 'men', 'Cotton Jersey', 'white,black,grey,navy', 'full', 'scr,emb,ht', 100, ''],
  ['sub-jersey', 'Sublimated Team Jersey', 'tshirts', 'tee', 'men', 'Polyester Interlock', 'red,royal,green,black', 'full', 'sub', 50, 'feat'],
  ['oversized-street', 'Oversized Street Tee', 'tshirts', 'tee', 'unisex', 'Cotton Jersey', 'black,white,olive,grey', 'std', 'scr,emb', 100, ''],
  ['w-fitted-tee', 'Women’s Fitted Training Tee', 'tshirts', 'tee', 'women', 'Dri-fit Mesh', 'pink,black,white,sky', 'w', 'sub,scr,ht', 50, ''],
  ['base-tee', 'Moisture-Wick Base Tee', 'tshirts', 'tee', 'men', 'Polyester Interlock', 'charcoal,black,navy', 'full', 'scr,ht', 100, ''],

  ['pique-polo', 'Piqué Team Polo', 'polos', 'polo', 'men', 'Cotton Piqué', 'navy,white,red,green', 'std', 'emb,lbl', 50, 'feat'],
  ['golf-polo', 'Performance Golf Polo', 'polos', 'polo', 'men', 'Stretch Polyester', 'white,navy,charcoal,royal', 'full', 'emb,ht,lbl', 50, 'new'],
  ['w-pique-polo', 'Women’s Piqué Polo', 'polos', 'polo', 'women', 'Cotton Piqué', 'white,pink,navy,green', 'w', 'emb,lbl', 50, ''],
  ['contrast-polo', 'Contrast Collar Club Polo', 'polos', 'polo', 'unisex', 'Polyester Interlock', 'green,navy,black,red', 'full', 'emb,sub', 100, ''],

  ['elite-travel', 'Elite Travel Tracksuit', 'tracksuits', 'tracksuit', 'men', 'Poly-Tricot', 'charcoal,black,navy', 'full', 'emb,ht,lbl', 50, 'new'],
  ['nylon-training', 'Nylon Training Tracksuit', 'tracksuits', 'tracksuit', 'unisex', 'Nylon Ripstop', 'black,royal,red', 'full', 'scr,emb', 100, ''],
  ['w-fleece-track', 'Women’s Fleece Tracksuit', 'tracksuits', 'tracksuit', 'women', 'Cotton Fleece', 'grey,pink,black,navy', 'w', 'emb,scr', 100, ''],
  ['warmup-track', 'Club Warm-up Tracksuit', 'tracksuits', 'tracksuit', 'men', 'Poly-Tricot', 'navy,green,red,black', 'full', 'sub,emb,lbl', 50, ''],

  ['heavy-hoodie', 'Heavyweight Pullover Hoodie', 'hoodies', 'hoodie', 'unisex', 'Cotton Fleece', 'black,grey,navy,olive,white', 'full', 'scr,emb', 100, ''],
  ['zip-hoodie', 'Zip Training Hoodie', 'hoodies', 'hoodie', 'men', 'Brushed Polyester', 'charcoal,black,royal', 'full', 'emb,ht', 50, ''],
  ['sub-hoodie', 'Sublimation Team Hoodie', 'hoodies', 'hoodie', 'unisex', 'Brushed Polyester', 'royal,red,green,black', 'full', 'sub', 50, 'feat'],
  ['w-crop-hoodie', 'Women’s Cropped Hoodie', 'hoodies', 'hoodie', 'women', 'French Terry', 'pink,grey,black,sky', 'w', 'emb,scr', 100, ''],

  ['stadium-wb', 'Stadium Windbreaker', 'jackets', 'jacket', 'unisex', 'Nylon Ripstop', 'black,navy,red', 'full', 'scr,emb,lbl', 50, 'feat'],
  ['coach-jacket', 'Coach Jacket', 'jackets', 'jacket', 'men', 'Nylon Ripstop', 'black,navy,green', 'full', 'scr,emb', 100, ''],
  ['tech-jacket', 'Lightweight Tech Jacket', 'jackets', 'jacket', 'men', 'Stretch Polyester', 'olive,black,charcoal', 'full', 'emb,ht,lbl', 50, 'new'],
  ['padded-jacket', 'Insulated Padded Jacket', 'jackets', 'jacket', 'unisex', 'Nylon Ripstop', 'black,navy,olive', 'full', 'emb,lbl', 100, 'feat'],
  ['softshell', 'Softshell Training Jacket', 'jackets', 'jacket', 'men', 'Bonded Softshell', 'charcoal,black,royal', 'full', 'emb,ht', 100, ''],
  ['w-track-jacket', 'Women’s Track Jacket', 'jackets', 'jacket', 'women', 'Poly-Tricot', 'pink,black,navy', 'w', 'emb,ht', 50, ''],

  ['aerotech-shorts', 'AeroTech Mesh Shorts', 'shorts', 'shorts', 'men', 'Dri-fit Mesh', 'white,black,navy,royal,red', 'full', 'sub,scr,ht', 50, ''],
  ['training-shorts', 'Training Shorts with Pockets', 'shorts', 'shorts', 'men', 'Stretch Polyester', 'black,charcoal,navy,green', 'full', 'scr,ht', 50, ''],
  ['basketball-shorts', 'Basketball Shorts', 'shorts', 'shorts', 'men', 'Polyester Interlock', 'red,royal,black,white', 'full', 'sub', 50, ''],
  ['w-run-shorts', 'Women’s Running Shorts', 'shorts', 'shorts', 'women', 'Stretch Polyester', 'pink,black,sky,navy', 'w', 'ht,scr', 50, ''],
  ['football-shorts', 'Football Match Shorts', 'shorts', 'shorts', 'men', 'Dri-fit Mesh', 'white,black,red,navy', 'full', 'sub,ht', 100, ''],

  ['dynamic-pant', 'Dynamic Training Pant', 'joggers', 'joggers', 'men', 'Stretch Polyester', 'charcoal,black,navy', 'full', 'ht,emb', 50, 'feat'],
  ['fleece-jogger', 'Tapered Fleece Joggers', 'joggers', 'joggers', 'unisex', 'Cotton Fleece', 'grey,black,navy,olive', 'full', 'emb,scr', 100, 'feat'],
  ['zip-track-pant', 'Zip-Ankle Track Pants', 'joggers', 'joggers', 'men', 'Poly-Tricot', 'black,navy,green', 'full', 'scr,lbl', 100, ''],
  ['w-cuffed-jogger', 'Women’s Cuffed Joggers', 'joggers', 'joggers', 'women', 'French Terry', 'grey,pink,black', 'w', 'emb,scr', 100, ''],

  ['perf-tights', 'Performance Training Tights', 'leggings', 'leggings', 'men', 'Spandex Blend', 'black,charcoal,navy', 'full', 'ht,lbl', 100, ''],
  ['hw-leggings', 'High-Waist Leggings', 'leggings', 'leggings', 'women', 'Spandex Blend', 'black,green,pink,navy', 'w', 'ht,lbl', 100, 'new'],
  ['compression-leg', 'Compression Leggings', 'leggings', 'leggings', 'unisex', 'Spandex Blend', 'black,grey,royal', 'full', 'sub,ht', 100, ''],

  ['w-seamless-bra', 'Women’s Seamless Sports Bra', 'women', 'crop', 'women', 'Spandex Blend', 'black,pink,sky,green', 'w', 'ht,lbl', 100, 'new'],
  ['w-gym-set', 'Women’s 2-Piece Gym Set', 'women', 'set', 'women', 'Spandex Blend', 'black,pink,navy,green', 'w', 'ht,lbl', 100, ''],
  ['w-crop-top', 'Women’s Crop Training Top', 'women', 'crop', 'women', 'Dri-fit Mesh', 'white,pink,black', 'w', 'sub,scr,ht', 50, ''],
  ['w-yoga-set', 'Women’s Yoga Set', 'women', 'set', 'women', 'Spandex Blend', 'sky,green,pink,grey', 'w', 'ht,lbl', 100, '']
];

const mk = ([id, name, cat, kind, gender, fabric, cols, sz, cu, moq, label]) => {
  const p = {
    id, name, cat, kind, gender, fabric, moq, label, img: IMG[id] || '',
    colors: cols.split(',').map(k => COLORS[k]),            /* [[name, hex], ...] */
    sizes: SIZE_SETS[sz],
    custom: cu.split(',').map(k => CUSTOM[k])
  };
  p.hay = [name, fabric, gender, KIND_LABEL[kind], ...p.colors.map(c => c[0]), ...p.custom].join(' ').toLowerCase();
  return p;
};
export const PRODUCTS = ROWS.map(mk);

/* Featured collection: one hero (model photo) + six product ids from PRODUCTS. */
export const FEATURED = {
  hero: { name: 'Elite Training Kit', sub: 'Performance tee and shorts, sublimation-ready', img: 'categories/sportswear.jpg' },
  ids: ['stadium-wb', 'dynamic-pant', 'tech-jacket', 'padded-jacket', 'fleece-jogger', 'sub-hoodie']
};
