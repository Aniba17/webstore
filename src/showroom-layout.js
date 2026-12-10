/* Mirror of the layout numbers in public/showroom/index.html (the SHOWROOM block).
   Only the 3D walk-in reads this, to draw the same room and the same displays in perspective before the real
   showroom fades in. The showroom itself never reads it and is not modified.
   If you ever move a display or change the plate in the showroom, run  checkShowroomLayout(iframe)  (it runs
   automatically in dev) and it will tell you which numbers to update here. */

export const SHOWROOM_LAYOUT = {
  plate: { src: 'assets/showroom-bg.webp', w: 845, h: 395, pad: { l: 20, r: 20, t: 0, b: 38 }, core: 700 },
  camera: { f: 700, cx: 422.5, hy: 100, fh: 1124 },
  nativeScreen: { F: [421, 381], A: [215.5, 337.5], B: [555.5, 325], C: [695.7, 355] },
  slotScreen: { F: [421, 402], A: [215.5, 312], B: [555.5, 299], C: [695.7, 329] },
  objects: [
    { id: 'rail',   home: 'A', foot: { rx: 108 }, shiftF: -40, sprite: { src: 'assets/rail.webp',   w: 220.0, h: 266.0, ax: 109.5, ay: 244.5 } },
    { id: 'dummy1', home: 'F', foot: { rx: 67 },               sprite: { src: 'assets/dummy1.webp', w: 162.5, h: 315.0, ax: 81.8,  ay: 300.3 } },
    { id: 'dummy2', home: 'B', foot: { rx: 42 },               sprite: { src: 'assets/dummy2.webp', w: 88.0,  h: 219.0, ax: 43.5,  ay: 208.5 } },
    { id: 'dummy3', home: 'C', foot: { rx: 55 },               sprite: { src: 'assets/dummy3.webp', w: 114.5, h: 294.0, ax: 57.2,  ay: 280.5 } },
  ],
  start: { F: 'dummy1', A: 'rail', B: 'dummy2', C: 'dummy3' },
};

/* Compares this mirror with the live SHOWROOM object inside the loaded showroom page. */
export function checkShowroomLayout(frame) {
  try {
    const live = frame.contentWindow.eval('SHOWROOM');
    const L = SHOWROOM_LAYOUT, bad = [];
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    if (!same(live.plate.pad, L.plate.pad) || live.plate.w !== L.plate.w || live.plate.h !== L.plate.h || live.plate.src !== L.plate.src) bad.push('plate');
    if (!same(live.camera, L.camera)) bad.push('camera');
    if (!same(live.nativeScreen, L.nativeScreen)) bad.push('nativeScreen');
    if (!same(live.slotScreen, L.slotScreen)) bad.push('slotScreen');
    if (!same(live.start, L.start)) bad.push('start');
    L.objects.forEach(o => {
      const q = live.objects.find(x => x.id === o.id);
      if (!q || !same(q.sprite, o.sprite) || q.home !== o.home || q.foot.rx !== o.foot.rx || (q.shiftF || 0) !== (o.shiftF || 0)) bad.push('objects.' + o.id);
    });
    if (bad.length) console.warn('[showroom-layout] out of date with public/showroom/index.html:', bad.join(', '));
    return bad;
  } catch (e) { return null; }
}
