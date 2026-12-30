'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const C=[['Sahana','+91 95001 81230'],['Nithish','+91 86681 68770'],['Jayasri','+91 86673 63896'],['Elumalai','+91 63822 42146']];
const CAT=['Courses','Internship','Student projects','Client projects','Workshops','Industrial visits','College add-on','Company','Hiring'];
const COL=[['Red','#e3263a'],['Orange','#f5812a'],['Yellow','#f7cf3c'],['Green','#36a15a'],['Teal','#1fb0ac'],['Blue','#2f6df0'],['Purple','#7d46d6'],['Pink','#f06aa8'],['Light','#f3efe9'],['Dark','#26222b']];
const mem={get:(k,d)=>{try{return JSON.parse(localStorage.getItem('dv-'+k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem('dv-'+k,JSON.stringify(v))}catch{}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let all=[],sheet={},list=[],shown=0,at=0,cat=-1,col=-1,q='',onlySaved=false,mixed=null;
const saved=new Set(mem.get('saved',[])),picked=new Set();
const hash=()=>C.findIndex(c=>c[0].toLowerCase()===location.hash.slice(1).toLowerCase());
let who=hash();if(who<0)who=mem.get('who',0);
const id=d=>'DV'+String(d.n).padStart(3,'0');
const I={save:'<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fill" d="M7 4h10v16l-5-4-5 4z"/></svg>',pick:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.3l2.6 2.6 4.9-5.4"/></svg>',dl:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/></svg>'};
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e};

/* a poster = one picture + the contact strip of the chosen person laid on top */
function strip(d,flip){
  if(!who)return null;
  const [x0,y0,x1,y1]=d.b,w=x1-x0,h=y1-y0,s=sheet[d.s],e=el('span','strip'+(flip?' flip':''));
  const top=d.y+(who-1)*(h+8);
  Object.assign(e.style,{left:x0/10.8+'%',top:y0/13.5+'%',width:w/10.8+'%',height:h/13.5+'%',backgroundImage:`url(p/st/${d.s}.webp)`,backgroundSize:`${s[0]/w*100}% ${s[1]/h*100}%`,backgroundPosition:`${s[0]>w?4/(s[0]-w)*100:0}% ${s[1]>h?top/(s[1]-h)*100:0}%`});
  if(flip)e.style.setProperty('--d',Math.random()*620+'ms');
  return e;
}
function face(d,big,tag='button'){
  const p=el(tag,'p');p.style.setProperty('--bg','#'+d.bg);
  if(tag==='button'){p.type='button';p.setAttribute('aria-label',`Open ${id(d)}: ${d.h}`)}
  const i=new Image(big?1080:432,big?1350:540);i.alt=big?`${id(d)}. ${d.h}`:'';i.decoding='async';if(!big)i.loading='lazy';
  if(big){p.style.background=`url(p/th/${id(d)}.webp) center/cover`}
  i.src=`p/${big?'hd':'th'}/${id(d)}.webp`;p.append(i);const s=strip(d);if(s)p.append(s);p._d=d;return p;
}
function restrip(flip){
  const H=innerHeight;
  $$('.p').forEach(p=>{const o=p.querySelector('.strip'),r=p.getBoundingClientRect(),v=flip&&!calm&&r.bottom>0&&r.top<H,n=strip(p._d,v);
    if(!n){if(o)o.remove();return}
    p.append(n);if(o)v?setTimeout(()=>o.remove(),parseFloat(n.style.getPropertyValue('--d'))+90):o.remove()});
}
function names(){
  $$('.names').forEach(b=>{b.replaceChildren(...C.map((c,k)=>{const n=el('button');n.type='button';n.textContent=c[0];n.setAttribute('role','radio');n.dataset.k=k;n.onclick=()=>setWho(k);
    n.onkeydown=e=>{const m={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(m){e.preventDefault();e.stopPropagation();setWho((k+m+4)%4);b.children[who].focus()}};return n}))});
  lit();
}
function lit(strike){
  $$('.names button').forEach(n=>{const on=+n.dataset.k===who;n.setAttribute('aria-checked',on);n.tabIndex=on?0:-1;n.classList.toggle('strike',!!(on&&strike))});
  $('#who').innerHTML=`Every poster on this wall now carries <b>${C[who][0]}, ${C[who][1]}</b>. Tap another name to change them all.`;
}
function setWho(k){if(k===who)return;who=k;mem.set('who',k);history.replaceState(null,'','#'+C[k][0].toLowerCase());lit(true);restrip(true)}

function card(d){
  const c=el('div','card');c.dataset.n=d.n;const f=face(d);f.onclick=()=>open(d,f);
  const m=el('div','meta',`<span>${id(d)}</span>`);
  const b=(k,l,fn)=>{const x=el('button','ic',I[k]);x.type='button';x.title=l;x.setAttribute('aria-label',`${l} ${id(d)}`);x.onclick=()=>fn(x);m.append(x);return x};
  b('save','Save',()=>toggleSave(d)).setAttribute('aria-pressed',saved.has(d.n));
  b('pick','Pick for ZIP',()=>togglePick(d)).setAttribute('aria-pressed',picked.has(d.n));
  b('dl','Download JPG',x=>download(d,x));
  c.classList.toggle('on',picked.has(d.n));c.append(f,m);return c;
}
function marks(d){
  const c=$(`.wall .card[data-n="${d.n}"]`);
  if(c){c.classList.toggle('on',picked.has(d.n));const b=c.querySelectorAll('.ic');b[0].setAttribute('aria-pressed',saved.has(d.n));b[1].setAttribute('aria-pressed',picked.has(d.n))}
  if($('#view').open&&list[at]===d)side(d);
  $('#savedN').textContent=saved.size;$('#tray').hidden=!picked.size||$('#view').open;$('#trayN').textContent=picked.size;$('#trayW').textContent=picked.size===1?'poster picked':'posters picked';
}
function toggleSave(d){saved.has(d.n)?saved.delete(d.n):saved.add(d.n);mem.set('saved',[...saved]);marks(d)}
function togglePick(d){if(!picked.has(d.n)&&picked.size>=60)return toast('60 posters is the most for one ZIP. Download these first.');picked.has(d.n)?picked.delete(d.n):picked.add(d.n);marks(d)}

function more(){
  if(shown>=list.length)return;const f=document.createDocumentFragment();
  for(const d of list.slice(shown,shown+48))f.append(card(d));shown+=48;$('#wall').append(f);
}
function apply(jump){
  const w=q.toLowerCase().split(/\s+/).filter(Boolean);
  list=(mixed||all).filter(d=>(cat<0||d.c===cat)&&(col<0||d.k===col)&&(!onlySaved||saved.has(d.n))&&w.every(t=>/^(dv)?\d+$/.test(t)?d.n===+t.replace('dv',''):d.f.includes(t)));
  shown=0;$('#wall').replaceChildren();more();
  $('#none').hidden=!!list.length;$('#none p').textContent=onlySaved&&!saved.size?'Nothing saved yet. Tap the bookmark under a poster to keep it here.':'No poster matches this.';
  $('#count').textContent=list.length?`${list.length.toLocaleString('en-IN')} ${onlySaved?'saved ':''}${list.length===1?'poster':'posters'}`:'';
  $$('#cats button').forEach((b,k)=>b.setAttribute('aria-pressed',cat===k-1));
  $$('#cols button').forEach((b,k)=>b.setAttribute('aria-pressed',col===k));
  $('#saved').setAttribute('aria-pressed',onlySaved);
  if(jump){const y=$('#bar').offsetTop;if(scrollY>y)scrollTo(0,y)}
}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

function side(d){
  $('#vno').textContent=id(d);$('#vh').textContent=d.h;$('#vc').textContent=CAT[d.c];
  const s=saved.has(d.n),p=picked.has(d.n);
  $('#save').setAttribute('aria-pressed',s);$('#save').textContent=s?'Saved':'Save';$('#pick').setAttribute('aria-pressed',p);$('#pick').textContent=p?'Picked':'Pick for ZIP';
}
function show(){
  const d=list[at],b=$('#big');b.replaceChildren(face(d,true,'div'));b.classList.remove('in');void b.offsetWidth;b.classList.add('in');side(d);
  $('#prev').disabled=!at;$('#next').disabled=at===list.length-1;
  for(const k of[at+1,at-1])if(list[k])new Image().src=`p/hd/${id(list[k])}.webp`;
}
function open(d,from){
  at=list.indexOf(d);if(at<0){list=[d,...list];at=0}
  const v=$('#view'),b=$('#big'),go=()=>{if(from)from.style.viewTransitionName='';b.style.viewTransitionName='poster';if(!v.open)v.showModal();document.documentElement.style.overflow='hidden';$('#tray').hidden=true;show();b.classList.remove('in')};
  if(from&&document.startViewTransition&&!calm){from.style.viewTransitionName='poster';document.startViewTransition(go).finished.finally(()=>b.style.viewTransitionName='')}else go();
}
/* the search box types its own examples until someone uses it */
function hints(){
  const q=$('#q'),L=['python course','internship','final year project','DV4967','teal web design'],base='Search ';let w=0,k=0,d=1,live=!calm;
  q.addEventListener('focus',()=>{live=false;q.placeholder='Search a course, a word or a number'},{once:true});
  (function step(){if(!live)return;k+=d;q.placeholder=base+L[w].slice(0,k);let t=d>0?70:28;if(k===L[w].length&&d>0){d=-1;t=1700}else if(k===0){d=1;w=(w+1)%L.length;t=260}setTimeout(step,t)})();
}
const go=k=>{if(list[at+k]){at+=k;show()}};

const load=u=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=()=>n(Error('load'));i.src=u});
async function blob(d,k=who){
  const [i,s]=await Promise.all([load(`p/hd/${id(d)}.webp`),k?load(`p/st/${d.s}.webp`):null]);
  const c=el('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');x.drawImage(i,0,0);
  if(s){const [x0,y0,x1,y1]=d.b,w=x1-x0,h=y1-y0;x.drawImage(s,4,d.y+(k-1)*(h+8),w,h,x0,y0,w,h)}
  return new Promise((y,n)=>c.toBlob(b=>b?y(b):n(Error('blob')),'image/jpeg',.94));
}
const file=(d,k=who)=>`${id(d)}_${C[k][0]}.jpg`;
function give(b,n){const a=el('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2e4)}
let tt;function toast(t){const e=$('#toast');($('#view').open?$('#view'):document.body).append(e);e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2800)}
async function download(d,b){b.disabled=true;b.style.setProperty('--pr',.7);try{const k=who;give(await blob(d,k),file(d,k));b.style.setProperty('--pr',1);setTimeout(()=>b.style.setProperty('--pr',0),500);toast(`${file(d,k)} downloaded`)}catch{b.style.setProperty('--pr',0);toast('The poster did not load. Check your connection and try again.')}b.disabled=false}
async function share(d){
  try{const f=new File([await blob(d)],file(d),{type:'image/jpeg'});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});else{give(f,f.name);toast('This browser cannot share pictures, so the JPG was downloaded.')}}
  catch(e){if(e.name!=='AbortError')toast('Sharing did not work. Use Download JPG.')}
}
const T=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n});
const crc=u=>{let c=~0;for(let i=0;i<u.length;i++)c=T[(c^u[i])&255]^c>>>8;return ~c>>>0};
async function zip(){
  const b=$('#zip'),L=all.filter(d=>picked.has(d.n)),W=$('#all4').checked?[0,1,2,3]:[who],P=[],D=[];let o=0,n=0;b.disabled=true;
  try{
    for(const d of L)for(const k of W){
      b.textContent=`Packing ${++n} of ${L.length*W.length}`;b.style.setProperty('--pr',n/(L.length*W.length));
      const u=new Uint8Array(await(await blob(d,k)).arrayBuffer()),nm=new TextEncoder().encode((W.length>1?C[k][0]+'/':'')+file(d,k)),h=new DataView(new ArrayBuffer(30)),e=new DataView(new ArrayBuffer(46)),c=crc(u);
      h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(12,33,true);h.setUint32(14,c,true);h.setUint32(18,u.length,true);h.setUint32(22,u.length,true);h.setUint16(26,nm.length,true);
      e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(14,33,true);e.setUint32(16,c,true);e.setUint32(20,u.length,true);e.setUint32(24,u.length,true);e.setUint16(28,nm.length,true);e.setUint32(42,o,true);
      P.push(h.buffer,nm,u);D.push(e.buffer,nm);o+=30+nm.length+u.length;
    }
    const cd=new Blob(D),f=new DataView(new ArrayBuffer(22));f.setUint32(0,0x06054b50,true);f.setUint16(8,n,true);f.setUint16(10,n,true);f.setUint32(12,cd.size,true);f.setUint32(16,o,true);
    give(new Blob([...P,cd,f.buffer],{type:'application/zip'}),`DVein_${W.length>1?'all':C[W[0]][0]}_${n}_posters.zip`);toast('ZIP downloaded');
  }catch{toast('A poster did not load, so no ZIP was made. Try again.')}
  b.disabled=false;b.textContent='Download ZIP';b.style.setProperty('--pr',0);
}

