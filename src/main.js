import * as THREE from 'three';
import { gsap } from 'gsap';
import { createInterior } from './interior.js';
import { checkShowroomLayout } from './showroom-layout.js';

const PI=Math.PI,mobile=matchMedia('(pointer:coarse)').matches;
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.toneMapping=THREE.ACESFilmicToneMapping;
const walk=document.getElementById('walk');walk.insertBefore(R.domElement,walk.firstChild);   // the walk lives in the hero slot of the page
const S=new THREE.Scene();S.background=new THREE.Color(0xd8d2c8);
const cam=new THREE.PerspectiveCamera(40,1,.05,80);

/* ---------- procedural materials ---------- */
function T(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return t}
function speck(x,w,h,base,n,cols){x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){x.fillStyle=cols[i%cols.length];x.globalAlpha=.25+Math.random()*.35;const s=1+Math.random()*2.5;x.fillRect(Math.random()*w,Math.random()*h,s,s)}x.globalAlpha=1}
const M=o=>new THREE.MeshStandardMaterial(o);
function tileTex(rx,ry){return T(256,256,(x,w,h)=>{x.fillStyle='#e9e6df';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const cx=i*64+32,cy=j*64+32,g=x.createRadialGradient(cx,cy,2,cx,cy,34);g.addColorStop(0,'#fbfaf6');g.addColorStop(1,'#cfcac0');x.fillStyle=g;x.beginPath();x.moveTo(cx,cy-30);x.lineTo(cx+30,cy);x.lineTo(cx,cy+30);x.lineTo(cx-30,cy);x.fill()}},rx,ry)}
const tA=tileTex(1,11),tB=tileTex(6,12);
const mat={
 plaster:M({map:T(512,512,(x,w,h)=>speck(x,w,h,'#e4dccd',6000,['#cfc6b4','#f2ecdf','#d8cfbd']),3,1),roughness:.95}),
 granite:M({map:T(512,512,(x,w,h)=>speck(x,w,h,'#a9a59d',16000,['#6f6c66','#d0ccc2','#8a867e','#e6e2d8']),2,2),roughness:.85}),
 tiles:M({map:tA,bumpMap:tA,bumpScale:2,roughness:.7}),
 tilesW:M({map:tB,bumpMap:tB,bumpScale:2,roughness:.7}),
 steel:M({color:'#161616',roughness:.45,metalness:.5}),
 glass:M({color:'#ffffff',transparent:true,opacity:.07,roughness:.05,depthWrite:false}),
 pave:M({map:T(512,512,(x,w,h)=>{speck(x,w,h,'#c4bfb5',9000,['#a8a399','#dcd8ce']);x.strokeStyle='rgba(70,64,58,.4)';x.lineWidth=4;x.strokeRect(0,0,w,h)},30,38),roughness:.88}),
 floor:M({map:T(512,512,(x,w,h)=>speck(x,w,h,'#cdbba2',5000,['#bba98f','#dccdb7']),4,4),roughness:.38}),
 wall:M({map:T(512,512,(x,w,h)=>{speck(x,w,h,'#d8b891',4000,['#c9a67d','#e6c9a5']);x.fillStyle='rgba(110,75,40,.12)';for(let i=0;i<8;i++)x.fillRect(i*64,0,2,h)},4,1),roughness:.85}),
 ceil:M({color:'#efe4d3',roughness:.9}),
 niche:M({color:'#e9c9a2',roughness:.9,emissive:'#ffb878',emissiveIntensity:.05}),
 door:M({color:'#1f2f27',roughness:.5}),pot:M({color:'#b5683f',roughness:.9}),
 rail:M({color:'#c8ccd0',metalness:.6,roughness:.35,emissive:'#333',emissiveIntensity:.4}),
 wood:M({color:'#c9a171',roughness:.6})
};
const lampMat=new THREE.MeshBasicMaterial({color:0xffe2b0});
[['plaster',.5],['granite',.7],['pave',.6],['floor',.4],['wall',.5]].forEach(([k,s])=>{mat[k].bumpMap=mat[k].map;mat[k].bumpScale=s});
{const pm=new THREE.PMREMGenerator(R),es=new THREE.Scene();
 es.add(new THREE.Mesh(new THREE.SphereGeometry(10,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=normalize(p).y;vec3 sky=mix(vec3(.8,.78,.74),vec3(.5,.64,.9),smoothstep(0.,.8,h));gl_FragColor=vec4(mix(vec3(.42,.38,.34),sky,smoothstep(-.12,.08,h)),1.);}'})));
 const sp=new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.MeshBasicMaterial({color:new THREE.Color(8,7,5.5)}));sp.position.set(-6,6,7);sp.lookAt(0,0,0);es.add(sp);
 S.environment=pm.fromScene(es,.02).texture}
Object.values(mat).forEach(m=>m.envMapIntensity=.45);mat.floor.envMapIntensity=.8;mat.rail.envMapIntensity=1.3;mat.steel.envMapIntensity=1;
mat.skirt=M({color:'#8a6e50',roughness:.7});
function B(w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=m!==mat.glass;o.receiveShadow=true;S.add(o);return o}
function P(w,h,m,x,y,z,rx=0,ry=0){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx,ry,0);o.receiveShadow=true;S.add(o);return o}

