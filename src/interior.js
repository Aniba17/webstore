/* ---------------------------------------------------------------------------------------------------------------
   INTERIOR — the inside of the shop during the walk-in.

   The showroom page (public/showroom/index.html) is a still picture of a room with displays standing on its
   floor. To walk into that room in 3D we do two things:

   1. ROOM.  A simple room (floor, ceiling, back wall, two side walls) is built behind the door and the showroom
      picture is PROJECTED onto it from one fixed point: the point the showroom's own camera looks from. Seen from
      that point the room is the showroom picture, pixel for pixel; seen from the doorway it is the same room in
      perspective (the logo wall, the red panel, the shelves, the polished floor).

   2. DISPLAYS.  The rail and the three mannequins are drawn as upright cut-outs standing on the floor at the
      same spots as the showroom's opening arrangement (plus their floor shadows and platform rims), so they are
      already there when the camera arrives.

   The camera's last stop is exactly the projection point, with exactly the showroom's lens, so the final 3D
   frame equals the showroom page and the page can fade in over it without any visible change.
   --------------------------------------------------------------------------------------------------------------- */
import * as THREE from 'three';
import { SHOWROOM_LAYOUT as L } from './showroom-layout.js';

export const SHOWROOM_URL = import.meta.env.BASE_URL + 'showroom/';

/* Measured on the showroom picture, in plate units (the same units as SHOWROOM.plate: 845 x 395). */
const ROOM = {
  backFootY: 268,                        // row where the back wall meets the floor
  backTopY: 38,                          // row where the back wall meets the ceiling
  leftFoot: [[-20, 350], [215, 271]],    // two points on the line where the left wall meets the floor
  rightFoot: [[745, 268], [865, 297]],   // same for the shelving unit on the right
};

