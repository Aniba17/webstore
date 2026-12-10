
const SRC={"hoodie": {"f": "store/hoodie-f.webp", "o": "store/hoodie-o.webp", "m": "store/hoodie-m.webp"}, "jacket": {"f": "store/jacket-f.webp", "o": "store/jacket-o.webp", "m": "store/jacket-m.webp"}, "shirt": {"f": "store/shirt-f.webp", "o": "store/shirt-o.webp", "m": "store/shirt-m.webp"}};
const BAG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>';
const HANGER='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V7a2 2 0 1 0-2-2M12 8l9 6.5a1 1 0 0 1-.6 1.8H3.6A1 1 0 0 1 3 14.5L12 8z"/></svg>';
const P=[
  {n:'Charcoal fleece hoodie',p:79,r:'4.4',k:'hoodie'},
  {n:'Suede trucker with sherpa collar',p:299,o:349,r:'4.7',k:'jacket'},
  {n:'Sage linen work shirt',p:89,r:'4.2',k:'shirt'}
];
const SWATCH=['','#c8742e','#3f5f8c','#7b2d3a','#2f2f36','#b9b1a3'];
const col=P.map(()=>''), IM={}, cache={};
let cur=0;
const $=s=>document.querySelector(s);
/* ---- My Kit hand-off: same localStorage list that checkout.html reads ('je_kit'); catalogue/sample items are left untouched ---- */
const KEY='je_kit', CUR='$';   // CUR: currency symbol saved with each item; checkout.js shows it
const NAMES={'#c8742e':'Rust','#3f5f8c':'Blue','#7b2d3a':'Wine','#2f2f36':'Graphite','#b9b1a3':'Stone'};
const rd=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return[]}};
const wr=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch{}};
const total=()=>rd().filter(x=>/^[pf]/.test(x.key)).reduce((s,x)=>s+x.qty,0);
const badge=()=>{$('#n').textContent=total()};
function thumb(k,c){   // small tinted picture saved with the item, so checkout.html needs no canvas
  const im=IM[k+'f'],w=160,h=Math.round(im.naturalHeight*w/im.naturalWidth),cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const x=cv.getContext('2d');x.drawImage(im,0,0,w,h);
  if(c){x.globalCompositeOperation='color';x.fillStyle=c;x.fillRect(0,0,w,h);x.globalCompositeOperation='multiply';x.fillStyle=mix(c);x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';x.drawImage(im,0,0,w,h)}
  return cv.toDataURL('image/webp',.85);
}
function addLine(i){
  const p=P[i],c=col[i],key='f-'+p.k+(c?'-'+c.slice(1):''),kit=rd(),l=kit.find(x=>x.key===key);
  if(l)l.qty=Math.min(99,l.qty+1);else kit.push({key,qty:1,name:p.n,variant:'Colour: '+(NAMES[c]||'Original'),price:p.p,cur:CUR,img:thumb(p.k,c)});
  wr(kit);badge();
}

function mix(c){const n=parseInt(c.slice(1),16);return 'rgb('+[n>>16&255,n>>8&255,n&255].map(v=>Math.round(v+(255-v)*.55)).join(',')+')'}
function tint(k,w,c){
  const im=IM[k+w];if(!c)return im.src;
  const key=k+w+c;if(cache[key])return cache[key];
  const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;
  const x=cv.getContext('2d');x.drawImage(im,0,0);
  x.globalCompositeOperation='color';x.fillStyle=c;x.fillRect(0,0,cv.width,cv.height);
  x.globalCompositeOperation='multiply';x.fillStyle=mix(c);x.fillRect(0,0,cv.width,cv.height);
  x.globalCompositeOperation='destination-in';x.drawImage(im,0,0);
  return cache[key]=cv.toDataURL('image/webp',.92);
}
function avg(im){const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.drawImage(im,0,0,1,1);const d=x.getImageData(0,0,1,1).data;return 'rgb('+d[0]+','+d[1]+','+d[2]+')'}
const art=i=>`<img src="${tint(P[i].k,'f',col[i])}" alt="" draggable="false">`;
const mannequin=i=>`<img src="${IM[P[i].k+'m'].src}" alt="Model wearing ${P[i].n}"><img class="worn" src="${tint(P[i].k,'o',col[i])}" alt="">`;
const money=p=>`$${p.p}`+(p.o?` <s>$${p.o}</s>`:'');
$('#ic').innerHTML=BAG;
$('#grid').innerHTML=P.map((p,i)=>`<article class="card" data-i="${i}"><div class="tools"><button class="ib" data-a="heart" aria-label="Save">♡</button><button class="ib" data-a="try" aria-label="Try on">${HANGER}</button></div><div class="rate">★ ${p.r}</div><div class="art"></div><div class="nm">${p.n}</div><div class="pr">${money(p)}</div><button class="cart" data-a="cart" aria-label="Add ${p.n} to cart">${BAG}</button></article>`).join('');
const ART=[];
function paint(){
  P.forEach((_,i)=>{const e=document.querySelector(`[data-i="${i}"] .art`),h=art(i);if(ART[i]!==h){ART[i]=h;e.innerHTML=h}});
  $('#sw').innerHTML=SWATCH.map(c=>`<button style="background:${c||P[cur].avg}" aria-label="${c?'Colour '+c:'Original colour'}" aria-pressed="${c===col[cur]}" data-c="${c}"></button>`).join('');
  $('#pn').textContent=P[cur].n;
  $('#pp').innerHTML=money(P[cur]);
  $('#cnt').innerHTML=total()?`In cart: ${total()} · <a class="lk" href="checkout.html">View My Kit</a>`:'Cart is empty';
}
let shown=-1,wipe=null;
function build(){
  const st=$('#stage');
  st.innerHTML=P.map((p,i)=>`<div class="look" data-l="${i}">${mannequin(i)}</div>`).join('')+`<img class="head" src="${IM[P[0].k+'m'].src}" alt="">`;
  st.querySelectorAll('img').forEach(m=>m.decode().catch(()=>{}));
}
function recolor(w,i,fade){
  const o=w.querySelector('.worn'),src=tint(P[i].k,'o',col[i]);
  if(o.src===src)return;
  if(!fade){o.src=src;return}
  const n=o.cloneNode();n.src=src;w.appendChild(n);
  n.decode().catch(()=>{}).then(()=>{
    n.animate([{opacity:0},{opacity:1}],{duration:380,easing:'ease'}).onfinish=()=>{o.src=src;o.decode().catch(()=>{}).then(()=>n.remove())};
  });
}
function dress(i,anim){
  const L=[...$('#stage').querySelectorAll('.look')],w=L[i],go=anim&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(wipe)wipe.finish();
  cur=i;
  paint();
  if(i===shown){recolor(w,i,go);return}
  recolor(w,i,false);
  const old=L[shown];
  const end=()=>{w.classList.remove('wipe','in');w.classList.add('top');if(old&&old!==w)old.classList.remove('top');shown=i;wipe=null};
  if(!old||!go){end();return}
  w.classList.add('wipe','in');
  wipe=w.animate([{webkitMaskPosition:'0% 53%',maskPosition:'0% 53%'},{webkitMaskPosition:'0% 0%',maskPosition:'0% 0%'}],{duration:950,easing:'cubic-bezier(.45,.05,.25,1)',fill:'forwards'});
  wipe.onfinish=end;
}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),1800)}
function landed(i){
  addLine(i);
  $('#n').animate([{transform:'scale(1)'},{transform:'scale(1.5)'},{transform:'scale(1)'}],{duration:350});
  dress(i,true);
  toast('Added to My Kit: '+P[i].n);
}
function add(i){
  const card=document.querySelector(`[data-i="${i}"]`);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){landed(i);return}
  const im=card.querySelector('.art img'),b=im.getBoundingClientRect(),
    k=Math.min(b.width/im.naturalWidth,b.height/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k,
    x=b.left+(b.width-w)/2,y=b.top+(b.height-h)/2,t=$('#stage').getBoundingClientRect(),
    dx=t.left+t.width/2-(x+w/2),dy=t.top+t.height*.4-(y+h*.25);
  const o=document.createElement('div');o.className='fly';
  Object.assign(o.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  const s=art(i),half=`<div class="s c">${s}</div><div class="s l">${s}</div><div class="s r">${s}</div>`;
  o.innerHTML=`<div class="sh"><div class="h t">${half}</div><div class="h b">${half}</div></div>`;
  document.body.appendChild(o);
  card.classList.add('gone');
  const D=2500,ez='cubic-bezier(.45,0,.2,1)',A=(el,kf)=>el.animate(kf,{duration:D,fill:'forwards'});
  const sd='drop-shadow(0 10px 10px rgba(0,0,0,.28))',lift='drop-shadow(0 24px 20px rgba(0,0,0,.2))';
  A(o.querySelector('.sh'),[
    {transform:'scale(1)',filter:sd,offset:0,easing:ez},
    {transform:'scale(1.06)',filter:lift,offset:.09,easing:ez},
    {transform:'scale(1)',filter:sd,offset:.2},
    {transform:'scale(1)',offset:.62,easing:ez},
    {transform:'scale(.95)',offset:.67,easing:ez},
    {transform:'scale(1)',offset:.74},
    {transform:'scale(1)',filter:sd,offset:1}]);
  const fold=(e,d,p,q)=>A(e,[
    {transform:'rotateY(0deg)',filter:'brightness(1)',offset:0},
    {transform:'rotateY(0deg)',filter:'brightness(1)',offset:p,easing:ez},
    {transform:`rotateY(${d}deg)`,filter:'brightness(.8)',offset:q},
    {transform:`rotateY(${d}deg)`,filter:'brightness(.8)',offset:1}]);
  o.querySelectorAll('.s.l').forEach(e=>fold(e,180,.13,.36));
  o.querySelectorAll('.s.r').forEach(e=>fold(e,-180,.19,.42));
  A(o.querySelector('.h.b'),[
    {transform:'rotateX(0deg)',filter:'brightness(1)',offset:0},
    {transform:'rotateX(0deg)',filter:'brightness(1)',offset:.46,easing:ez},
    {transform:'rotateX(180deg)',filter:'brightness(.78)',offset:.64},
    {transform:'rotateX(180deg)',filter:'brightness(.78)',offset:1}]);
  const a=A(o,[
    {transform:'translate(0,0) scale(1) rotate(0deg)',opacity:1,offset:0},
    {transform:'translate(0,0) scale(1) rotate(0deg)',opacity:1,offset:.74,easing:'cubic-bezier(.35,0,.3,1)'},
    {transform:`translate(${dx*.5}px,${dy*.5-110}px) scale(.7) rotate(-14deg)`,opacity:1,offset:.89,easing:'cubic-bezier(.4,0,.7,1)'},
    {transform:`translate(${dx}px,${dy}px) scale(.3) rotate(0deg)`,opacity:0,offset:1}]);
  setTimeout(()=>landed(i),D*.9);
  a.onfinish=()=>{o.remove();card.classList.remove('gone')};
}
$('#grid').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const i=+b.closest('.card').dataset.i,a=b.dataset.a;
  if(a==='cart')add(i);
  else if(a==='try')dress(i,true);
  else if(a==='heart'){b.classList.toggle('on');b.textContent=b.classList.contains('on')?'♥':'♡'}
});
$('#sw').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  col[cur]=b.dataset.c;dress(cur,true);
});
Promise.all(Object.entries(SRC).flatMap(([k,v])=>[['f',v.f],['o',v.o],['m',v.m]].map(([w,u])=>new Promise(r=>{const im=new Image();im.onload=r;im.src=u;IM[k+w]=im})))).then(()=>{P.forEach(p=>p.avg=avg(IM[p.k+'f']));build();dress(0,false)});
badge();