/* ---------- exterior ---------- */
const SIGN='Jajopore Enterprises';
/* The shopfront is your picture (public/street/facade.webp), projected onto the street from the walk's first camera, so the first
   frame is the picture exactly. The glass doors are cut out of it: the real 3D doors, shop and displays show through them. */
const REF={w:1344,h:756,ml:360,mt:300,ew:2064,eh:1056};                 // picture size, margins added around it, size of the padded texture
const refCam=new THREE.PerspectiveCamera(40,REF.w/REF.h,.05,80);refCam.position.set(0,2.05,9.8);refCam.lookAt(0,2.65,-.2);refCam.updateMatrixWorld();
const refVP=new THREE.Matrix4().multiplyMatrices(refCam.projectionMatrix,refCam.matrixWorldInverse);
const facadeTex=new THREE.TextureLoader().load(import.meta.env.BASE_URL+'street/facade.webp',t=>{t.colorSpace=THREE.NoColorSpace;t.anisotropy=8});   // raw picture values in, raw values out
function picMat(ground){return new THREE.ShaderMaterial({transparent:ground,depthWrite:!ground,polygonOffset:ground,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
 uniforms:{map:{value:facadeTex},uVP:{value:refVP}},
 vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`uniform sampler2D map;uniform mat4 uVP;varying vec3 vW;
  void main(){
   vec4 c=uVP*vec4(vW,1.);vec2 n=c.xy/c.w;
   vec2 q=vec2((n.x*.5+.5)*${REF.w}.,(.5-n.y*.5)*${REF.h}.);                    // where this point sits in the picture, in picture pixels
   vec2 tp=q+vec2(${REF.ml}.,${REF.mt}.);vec2 uv=tp/vec2(${REF.ew}.,${REF.eh}.);uv.y=1.-uv.y;
   if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)discard;
   ${ground?'':'if((tp.x>651.&&tp.x<905.&&tp.y>652.&&tp.y<920.)||(tp.x>1157.&&tp.x<1416.&&tp.y>654.&&tp.y<920.))discard;'}   // window glass: the picture's own rack/mannequins are cut out, the real interior shows through
   vec4 t=texture2D(map,uv);if(t.a<.5)discard;
   float a=${ground?`smoothstep(${REF.h}.,${REF.h-16}.,q.y)`:'1.'};              // the pavement fades out at the bottom edge of the picture
   gl_FragColor=vec4(t.rgb,a);
  }`})}
S.background=new THREE.Color(0x0a0807);
P(40,50,new THREE.MeshBasicMaterial({color:0x2a1f17}),0,0,5,-PI/2);     // street beyond the picture
{const w=new THREE.Mesh(new THREE.PlaneGeometry(24,8),picMat(true));w.rotation.x=-PI/2;w.position.set(0,.003,4);w.renderOrder=1;S.add(w)}   // the picture's pavement, lying on the ground
{const w=new THREE.Mesh(new THREE.PlaneGeometry(20,9.5),picMat(false));w.position.set(0,4.75,0);S.add(w)}                                      // the picture's shopfront, standing at the door line