export function createInterior(scene, renderer, opt = {}) {
  const { zBack = -11,        // scene z of the back wall (the shop is 11 deep)
          scale: s = 1.5,     // showroom metres -> scene units (makes the ceiling the same height as the shop front)
          wallHalf = 4.7,     // the side walls never go wider than this
          floorY = 0.004 } = opt;
  const { f, cx, hy, fh } = L.camera, P = L.plate, pd = P.pad;
  const PW = P.w + pd.l + pd.r, PH = P.h + pd.t + pd.b;

  /* ----- geometry of the room, in showroom metres (camera at the origin, X right, Y up, Z forward) ----- */
  const floorPt = (px, py) => { const Z = fh / (py - hy); return { X: (px - cx) * Z / f, Z }; };
  const Zb = fh / (ROOM.backFootY - hy);                    // distance to the back wall
  const camH = fh / f;                                      // eye height of the showroom's camera
  const Yc = camH + (hy - ROOM.backTopY) * Zb / f;          // ceiling height
  const zc = zBack + Zb * s;                                // scene z of the projection point
  const camY = camH * s;                                    // scene height of the projection point
  const Zfront = zc / s;                                    // showroom Z of the shop's doorway (scene z = 0)
  const xmax = wallHalf / s;

  const line = ([a, b]) => { const A = floorPt(...a), B = floorPt(...b), m = (B.X - A.X) / (B.Z - A.Z); return Z => A.X + (Z - A.Z) * m; };
  const XL = line(ROOM.leftFoot), XR = line(ROOM.rightFoot);
  const wallPoly = (fn, side) => {                          // [[X, Z], ...] from the doorway to the back wall
    const cl = x => side < 0 ? Math.max(x, -xmax) : Math.min(x, xmax), pts = [];
    const zs = [Zfront, Zb], x0 = fn(zs[0]), x1 = fn(zs[1]);
    pts.push([cl(x0), zs[0]]);
    if ((Math.abs(x0) > xmax) !== (Math.abs(x1) > xmax)) {  // the tapered line crosses the limit: keep a corner there
      const Zk = zs[0] + (side * xmax - x0) * (zs[1] - zs[0]) / (x1 - x0); pts.push([side * xmax, Zk]);
    }
    pts.push([cl(x1), zs[1]]); return pts;
  };
  const left = wallPoly(XL, -1), right = wallPoly(XR, 1);

  const pos = [], V = (X, Y, Z) => [X * s, Y * s, zc - Z * s];
  const tri = (a, b, c) => pos.push(...a, ...b, ...c);
  const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  const outline = [...left, ...right.slice().reverse()];    // convex, so a fan triangulates it
  for (let i = 1; i < outline.length - 1; i++) {
    const p = outline[0], q = outline[i], r = outline[i + 1];
    tri(V(p[0], floorY / s, p[1]), V(q[0], floorY / s, q[1]), V(r[0], floorY / s, r[1]));   // floor
    tri(V(p[0], Yc, p[1]), V(q[0], Yc, q[1]), V(r[0], Yc, r[1]));                           // ceiling
  }
  [left, right].forEach(w => { for (let i = 0; i < w.length - 1; i++) { const p = w[i], q = w[i + 1];
    quad(V(p[0], floorY / s, p[1]), V(q[0], floorY / s, q[1]), V(q[0], Yc, q[1]), V(p[0], Yc, p[1])); } });
  const bl = left[left.length - 1], br = right[right.length - 1];
  quad(V(bl[0], floorY / s, bl[1]), V(br[0], floorY / s, br[1]), V(br[0], Yc, br[1]), V(bl[0], Yc, bl[1]));   // back wall

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));

  /* ----- the projection: every point of the room looks up its colour on the showroom picture along the line to
          the projection point, with the showroom's own camera model (see proj() in the showroom page) ----- */
  const plateMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      map: { value: null }, uCam: { value: new THREE.Vector3(0, camY, zc) }, uS: { value: s },
      uP: { value: new THREE.Vector4(f, cx, hy, fh) }, uB: { value: new THREE.Vector4(pd.l, pd.t, PW, PH) },
      uTint: { value: new THREE.Vector3(1, 1, 1) }, uCeil: { value: Yc * s }, uStage: { value: new THREE.Vector2(1, 0) },   // uStage: screen height in px, 1 = fade to the showroom's stage colour
    },
    vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `
      uniform sampler2D map; uniform vec3 uCam, uTint; uniform float uS, uCeil; uniform vec4 uP, uB; uniform vec2 uStage; varying vec3 vW;
      void main(){
        vec3 d = vW - uCam;
        float Zc = max(-d.z / uS, .35);                              // behind the projection point: use a flat, blurred tone
        float xp = uP.y + uP.x * (d.x / uS) / Zc;
        float yp = uP.z + (uP.w - uP.x * (vW.y / uS)) / Zc;
        vec2 uv = vec2((xp + uB.x) / uB.z, (yp + uB.y) / uB.w);
        vec2 o = max(-uv, uv - 1.);
        float away = max(max(o.x, o.y), 0.);                        // how far outside the picture this point falls
        vec3 col = texture2D(map, vec2(clamp(uv.x, 0., 1.), 1. - clamp(uv.y, 0., 1.)), clamp(away * 70., 0., 7.)).rgb;
        if (away > 0.) {                                            // parts of the room the picture never showed (near the door): plain floor / wall / ceiling, not smeared edge pixels
          vec3 e = vec3(0.);
          if (vW.y < .06) {                                         // floor: carry it straight on toward the door instead of in a fan from the camera
            float Zr = uP.w / ((uB.w - uB.y) - uP.z);
            float ux = (uP.y + uP.x * (d.x / uS) / Zr + uB.x) / uB.z;
            for (int i = -2; i <= 2; i++) e += texture2D(map, vec2(clamp(ux + float(i) * .02, 0., 1.), .004), 3.).rgb;
            e /= 5.;
          } else {                                                  // wall / ceiling: start from the picture's own edge colour (blurred), settle to a plain tone further out
            vec3 edge = texture2D(map, vec2(clamp(uv.x, 0., 1.), 1. - clamp(uv.y, 0., 1.)), 7.).rgb;
            vec3 tone = vW.y > uCeil - .08 ? texture2D(map, vec2(.5, .9), 7.).rgb : (vW.x < 0. ? texture2D(map, vec2(.11, .5), 7.).rgb : texture2D(map, vec2(.93, .3), 7.).rgb);
            e = mix(edge, tone, smoothstep(.02, .3, away));
          }
          col = mix(col, e, smoothstep(0., .03, away));
        }
        float sy = 1. - gl_FragCoord.y / uStage.x;                  // the showroom's stage colour (a vertical gradient), for a tall narrow window
        vec3 stage = mix(vec3(.514, .451, .376), vec3(.706, .651, .588), smoothstep(.26, .74, sy));
        col = mix(col, stage, uStage.y * smoothstep(0., .05, away));
        gl_FragColor = vec4(col * uTint, 1.);
      }`,
  });
  const room = new THREE.Mesh(geo, plateMat); room.visible = false; room.frustumCulled = false; scene.add(room);

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const loader = new THREE.TextureLoader();
  loader.load(SHOWROOM_URL + P.src, t => {
    t.colorSpace = THREE.NoColorSpace;                         // raw picture values in, raw values out: no tone mapping, no re-colouring
    t.anisotropy = maxAniso; plateMat.uniforms.map.value = t; room.visible = true;
  });

  /* ----- the displays, standing where the showroom puts them when it opens ----- */
  const sprites = [];
  const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'),
    r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(52,36,20,.34)'); r.addColorStop(1, 'rgba(52,36,20,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const mesh = (pts, uvs, mat, order) => {                      // pts: 4 showroom-space corners [X, Y, Z]; uvs: 4 pairs
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap(p => V(...p)), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs.flat(), 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const m = new THREE.Mesh(g, mat); m.renderOrder = order; m.frustumCulled = false; scene.add(m); return m;
  };
  const spriteMat = tex => new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .01, toneMapped: false, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });

  L.objects.forEach(o => {
    const zone = Object.keys(L.start).find(k => L.start[k] === o.id); if (!zone) return;
    const sp = o.sprite, slot = L.slotScreen[zone], nat = L.nativeScreen[o.home];
    const sx = slot[0] + (zone === 'F' ? (o.shiftF || 0) : 0), sy = slot[1];
    const Z = fh / (sy - hy), X = (sx - cx) * Z / f, zN = fh / (nat[1] - hy), u = zN / f, k = zN / Z;   // k: on-screen scale at this depth
    const tex = loader.load(SHOWROOM_URL + sp.src, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; });
    const m = spriteMat(tex);
    const meshes = [];
    /* the part above the floor mark: an upright cut-out facing the street */
    const v0 = 1 - sp.ay / sp.h;
    meshes.push(mesh([[X - sp.ax * u, 0, Z], [X + (sp.w - sp.ax) * u, 0, Z], [X + (sp.w - sp.ax) * u, sp.ay * u, Z], [X - sp.ax * u, sp.ay * u, Z]],
                     [[0, v0], [1, v0], [1, 1], [0, 1]], m, 3));
    /* the part below the floor mark is the display's platform rim: it lies on the floor in front of the mark */
    const fl = (px, py) => { const p = floorPt(sx + (px - sp.ax) * k, sy + (py - sp.ay) * k); return [p.X, floorY / s + .0025, p.Z]; };
    meshes.push(mesh([fl(0, sp.ay), fl(sp.w, sp.ay), fl(sp.w, sp.h), fl(0, sp.h)], [[0, v0], [1, v0], [1, 0], [0, 0]], m, 2));
    /* soft contact shadow, drawn the way the showroom draws it (an ellipse of 2.4 r x 0.62 r around the mark) */
    const r = o.foot.rx, zt = fh / (sy - .31 * r * k - hy), zb = fh / (sy + .31 * r * k - hy), hw = 1.2 * r * u, y = floorY / s + .0012;
    meshes.push(mesh([[X - hw, y, zb], [X + hw, y, zb], [X + hw, y, zt], [X - hw, y, zt]], [[0, 0], [1, 0], [1, 1], [0, 1]],
                     new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }), 1));
    sprites.push({ mat: m, base: zone === 'F' ? 1.04 : .955 });   // the display in front is a touch brighter, as in the showroom
  });

  /* ----- the shop's lights: 0 = dark and closed, 1 = open ----- */
  const dim = new THREE.Vector3(.52, .49, .45), one = new THREE.Vector3(1, 1, 1), tint = new THREE.Vector3();
  function setLit(l) {
    tint.copy(dim).lerp(one, l); plateMat.uniforms.uTint.value.copy(tint);
    sprites.forEach(q => q.mat.color.setRGB(Math.pow(q.base * tint.x, 2.2), Math.pow(q.base * tint.y, 2.2), Math.pow(q.base * tint.z, 2.2)));   // brightness acts on screen values, as CSS does
  }
  setLit(0);

  /* ----- the showroom's own fit() (see fit in the showroom page), turned into the camera lens it needs ----- */
  function plateFrustum(w, h) {
    const H = Math.max(h, 520);                                  // the showroom page is at least 520 px tall
    const cover = Math.max(w / PW, H / PH), covers = cover * (P.core || 700) <= w + .5;
    let k, tx, ty;
    if (covers) { k = cover; tx = (w - PW * k) / 2 + pd.l * k; ty = H - (P.h + pd.b) * k; }
    else { const keep = 100; k = Math.min(w / 740, (H - keep) / P.h); tx = (w - P.w * k) / 2; ty = (H - keep - P.h * k) / 2; }
    const fp = f * k, pcx = tx + cx * k, pcy = ty + hy * k;     // focal length and principal point on screen, in px
    return { l: -pcx / fp, r: (w - pcx) / fp, t: pcy / fp, b: -(h - pcy) / fp, covers };   // tangents of the four frustum edges
  }

  /* when the picture does not fill the window (a phone held upright) the showroom shows it inset on its stage colour */
  function fitStage(covers, pxHeight) { plateMat.uniforms.uStage.value.set(pxHeight, covers ? 0 : 1); }

  return { zc, camY, plateFrustum, fitStage, setLit };
}