async function start(){
  names();
  $('#cats').append(...['All',...CAT].map((t,k)=>{const b=el('button');b.type='button';b.textContent=t;b.onclick=()=>{cat=k-1;apply(true)};return b}));
  $('#cols').append(...COL.map(([t,c],k)=>{const b=el('button','',`<i style="--c:${c}"></i>`);b.type='button';b.title=t;b.setAttribute('aria-label',t);b.onclick=()=>{col=col===k?-1:k;apply(true)};return b}));
  const sz=$('#size');sz.value=mem.get('size',230);const S=()=>$('#wall').style.setProperty('--s',sz.value+'px');S();sz.oninput=()=>{S();mem.set('size',+sz.value)};
  let r;try{r=await(await fetch('data.json')).json()}catch{$('#count').textContent='The poster list did not load. Reload the page.';return}
  r.p.forEach(p=>sheet[p[0]]=[p[1],p[2]]);
  all=r.d.map(a=>({n:a[0],c:a[1],k:a[2],h:a[3],b:a[5],y:a[6],bg:a[7],s:(a[0]-1)/10|0,f:(a[3]+' '+a[4]+' '+CAT[a[1]]+' '+COL[a[2]][0]).toLowerCase()})).sort((a,b)=>b.n-a.n);
  const best=all.filter(d=>d.n>4200),pool=shuffle(best.length>16?best:all).slice(0,16);
  $('#plane').append(...[0,1,2,3].map(l=>{const n=el('div','lane'),P=pool.slice(l*4,l*4+4);
    [...P,...P].forEach((d,k)=>{const f=face(d);f.firstChild.loading='eager';f.tabIndex=-1;if(k>3)f.setAttribute('aria-hidden','true');f.onclick=()=>open(d,f);n.append(f)});return n}));
  lit(true);hints();
  apply();$('#savedN').textContent=saved.size;
  new IntersectionObserver(e=>e[0].isIntersecting&&more(),{rootMargin:'1400px'}).observe($('#end'));
  let t;$('#q').oninput=e=>{clearTimeout(t);t=setTimeout(()=>{q=e.target.value.trim();apply(true)},140)};
  $('#mix').onclick=()=>{mixed=shuffle(all);apply(true)};
  $('#saved').onclick=()=>{onlySaved=!onlySaved;apply();if(onlySaved)$('#bar').scrollIntoView()};
  $('#reset').onclick=()=>{q=$('#q').value='';cat=col=-1;onlySaved=false;apply()};
  $('#clear').onclick=()=>{const L=all.filter(d=>picked.has(d.n));picked.clear();L.forEach(marks)};
  $('#zip').onclick=zip;
  const v=$('#view');$('#close').onclick=()=>v.close();$('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1);
  v.onclose=()=>{document.documentElement.style.overflow='';$('#tray').hidden=!picked.size;const c=$(`.wall .card[data-n="${list[at].n}"] .p`);if(c)c.focus({preventScroll:false})};
  v.onkeydown=e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)};
  let sx=0,sy=0;const st=$('.stage');st.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});st.addEventListener('touchend',e=>{const x=e.changedTouches[0].clientX-sx,y=e.changedTouches[0].clientY-sy;if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y)*1.5)go(x<0?1:-1)});
  $('#dl').onclick=e=>download(list[at],e.currentTarget);$('#share').onclick=()=>share(list[at]);$('#save').onclick=()=>toggleSave(list[at]);$('#pick').onclick=()=>togglePick(list[at]);
  onhashchange=()=>{const k=hash();if(k>=0&&k!==who)setWho(k)};
}
start();