B(.1,2.8,.12,mat.steel,-1.0,1.6,-.05);B(.1,2.8,.12,mat.steel,1.0,1.6,-.05);B(2.1,.07,.1,mat.steel,0,2.965,-.05);
const refl=new THREE.MeshBasicMaterial({map:T(256,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);[[0,0],[.18,0],[.26,.5],[.34,0],[.55,0],[.6,.28],[.7,0],[1,0]].forEach(([s,a])=>g.addColorStop(s,'rgba(235,242,255,'+a+')'));x.fillStyle=g;x.fillRect(0,0,w,h)}),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.6,toneMapped:false});
/* hinged double glass door: two steel-framed leaves that swing inward */
const dGlass=mat.glass.clone(),dRefl=refl.clone();dGlass.side=dRefl.side=THREE.DoubleSide;
const doorL=[];
function LB(g,w,h,d,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat.steel);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
function CY(g,r,len,x,y,z,rx){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,10),mat.steel);o.position.set(x,y,z);o.rotation.x=rx||0;o.castShadow=true;g.add(o)}
[-1,1].forEach(k=>{
 const hinge=new THREE.Group();hinge.position.set(k*.95,0,-.05);S.add(hinge);
 const g=new THREE.Group();g.position.x=-k*.47;hinge.add(g);
 LB(g,.06,2.88,.05,.44,1.48,0);LB(g,.06,2.88,.05,-.44,1.48,0);LB(g,.94,.07,.05,0,2.885,0);LB(g,.94,.2,.05,0,.14,0);
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(.82,2.61),dGlass);gl.position.y=1.545;g.add(gl);
 const rf=new THREE.Mesh(new THREE.PlaneGeometry(.82,2.61),dRefl);rf.position.set(0,1.545,.002);g.add(rf);
 [-1,1].forEach(s=>{CY(g,.013,.75,-k*.36,1.05,s*.065);[.75,1.35].forEach(yy=>CY(g,.008,.05,-k*.36,yy,s*.04,PI/2))});
 [.3,1.5,2.7].forEach(yy=>CY(g,.018,.1,k*.47,yy,0));
 doorL.push(hinge)});
const spill=new THREE.PointLight(0xffd2a0,0,5,2);spill.position.set(0,.7,1.2);S.add(spill);

/* ---------- interior ---------- */
const ZB=-11;
const interior=createInterior(S,R,{zBack:ZB});                          // the showroom picture projected as a room + its displays

const fabric=T(64,64,(x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);for(let i=0;i<16;i++){x.fillStyle=i%2?'#5a5a5a':'#b0b0b0';x.globalAlpha=.7;x.fillRect(i*4,0,3,h);x.fillRect(0,i*4,w,2)}x.globalAlpha=1},28,28);
function stripeMap(){return T(8,64,(x,w,h)=>{x.fillStyle='#f4f2ec';x.fillRect(0,0,w,h);x.fillStyle='#1d4fc4';x.fillRect(0,0,w,h/2)},1,1/.3)}
function garment(o){
 const g=new THREE.Group(),w=o.w/2,L=o.L,s=new THREE.Shape(),short=o.t==='tee';
 const left=short?[[-w*.9,-.06],[-w-.17,-.26],[-w-.1,-.37],[-w+.02,-.25],[-w+.02,-L]]:[[-w*.9,-.06],[-w-.1,-L*.8],[-w+.03,-L*.8],[-w+.03,-L]];
 s.moveTo(-.08,0);left.forEach(p=>s.lineTo(p[0],p[1]));[...left].reverse().forEach(p=>s.lineTo(-p[0],p[1]));s.lineTo(.08,0);s.quadraticCurveTo(0,-.1,-.08,0);
 const geo=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelThickness:.01,bevelSize:.01,bevelSegments:1});geo.translate(0,0,-.025);
 const m=new THREE.MeshPhysicalMaterial({color:o.c,map:o.map||null,roughness:.95,bumpMap:fabric,bumpScale:1.2,sheen:1,sheenRoughness:.7,sheenColor:new THREE.Color(o.c).lerp(new THREE.Color(0xffffff),.4)}),body=new THREE.Mesh(geo,m);body.castShadow=body.receiveShadow=true;g.add(body);
 if(o.hood){const h=new THREE.Mesh(new THREE.TorusGeometry(.12,.05,8,20),m);h.position.set(0,-.03,.015);h.scale.set(1,.9,.7);g.add(h);[-.04,.04].forEach(x=>{const c=new THREE.Mesh(new THREE.BoxGeometry(.008,.2,.008),mat.wood);c.position.set(x,-.17,.04);g.add(c)})}
 if(o.txt){const p=new THREE.Mesh(new THREE.PlaneGeometry(.22,.11),new THREE.MeshBasicMaterial({map:T(256,128,(x,w,h)=>{x.font='italic 800 90px Arial';x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(SIGN.split(' ').map(w=>w[0]).join(''),w/2,h/2)}),transparent:true}));p.position.set(0,-.3,.062);g.add(p)}
 const th=Math.atan2(.11,w*.9),len=Math.hypot(w*.9,.11);
 [-1,1].forEach(k=>{const b=new THREE.Mesh(new THREE.BoxGeometry(len,.012,.014),mat.wood);b.position.set(k*w*.45,.015,.03);b.rotation.z=-k*th;g.add(b)});
 const hk=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.12),mat.wood);hk.position.set(0,.13,.03);g.add(hk);
 const tor=new THREE.Mesh(new THREE.TorusGeometry(.03,.005,6,14,PI*1.6),mat.wood);tor.position.set(0,.2,.03);tor.rotation.z=PI*.7;g.add(tor);
 return g}
const items=[
 {c:'#e9e6df',w:.5,L:.95,t:'tee'},{c:'#141414',w:.5,L:.95,t:'tee'},{c:'#bdb6a8',w:.5,L:.95,t:'tee'},{c:'#c49a9a',w:.52,L:1.0,t:'long'},
 {c:'#4a5a34',w:.6,L:1.1,t:'long',hood:1},{c:'#4d4f53',w:.64,L:1.15,t:'long',hood:1},{c:'#ffffff',w:.5,L:1.0,t:'long',map:stripeMap()},
 {c:'#e7dfcf',w:.5,L:.95,t:'tee'},{c:'#1c4fd0',w:.5,L:.95,t:'tee',txt:1},{c:'#1b2748',w:.5,L:1.0,t:'long'}];
/* ---------- lights ---------- */
S.add(new THREE.HemisphereLight(0xfff4e6,0xb8aa98,.7));
const sun=new THREE.DirectionalLight(0xfff0dc,2.7);sun.position.set(-7,9,12);sun.castShadow=true;
sun.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:50});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;S.add(sun);
/* ---------- camera timeline (GSAP, scrubbed by scroll) ---------- */
const C={y:2.05,z:9.8,ly:2.65},A={lit:0,ex:.92},Pr={v:0};let tl,tgt=0,plate,base,inside=false;
function build(){
 const W=walk.clientWidth,H=walk.clientHeight,a=W/H,keep=tl?tl.progress():0;
 cam.aspect=a;cam.fov=a<1?58:a<1.5?48:40;cam.updateProjectionMatrix();R.setSize(W,H);
 {const t=Math.tan(cam.fov*PI/360),pt=Math.tan(20*PI/180),ph=pt*REF.w/REF.h*.995;                 // pt/ph: half height / half width of the shopfront picture, as tangents from the street camera
  if(a>REF.w/REF.h){const v=ph/a,off=.4*(pt-v);base={l:-ph,r:ph,t:v+off,b:-v+off}}               // wide screen: the picture fills the full width, sharp edge to edge (a little is trimmed top and bottom instead of padding the sides)
  else base={l:-t*a,r:t*a,t:t,b:-t}}
 plate=interior.plateFrustum(W,H);interior.fitStage(plate.covers,R.domElement.height);   // the lens the showroom page is drawn with
 const zEnd=interior.zc;                                                 // last stop: the showroom's camera position
 tl&&tl.kill();Object.assign(C,{y:2.05,z:a<1?11.5:9.8,ly:2.65});Object.assign(A,{lit:0,ex:.92});doorL.forEach(h=>h.rotation.y=0);
 tl=gsap.timeline({paused:true});
 tl.to(A,{lit:1,duration:1.6,ease:'sine.inOut'},0)                    // 09:58 closed → 10:00 open, store lights come on
   .to(C,{z:zEnd,duration:9,ease:'power2.inOut'},0)                   // one continuous dolly: street → doorway → interior
   .to(C,{y:interior.camY,ly:interior.camY,duration:9,ease:'sine.inOut'},0)   // eye level settles, looking straight ahead
   .to(doorL[0].rotation,{y:1.65,duration:1.7,ease:'power2.inOut'},3.0)                    // left leaf swings inward
   .to(doorL[1].rotation,{y:-1.6,duration:1.75,ease:'power2.inOut'},3.12)                // right leaf follows a beat later
   .to(A,{ex:1.12,duration:2.2,ease:'sine.inOut'},5.6);               // eyes adjust to the warm interior
 tl.progress(keep)}
build();addEventListener('resize',build);

/* ---------- input: wheel / touch / keys / button ---------- */
const go=t=>{tgt=Math.max(0,Math.min(1,t));if(tgt>.9)tgt=1;gsap.to(Pr,{v:tgt,duration:1.5,ease:'power3.out',overwrite:true})};
const wrap=document.getElementById('walkwrap'),runPx=()=>Math.max(1,wrap.offsetHeight-walk.offsetHeight);
const onScroll=()=>go((-wrap.getBoundingClientRect().top+parseFloat(getComputedStyle(walk).top))/runPx());   // scroll position -> walk progress
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);

/* ---------- render ---------- */
const $=id=>document.getElementById(id);let was={};
function flag(k,cls,on){if(was[k]!==on){was[k]=on;walk.classList.toggle(cls,on)}}
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function lens(b){                                                       // 0 = the street camera's lens, 1 = the showroom page's own lens
 const m=(x,y)=>x+(y-x)*b,n=cam.near;
 cam.projectionMatrix.makePerspective(m(base.l,plate.l)*n,m(base.r,plate.r)*n,m(base.t,plate.t)*n,m(base.b,plate.b)*n,n,cam.far);
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}

/* ---------- hand-off to the showroom page ----------
   The walk ends on the showroom's own camera, so the last 3D frame equals the showroom page. The page (an iframe,
   public/showroom/, loaded untouched from the start) fades in over it and from then on owns the mouse and keys. */
const frameEl=$('showroom'),fxEl=document.querySelector('.fx');
let visited=false,pullSum=0,pullAt=0;
function setInside(on){if(on===inside)return;inside=on;walk.classList.toggle('inside',on);frameEl.toggleAttribute('inert',!on);
 if(on){visited=true;try{frameEl.contentWindow.focus()}catch(e){}}}
frameEl.addEventListener('load',()=>{
 try{frameEl.contentWindow.addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();scrollBy({top:e.deltaY,behavior:'instant'})},{passive:false})}catch(e){}   // the page lives in an iframe: pass its scroll-ups on
 if(import.meta.env.DEV)checkShowroomLayout(frameEl)});

let onscreen=true;new IntersectionObserver(([e])=>onscreen=e.isIntersecting).observe(walk);   // no drawing while the hero is scrolled out of view
function frame(){
 tl.progress(Pr.v);
 cam.position.set(0,C.y,C.z);cam.lookAt(0,C.ly,C.z-10);lens(smooth(.55,1,Pr.v));
 const l=A.lit;interior.setLit(.8+.2*l);
 R.toneMappingExposure=A.ex;refl.opacity=dRefl.opacity=.1-.05*l;
 spill.intensity=14*l*Math.max(0,Math.min(1,doorL[0].rotation.y/1.2));
 const open=l>.45;flag('o','open',open);flag('m','moved',Pr.v>.02);flag('i','in',Pr.v>.62);
 const rv=smooth(.9,1,Pr.v);                                                // showroom page: 0 = hidden, 1 = fully in front
 if(was.rv!==rv){was.rv=rv;frameEl.style.opacity=rv;fxEl.style.opacity=1-smooth(.62,.9,Pr.v)}
 setInside(Pr.v>=.995);
 if(visited&&Pr.v<.6){visited=false;try{frameEl.contentWindow.location.reload()}catch(e){}}   // back on the street: the showroom starts fresh next time
 if(rv<1&&onscreen)R.render(S,cam);requestAnimationFrame(frame)}                  // nothing to draw once the page covers the canvas
if(import.meta.env.DEV)window.__jp={Pr,gsap,go};   // dev-only handle for testing; not in the production build
onScroll();frame();
