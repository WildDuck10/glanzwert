const $=id=>document.getElementById(id);
const paths={
 scan:'M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M2 12h20',
 cards:'M9 4h8a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM4 7.5v10A3.5 3.5 0 0 0 7.5 21H15',
 stack:'M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM8 3v18M11.5 7h5v7h-5z',
 home:'M4 11l8-7 8 7v9h-5v-6H9v6H4Z',
 moon:'M21 13A9 9 0 1 1 11 3a7.5 7.5 0 0 0 10 10Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 gear:'M4 7h9m5 0h2M4 17h2m5 0h9M18 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM11 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
 camera:'M3 7h3l2-3h8l2 3h3q1 0 1 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 1-2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 upload:'M4 16v3q0 2 2 2h12q2 0 2-2v-3M12 16V3m-5 5 5-5 5 5',
 save:'M4 16v3q0 2 2 2h12q2 0 2-2v-3M12 3v13m-5-5 5 5 5-5',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 close:'M6 6l12 12M6 18 18 6',refresh:'M20 6v5h-5m5 0a8 8 0 1 0-1.6 6',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',check:'M5 12.5l4.5 4.5L19 7.5'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('i[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));

/* ---------- Texte und Zahlen ---------- */
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const eur=n=>Number.isFinite(n)?n.toLocaleString('de-DE',{style:'currency',currency:'EUR'}):'–';
// Umgerechnete Werte sind nur ungefähr. Ab 100 € lassen wir die Cent weg.
const about=n=>Number.isFinite(n)?'≈ '+n.toLocaleString('de-DE',{style:'currency',currency:'EUR',maximumFractionDigits:n>=100?0:2,minimumFractionDigits:n>=100?0:2}):'–';
const pct=n=>n.toLocaleString('de-DE',{style:'percent',maximumFractionDigits:Math.abs(n)>=1?0:1,signDisplay:'exceptZero'}).replace('-','−');
const date=(d,o={day:'numeric',month:'numeric',year:'numeric'})=>new Date(d.length===10?d+'T12:00:00Z':d).toLocaleDateString('de-DE',o);
const shortDate=d=>date(d,{day:'numeric',month:'short'});
const num=c=>c.n+(c.total?'/'+c.total:'');
const langs={de:'Deutsch',en:'Englisch',ja:'Japanisch'};
const lang=()=>$('lang').value;
const plural=(n,one,many)=>n.toLocaleString('de-DE')+' '+(n===1?one:many);
function delta(n){
 if(n===null)return '';
 const flat=Math.abs(n)<.0005,up=n>0;
 return '<span class="delta '+(flat?'flat':up?'up':'down')+'">'+(flat?'':'<svg viewBox="0 0 10 8" aria-hidden="true"><path d="'+(up?'M5 0l5 8H0z':'M5 8 0 0h10z')+'"/></svg>')+(flat?'±0 %':pct(n))+'</span>';
}

/* ---------- Fenster und Meldungen ---------- */
const modal=$('modal'),box=$('body'),input=$('query');
let token=0,cleanup=()=>{},timer;
function pop(title,html,kind='sheet'){
 cleanup();cleanup=()=>{};token++;
 modal.className=kind;$('title').textContent=title;box.innerHTML=html;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;return token;
}
function close(){cleanup();cleanup=()=>{};token++;modal.close();box.innerHTML=''}
$('close').onclick=close;modal.oncancel=e=>{e.preventDefault();close()};
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}};
function toast(t){
 clearTimeout(timer);
 // Offene Dialoge liegen über der Seite, deshalb wandert die Meldung mit hinein.
 (modal.open?modal:document.body).appendChild($('toast'));
 $('toast').hidden=false;$('toast').textContent=t;timer=setTimeout(()=>$('toast').hidden=true,3600);
}
function theme(dark){document.documentElement.classList.toggle('dark',dark);document.querySelector('meta[name=theme-color]').content=dark?'#1B1240':'#A6EFEC';$('mode').innerHTML=icon(dark?'sun':'moon')}
theme(document.documentElement.classList.contains('dark'));
$('mode').onclick=()=>{const d=!document.documentElement.classList.contains('dark');theme(d);store.set('dark',d)};

/* ---------- Zustand ---------- */
const data={},byId={};
let binder=store.get('binder',[]),seen=store.get('seen',[]),feature={},filter='',limit=20,library=false,scanNote='',current=[],drawn=0,fills=[],pending;
if(!Array.isArray(binder))binder=[];
if(!Array.isArray(seen))seen=[];
const key=c=>c.lang+':'+c.id;
const HEROES=['sv03.5-205','sv03.5-199','swsh7-215','sv08-238','sv03.5-173'];
// Diese Bilder liegen neben dieser Datei.
const LOCAL=new Set(['30th-065','swsh12.5-160','sv03.5-173','sv03.5-199','sv03.5-205','swsh7-215','sv08-238']);
const featured=['sv03.5-198','sv03.5-200','base1-4','sv03.5-202','swsh12.5-160','sv03.5-183','30th-065','sv03.5-025'];
async function load(l){
 if(data[l])return;
 const json=f=>fetch(f).then(r=>{if(!r.ok)throw Error(f);return r.json()});
 const [raw,f,p]=await Promise.all([json(l+'.json'),Object.keys(feature).length?feature:json('featured.json'),Object.keys(psaSample).length?psaSample:json('psa.json').then(x=>x.karten).catch(()=>({}))]);
 feature=f;psaSample=p;data[l]=catalog(raw,l);
 byId[l]=new Map(data[l].map(c=>[c.id,c]));
}
const sample=c=>c.lang==='de'&&feature[c.id]?{...feature[c.id],lang:'de'}:null;

// Alles, was wir gerade über eine Karte wissen: heute, vor einem Monat, PSA 10.
function view(r){
 const c=r.c,known=sample(c),p=r.p||(known?optionsFor(known)[0]:null);
 const x=series(p?.h)||(r.p?null:series(historyCard(c.id,c.lang)))||(r.log?.length>1?logSeries(r.log):null);
 const newer=x&&(!p?.updated||endOf(x)>=p.updated.slice(0,10));
 const now=newer?lastOf(x):p?.trend??null,then=monthAgo(x,x?endOf(x):'');
 return {p,x,now,day:newer?endOf(x):p?.updated,then,move:then?change(now,then.price):null,psa:psaEur(p)};
}

/* ---------- Kartenbilder ---------- */
function art(c,shine=false){
 const local=c.lang==='de'&&LOCAL.has(c.id);
 const file=c.path||byId[c.lang]?.get(c.id)?.path;
 const path=local?c.n+'.webp':imageUrl(c,file);
 return '<div class="art'+(shine?' holo':'')+'"><span class="blank" aria-hidden="true"><b>'+esc(c.n)+'</b>'+esc(c.set)+'</span>'+(path?'<img data-more="'+esc(cardDexImage(c.id,c.lang))+'" '+(shine?'':'loading="lazy" ')+'src="'+esc(path)+'" alt="'+esc(c.name)+'">':'')+'</div>';
}
document.addEventListener('error',e=>{
 const img=e.target;if(img.tagName!=='IMG')return;
 if(img.src.includes('/low.webp'))img.src=img.src.replace('/low.webp','/high.webp');
 else if(img.dataset.more&&img.src!==img.dataset.more)img.src=img.dataset.more;
 else img.remove();
},true);
// Holo-Glanz: Die Karte kippt mit dem Finger oder der Maus.
const calm=matchMedia('(prefers-reduced-motion: reduce)');
document.addEventListener('pointermove',e=>{
 const el=e.target.closest?.('.holo');if(!el||calm.matches)return;
 const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 el.style.cssText='--ry:'+((x-.5)*22).toFixed(1)+'deg;--rx:'+((.5-y)*18).toFixed(1)+'deg;--px:'+(100-x*100).toFixed(0)+'%;--py:'+(y*100).toFixed(0)+'%;--on:1';
});
document.addEventListener('pointerout',e=>{const el=e.target.closest?.('.holo');if(el&&!el.contains(e.relatedTarget))el.style.cssText=''});

// Die Folie im Hintergrund schimmert beim Scrollen.
const foil=$('foil').firstElementChild;let moving=false;
addEventListener('scroll',()=>{
 if(moving||calm.matches)return;moving=true;
 requestAnimationFrame(()=>{foil.style.transform='translate3d('+(-(scrollY*.22)%80)+'px,0,0)';moving=false});
},{passive:true});

/* ---------- Diagramm ---------- */
const charts=new Set();
let resizing;
addEventListener('resize',()=>{clearTimeout(resizing);resizing=setTimeout(()=>charts.forEach(d=>d.host.isConnected?d():charts.delete(d)),120)});
function points(x,days){
 const end=endOf(x),out=[];
 for(let i=-days;i<=0;i++){const day=addDays(end,i),price=valueAt(x,day);if(price)out.push({day,price})}
 return out;
}
function chart(host,x,{days=30,height=150,label='Preis'}={}){
 const list=points(x,days);
 if(list.length<2){host.replaceChildren();return false}
 const money=n=>n.toLocaleString('de-DE',{style:'currency',currency:'EUR',maximumFractionDigits:step<1?2:0,minimumFractionDigits:step<1?2:0});
 let step=1;
 function draw(){
  const w=Math.max(host.clientWidth,240),h=height,values=list.map(p=>p.price);
  let min=Math.min(...values),max=Math.max(...values);
  if(max-min<max*.04){min-=max*.03;max+=max*.03}
  const raw=(max-min)/2.2,mag=10**Math.floor(Math.log10(raw));
  step=[1,2,2.5,5,10].map(m=>m*mag).find(s=>s>=raw);
  const lo=Math.max(0,Math.floor(min/step)*step),hi=Math.ceil(max/step)*step,ticks=[];
  for(let t=lo;t<=hi+step/1e3;t+=step)ticks.push(t);
  const left=Math.max(...ticks.map(t=>money(t).length))*6.6+10,right=8,top=10,bottom=24;
  const span=daysBetween(list[0].day,list[list.length-1].day);
  const X=p=>left+(w-left-right)*daysBetween(list[0].day,p.day)/span,Y=v=>top+(h-top-bottom)*(1-(v-lo)/(hi-lo));
  const line=list.map((p,i)=>(i?'L':'M')+X(p).toFixed(1)+' '+Y(p.price).toFixed(1)).join('');
  const first=list[0],last=list[list.length-1];
  host.innerHTML='<div class="plot"><svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img" tabindex="0"><defs><linearGradient id="'+host.id+'-g" gradientUnits="userSpaceOnUse" x1="'+left+'" x2="'+w+'" y1="0" y2="0"><stop offset="0" class="g1"/><stop offset=".38" class="g2"/><stop offset=".7" class="g3"/><stop offset="1" class="g4"/></linearGradient></defs><g class="grid">'+ticks.map(t=>'<path d="M'+left+' '+Y(t).toFixed(1)+'H'+(w-right)+'"/><text x="'+(left-8)+'" y="'+(Y(t)+4).toFixed(1)+'" text-anchor="end">'+money(t)+'</text>').join('')+'<text x="'+left+'" y="'+(h-5)+'">'+shortDate(first.day)+'</text><text x="'+(w-right)+'" y="'+(h-5)+'" text-anchor="end">'+shortDate(last.day)+'</text></g><path class="line" stroke="url(#'+host.id+'-g)" d="'+line+'"/><path class="cross" d="M0 '+top+'V'+(h-bottom)+'" hidden/><circle class="dot" r="7" cx="'+X(last).toFixed(1)+'" cy="'+Y(last.price).toFixed(1)+'"/></svg><div class="tip" hidden><strong></strong><span></span></div></div>';
  const svg=host.querySelector('svg'),tip=host.querySelector('.tip'),cross=svg.querySelector('.cross'),dot=svg.querySelector('.dot');
  svg.setAttribute('aria-label',label+' von '+eur(first.price)+' am '+date(first.day)+' bis '+eur(last.price)+' am '+date(last.day)+'. Mit den Pfeiltasten Tag für Tag ansehen.');
  let at=list.length-1;
  function mark(i){
   at=Math.max(0,Math.min(list.length-1,i));const p=list[at],px=X(p);
   cross.removeAttribute('hidden');cross.setAttribute('transform','translate('+px.toFixed(1)+' 0)');
   dot.setAttribute('cx',px);dot.setAttribute('cy',Y(p.price));
   tip.hidden=false;tip.children[0].textContent=eur(p.price);tip.children[1].textContent=date(p.day);
   tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,px-tip.offsetWidth/2))+'px';
  }
  function off(){cross.setAttribute('hidden','');tip.hidden=true;dot.setAttribute('cx',X(last));dot.setAttribute('cy',Y(last.price));at=list.length-1}
  const find=e=>{const px=e.clientX-svg.getBoundingClientRect().left;let best=0;list.forEach((p,i)=>{if(Math.abs(X(p)-px)<Math.abs(X(list[best])-px))best=i});mark(best)};
  svg.onpointerdown=svg.onpointermove=find;svg.onpointerleave=svg.onpointercancel=off;svg.onfocus=()=>{if(svg.matches(':focus-visible'))mark(at)};svg.onblur=off;
  svg.onkeydown=e=>{const go={ArrowLeft:-1,ArrowRight:1}[e.key];if(go){e.preventDefault();mark(at+go)}};
 }
 draw.host=host;charts.forEach(d=>d.host===host&&charts.delete(d));charts.add(draw);draw();
 return list;
}
const table=(list,head)=>'<details class="table"><summary>Als Tabelle</summary><div><table><thead><tr><th scope="col">Tag</th><th scope="col">'+head+'</th></tr></thead><tbody>'+[...list].reverse().map(p=>'<tr><td>'+date(p.day)+'</td><td>'+eur(p.price)+'</td></tr>').join('')+'</tbody></table></div></details>';

/* ---------- Startseite ---------- */
// Kartenfächer: Wischen oder Antippen holt eine andere Karte nach vorn, die vordere öffnet sich.
let heroAt=0,swiped=false;
function hero(){
 const el=$('show'),cards=HEROES.map(id=>byId.de?.get(id)).filter(Boolean),n=cards.length;
 if(!n)return;
 if(!el.children.length){
  el.innerHTML='<div class="fan">'+cards.map((c,i)=>'<button class="leaf" data-i="'+i+'">'+art(c,true)+'</button>').join('')+'</div><div class="plate glass" aria-live="polite"></div><div id="heroduo"></div>';
  el.querySelectorAll('.leaf').forEach(b=>b.onclick=()=>{if(swiped)return;const i=Number(b.dataset.i);if(i===heroAt)details(cards[i]);else{heroAt=i;hero()}});
  const fan=el.querySelector('.fan');let from=null;
  fan.onpointerdown=e=>{from=e.clientX;swiped=false};
  fan.onpointermove=e=>{if(from===null||Math.abs(e.clientX-from)<44)return;heroAt=(heroAt+(e.clientX<from?1:n-1))%n;from=null;swiped=true;hero()};
  fan.onpointerup=fan.onpointercancel=()=>{from=null;setTimeout(()=>swiped=false)};
 }
 el.querySelectorAll('.leaf').forEach((b,i)=>{
  const d=(i-heroAt+n+Math.floor(n/2))%n-Math.floor(n/2),near=Math.abs(d)<2;
  b.dataset.d=d;b.tabIndex=near?0:-1;b.setAttribute('aria-hidden',!near);b.setAttribute('aria-label',cards[i].name+(d?' nach vorn holen':' ansehen'));
 });
 const v=view({c:cards[heroAt]});
 el.querySelector('.plate').innerHTML='<span class="name">'+esc(cards[heroAt].name)+'</span><span><strong>'+(v.now?eur(v.now):'Kein Preis')+'</strong>'+delta(v.move)+'</span>';
 $('heroduo').innerHTML=duo(v);
 el.hidden=library||!!input.value.trim();
}
const duo=(v,wait)=>'<dl class="duo"><div class="glass"><dt>Vor 1 Monat</dt><dd>'+(v.then?eur(v.then.price):wait?'…':'–')+'</dd></div><div class="glass"><dt>PSA 10</dt><dd>'+(v.psa?about(v.psa):'–')+'</dd></div></dl>';
// Die drei wichtigsten Zahlen, überall in derselben Reihenfolge.
function figures(v){
 return '<span class="now"><strong>'+(v.now?eur(v.now):'Kein Preis')+'</strong>'+delta(v.move)+'</span>'
  +(v.then?'<span class="was"><span>Vor 1 Monat</span><b>'+eur(v.then.price)+'</b></span>':'')
  +(v.psa?'<span class="was"><span>PSA 10</span><b>'+about(v.psa)+'</b></span>':'');
}
function recent(){
 const on=!library&&!input.value.trim()&&!filter&&seen.length>0;
 $('recent').hidden=!on;if(!on)return;
 $('strip').replaceChildren(...seen.map(r=>{
  const b=document.createElement('button'),v=view(r);b.className='mini';
  b.innerHTML=art(r.c)+'<span class="name">'+esc(r.c.name)+'</span><strong>'+(v.now?eur(v.now):'Kein Preis')+'</strong>';
  b.onclick=()=>details(r.c,r.p);return b;
 }));
}
function remember(c,p){
 const slim=({c,p})=>({c,p,at:today()});
 seen=[slim({c,p}),...seen.filter(r=>key(r.c)!==key(c))].slice(0,24);
 if(!store.set('seen',seen)){store.drop('hist');store.set('seen',seen)}
}
$('forget').onclick=()=>{seen=[];store.drop('seen');recent()};

/* ---------- Sammlung: Zahlen und Verlauf ---------- */
function vault(){
 const n=binder.reduce((s,r)=>s+r.qty,0);
 $('count').hidden=!n;$('count').textContent=n;
 if(!library)return;
 const views=binder.map(r=>({r,v:view(r)})),priced=views.filter(x=>x.v.now);
 const missing=n-priced.reduce((s,x)=>s+x.r.qty,0),total=priced.reduce((s,x)=>s+x.v.now*x.r.qty,0);
 $('total').textContent=!n?eur(0):priced.length?eur(total):'–';
 $('stat').textContent=n?plural(n,'Karte','Karten')+(missing?', davon '+missing+' ohne Preis':''):'Noch keine Karte gespeichert';
 const x=portfolio(views.map(({r,v})=>({qty:r.qty,x:v.x})),30);
 const then=x?x.v[0]:null,move=x?change(x.v[x.v.length-1],then):null;
 $('moved').innerHTML=then?'Vor 1 Monat '+eur(then)+' '+delta(move):'';
 const graded=views.filter(q=>q.v.psa),ten=graded.reduce((s,q)=>s+q.v.psa*q.r.qty,0),tens=graded.reduce((s,q)=>s+q.r.qty,0);
 const notes=[];
 if(x)notes.push('Der Verlauf zeigt, was deine heutigen Karten an diesen Tagen wert waren'+(x.cards<n?' (für '+x.cards+' von '+n+' Karten verfügbar)':'')+'.');
 if(tens)notes.push('Als PSA 10 wären '+(tens<n?tens+' von '+n+' Karten':n===1?'die Karte':'alle Karten')+' zusammen etwa '+about(ten).slice(2)+' wert.');
 $('vaultnote').textContent=notes.join(' ');
 if(x)chart($('vaultchart'),x,{days:30,height:170,label:'Wert der Sammlung'});else $('vaultchart').replaceChildren();
}
function sorted(rows){
 const how=$('sort').value,v=new Map(rows.map(r=>[r,view(r)])),down=f=>(a,b)=>(f(v.get(b))??-1e9)-(f(v.get(a))??-1e9);
 const by={value:down(x=>x.now),up:down(x=>x.move),psa:down(x=>x.psa),down:(a,b)=>(v.get(a).move??1e9)-(v.get(b).move??1e9),name:(a,b)=>a.c.name.localeCompare(b.c.name,'de')}[how];
 return by?[...rows].sort(by):rows;
}
$('sort').value=store.get('sort','new');if(!$('sort').value)$('sort').value='new';
$('sort').onchange=()=>{store.set('sort',$('sort').value);render()};

/* ---------- Kartenraster ---------- */
function render(){
 vault();recent();hero();
 const q=input.value.trim(),pool=data[lang()];
 $('filters').hidden=library||!!q||lang()==='ja';
 $('sorting').hidden=!library||!binder.length;
 $('heading').textContent=library?'Meine Karten':q?'Suchergebnisse':'Karten entdecken';
 document.querySelectorAll('[data-set]').forEach(b=>b.classList.toggle('selected',filter===b.dataset.set));
 let note=scanNote,first=false;
 if(library)current=sorted(binder.filter(r=>!q||findCards([r.c],q).length));
 else if(!pool){current=[];note='Lade Kartendaten …'}
 else if(q||filter)current=findCards(pool,q,q?'':filter).map(c=>({c}));
 else current=(lang()==='ja'?pool.filter(c=>c.path).slice(-10):featured.map(id=>pool.find(c=>c.id===id)).filter(Boolean)).map(c=>({c}));
 if(!current.length&&!note){
  first=library&&!binder.length;
  note=first?'Scanne deine erste Karte. Tippe danach auf „Zur Sammlung“, dann bleibt sie hier gespeichert.':'Keine Karte gefunden. Prüfe die Sprache oder suche nur nach der Nummer.';
 }
 $('status').hidden=!note;$('status').textContent=note;
 if(first){const b=document.createElement('button');b.className='primary';b.innerHTML=icon('camera')+'Karte scannen';b.onclick=startScan;$('status').appendChild(b)}
 fills=[];
 $('grid').replaceChildren(...current.slice(0,limit).map(r=>{
  const c=r.c,b=document.createElement('button');b.className='tile';
  b.innerHTML=art(c)+'<span class="plate glass"><span class="name">'+esc(c.name)+(r.qty>1?' <em>'+r.qty+'×</em>':'')+'</span><span class="meta">'+esc(c.set)+' '+esc(num(c))+(r.qty?'<br>'+esc((c.lang==='de'?'':langs[c.lang]+', ')+r.p.label):'')+'</span><span class="slot"></span></span>';
  const fill=()=>{const v=view(r);b.querySelector('.slot').innerHTML=v.now||r.p?figures(v):'';if(v.day)b.title='Preisstand '+date(v.day)};
  fill();fills.push(fill);b.onclick=()=>details(c,r.p);return b;
 }));
 $('more').hidden=current.length<=limit;
 $('lang').closest('.language').hidden=library;
 const id=++drawn;clearTimeout(pending);
 pending=setTimeout(()=>fetchVisible(id),q?450:0);
}
// Holt die Preise der sichtbaren Karten in einer einzigen Abfrage.
async function fetchVisible(id){
 if(!data[lang()]&&!library)return;
 const ids=current.slice(0,limit).map(r=>r.p?r.p.h:historyCard(r.c.id,r.c.lang));
 if(!library)ids.push(...HEROES.map(id=>historyCard(id,'de')),...seen.map(r=>r.p?.h));
 try{await Promise.all([loadSeries(ids.filter(Boolean)),loadRate()])}catch{}
 if(id!==drawn)return;
 fills.forEach(f=>f());if(!library){hero();recent()}
}
function reset(){scanNote='';limit=20;filter='';input.value=''}
function setView(lib){
 library=lib;
 document.body.classList.toggle('lib',library);
 $('scanner').hidden=library;$('library').hidden=!library;
 $('home').classList.toggle('active',!library);$('binder').classList.toggle('active',library);
 for(const [b,on] of [['home',!library],['binder',library]])on?$(b).setAttribute('aria-current','page'):$(b).removeAttribute('aria-current');
}
async function show(){
 setView(location.hash==='#sammlung');reset();render();
 try{await load(lang());render()}catch{$('status').hidden=false;$('status').textContent='Die Kartenliste konnte nicht geladen werden. Lade die Seite neu.'}
 if(library)updateBinder();
}
window.onhashchange=show;
function toStart(){if(library){history.replaceState(null,'','#scanner');setView(false)}}
$('home').onclick=()=>{if(!library)show();else location.hash='scanner';window.scrollTo(0,0)};
$('binder').onclick=()=>{if(!library)location.hash='sammlung';window.scrollTo(0,0)};
$('more').onclick=()=>{limit+=20;render()};
$('filters').onclick=e=>{if(e.target.dataset.set!==undefined){reset();filter=e.target.dataset.set;render()}};
$('lang').onchange=show;
input.oninput=()=>{limit=20;filter='';scanNote='';render()};
$('searchbar').onsubmit=e=>{e.preventDefault();input.blur();render()};

/* ---------- Speichern ---------- */
function save(rows){
 // Zwischengespeicherte Preise dürfen der Sammlung nie den Platz wegnehmen.
 if(!store.set('binder',rows)){store.drop('hist');if(!store.set('binder',rows))return false}
 binder=rows;return true;
}
const keepSafe=()=>{try{navigator.storage?.persist?.()}catch{}};
// Übernimmt den neuesten Tagespreis in die gespeicherten Karten.
function syncRows(){
 let dirty=false;
 const rows=binder.map(r=>{
  const x=series(r.p.h);if(!x)return r;
  const day=endOf(x);if(day<(r.p.updated||'').slice(0,10)||(r.p.trend===lastOf(x)&&(r.p.updated||'').slice(0,10)===day))return r;
  dirty=true;return {...r,p:{...r.p,trend:lastOf(x),week:x.w,month:x.m,updated:day+'T07:00:00Z'}};
 });
 return !dirty||save(rows);
}
let updating=false;
async function updateBinder(force=false,tell=()=>{}){
 if(updating||!binder.length)return 0;
 updating=true;let failed=0;
 try{
  await loadRate();
  // 1. Karten aus einer älteren Version bekommen ihre fehlenden Verknüpfungen, Karten ohne Verlauf einen neuen Preis.
  try{await loadSeries(binder.map(r=>r.p.h).filter(Boolean),35,force)}catch{failed++}
  const old=binder.filter(r=>!r.p.cm||(!series(r.p.h)&&(force||(r.p.updated||'').slice(0,10)<priceDay())));
  const cards=[...new Map(old.map(r=>[key(r.c),r.c])).values()].slice(0,force?500:40);
  let i=0;
  for(const c of cards){
   tell(++i,cards.length);
   try{
    const opts=optionsFor(await loadCard(c,force)),rows=[];
    for(const r of binder){
     const p=key(r.c)===key(c)?opts.find(o=>o.id===r.p.id):null;
     if(!p){rows.push(r);continue}
     await findHistory(c,p);
     if(p.h){await loadSeries([p.h]).catch(()=>{});if(hist[p.h]?.v.length&&!fits(hist[p.h],p.trend))delete p.h}
     rows.push({...r,p,log:addLog(r.log,(p.updated||'').slice(0,10),p.trend)});
    }
    if(!save(rows))throw Error('Speicher voll');
   }catch{failed++}
  }
  if(!syncRows())failed++;
  // 2. PSA-10-Werte sparsam nachladen.
  if(apiKey()){
   const list=binder.map(r=>r.p).filter(p=>p.tp&&(force?psaOld(p):!psaSaved[psaId(p)])).slice(0,force?25:10);
   for(const p of list)try{await loadPsa(p)}catch(e){if(e.status!==404){failed++;break}}
  }
 }finally{updating=false}
 if(library)render();
 return failed;
}
$('refresh').onclick=async()=>{
 const btn=$('refresh'),html=btn.innerHTML;btn.disabled=true;btn.textContent='Aktualisiere …';
 const failed=await updateBinder(true,(i,n)=>btn.textContent='Aktualisiere '+i+' von '+n);
 btn.innerHTML=html;btn.disabled=false;
 toast(failed?'Einige Preise konnten nicht aktualisiert werden. Versuche es später noch einmal.':'Preise aktualisiert');
};

/* ---------- Eine Karte im Detail ---------- */
const ebay=c=>'https://www.ebay.de/sch/i.html?_nkw='+encodeURIComponent(c.name+' '+num(c)+' PSA 10')+'&LH_Sold=1&LH_Complete=1';
async function details(c,saved){
 const place=esc(c.set)+' '+esc(num(c))+(c.lang==='de'?'':', '+langs[c.lang])+(c.lang==='de'&&(c.path==='+'||c.path?.startsWith('en/'))?'<br>Bild der englischen Ausgabe':'');
 const shell=inner=>'<div class="float">'+art(c,true)+'</div><div class="panel glass">'+inner+'</div>',name='<h3 class="cardname">'+esc(c.name)+'</h3><p>'+place+'</p>';
 const t=pop(c.name,shell('<div>'+name+'</div><p>Preise werden geladen …</p>'),'card');
 let card,stale=false;
 try{card=await loadCard(c)}catch{stale=true;card=sample(c)}
 if(t!==token)return;
 const items=card?optionsFor(card):[];
 if(saved&&!items.some(p=>p.id===saved.id))items.unshift(saved);
 if(!items.length){
  box.querySelector('.panel').innerHTML='<div>'+name+'</div><p>Die Preise sind gerade nicht erreichbar.</p><button class="primary" id="retry">Noch einmal versuchen</button>';
  $('retry').onclick=()=>details(c,saved);return;
 }
 box.querySelector('.panel').innerHTML='<div class="namerow"><div>'+name+(items.length>1?'':'<p>'+esc(items[0].label)+'</p>')+'</div><div id="shift"></div></div>'+(items.length>1?'<select id="variant" aria-label="Variante">'+items.map((p,i)=>'<option value="'+i+'">'+esc(p.label)+'</option>').join('')+'</select>':'')+'<strong id="price"></strong><div id="course"></div><div id="duo"></div><div class="dock" id="modify"></div><p id="error" role="alert"></p><div id="psa"></div><div id="rows"></div><p class="note" id="desc"></p>';
 let at=Math.max(0,items.findIndex(p=>p.id===saved?.id)),days=30,run=0;
 if($('variant')){$('variant').selectedIndex=at;$('variant').onchange=()=>{at=$('variant').selectedIndex;choose()}}
 const rowOf=p=>binder.find(r=>key(c)===key(r.c)&&r.p.id===p.id);

 async function choose(){
  const p=items[at],id=++run,live=()=>t===token&&id===run;
  remember(c,p);let wait=true,psaState='';
  const draw=()=>{if(!live())return;quote(p,wait);course(p,wait);graded(p,psaState);dock(p)};
  draw();
  const price=(async()=>{
   await findHistory(c,p);
   if(p.h)await loadSeries([p.h],95);
   if(p.h&&series(p.h)&&!stale&&!fits(hist[p.h],p.trend))delete p.h;
  })().catch(()=>{});
  const ten=(async()=>{
   if(!apiKey()||!p.tp||!psaOld(p))return;
   psaState='load';draw();
   try{await loadPsa(p);psaState=''}
   catch(e){psaState=e.status===401?'key':e.status===429?'limit':e.status===404?'none':'fail'}
  })();
  await Promise.all([price.then(()=>{wait=false;if(live()&&days===30){quote(p,false);course(p,false)}}),ten,loadRate()]);
  if(!live())return;
  const row=rowOf(p);
  if(row&&!stale)save(binder.map(r=>r===row?{...r,p,log:p.h?r.log:addLog(r.log,(p.updated||'').slice(0,10),p.trend)}:r));
  remember(c,p);draw();
 }
 function quote(p,wait){
  const v=view({c,p,log:rowOf(p)?.log}),now=p.trend||v.now;
  $('price').textContent=now?eur(now):'Kein Preis';$('shift').innerHTML=delta(v.move);$('duo').innerHTML=duo(v,wait);
 }
 function course(p,wait){
  const x=view({c,p,log:rowOf(p)?.log}).x,el=$('course');
  if(!x||points(x,days).length<2){
   $('rows').innerHTML='';
   el.innerHTML=wait?'':'<p>'+(p.month?'Für diese Variante gibt es keinen Tagesverlauf. Im Schnitt der letzten 30 Tage kostete sie '+eur(p.month)+'.':'Für diese Variante gibt es noch keine älteren Preise.')+(rowOf(p)?' Glanzwert merkt sich ab jetzt den Preis, sobald du die Sammlung öffnest.':'')+'</p>';
   return;
  }
  el.innerHTML='<div id="plot"></div>'+(x.v.length>40?'<div class="switch" role="group" aria-label="Zeitraum"><button data-d="30">30 Tage</button><button data-d="90">90 Tage</button></div>':'');
  el.querySelectorAll('[data-d]').forEach(b=>{b.setAttribute('aria-pressed',Number(b.dataset.d)===days);b.onclick=()=>{days=Number(b.dataset.d);course(p,false)}});
  const list=chart($('plot'),x,{days});
  $('rows').innerHTML='<h3>Mehr Zahlen</h3><dl class="avg"><div><dt>Ø 7 Tage</dt><dd>'+eur(p.week)+'</dd></div><div><dt>Ø 30 Tage</dt><dd>'+eur(p.month)+'</dd></div><div><dt>Höchster</dt><dd>'+eur(Math.max(...list.map(q=>q.price)))+'</dd></div><div><dt>Niedrigster</dt><dd>'+eur(Math.min(...list.map(q=>q.price)))+'</dd></div></dl>'+table(list,'Cardmarket-Trend');
 }
 function graded(p,state){
  const x=psaOf(p),el=$('psa'),sold='<a href="'+esc(ebay(c))+'" target="_blank" rel="noopener">Verkaufte PSA-10-Karten auf eBay ansehen</a>';
  let html='';
  if(x?.usd){
   const e=x.usd*fx.rate,facts=[];
   facts.push(x.single?'Letzter Verkauf'+(x.last?' am '+date(x.last):''):'Mittlerer Preis aus '+plural(x.sales,'Verkauf','Verkäufen')+(x.last?', zuletzt am '+date(x.last):''));
   if(p.trend&&e/p.trend>=1.1)facts.push('Das '+(e/p.trend).toLocaleString('de-DE',{maximumFractionDigits:1})+'-Fache des Preises ohne Bewertung');
   if(x.low&&x.high&&x.high>x.low)facts.push('Verkauft zwischen '+about(x.low*fx.rate).slice(2)+' und '+about(x.high*fx.rate).slice(2));
   if(x.nine)facts.push('PSA 9 kostet etwa '+about(x.nine*fx.rate).slice(2));
   if(x.pop&&x.of)facts.push(x.pop.toLocaleString('de-DE')+' von '+x.of.toLocaleString('de-DE')+' geprüften Karten haben eine 10');
   else if(x.pop)facts.push(x.pop.toLocaleString('de-DE')+' Karten haben eine 10');
   html='<div class="big"><strong>'+about(e)+'</strong></div><ul>'+facts.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul><p class="note">'+x.usd.toLocaleString('de-DE',{style:'currency',currency:'USD'})+' zum Kurs vom '+date(fx.date)+'. Gilt für die '+(c.lang==='ja'?'japanische':'englische')+' Ausgabe'+(x.name?' ('+esc(x.name)+')':'')+', andere Sprachen können abweichen. Stand '+date(x.at)+'. <a href="'+esc(x.url||'https://www.pokeinvest.io')+'" target="_blank" rel="noopener">Prices by PokeInvest</a></p>';
  }else if(state==='load')html='<p>PSA-10-Preis wird geladen …</p>';
  else if(!p.tp)html='<p>'+(c.lang==='ja'?'Für japanische Karten gibt es noch keinen automatischen PSA-10-Preis.':'Für diese Variante gibt es keinen eigenen PSA-10-Preis.')+'</p>';
  else if(!apiKey())html='<p>Für diese Karte fehlt der PSA-10-Preis noch. Mit einem kostenlosen Schlüssel lädt Glanzwert ihn für fast jede Karte.</p><button class="secondary" id="unlock">PSA-10-Preise freischalten</button>';
  else html='<p>'+({key:'Dein PSA-Schlüssel wurde nicht erkannt. Trage ihn in den Einstellungen neu ein.',limit:'Dein Monatslimit für PSA-Preise ist erreicht. Am Ersten des nächsten Monats geht es weiter.',fail:'Der PSA-10-Preis ist gerade nicht erreichbar. Öffne die Karte später noch einmal.'}[state]||'Für diese Karte sind keine PSA-10-Verkäufe bekannt.')+'</p>';
  el.innerHTML='<h3>PSA 10</h3>'+html+'<p>'+sold+'</p>';
  if($('unlock'))$('unlock').onclick=()=>settings('psa',()=>details(c,items[at]));
  $('desc').textContent=(stale?'Keine Verbindung, das sind gespeicherte Preise. ':'')+'Cardmarket-Trend'+(p.updated?' vom '+date(p.updated):'')+' für Karten ohne Bewertung. Zustand und Sprache können den Preis verändern.';
 }
 function dock(p){
  const row=rowOf(p),el=$('modify');
  const html=row?'<span class="have">'+icon('check')+'In deiner Sammlung</span><div class="qty"><button id="less" aria-label="Ein Exemplar entfernen">'+icon('minus')+'</button><output>'+row.qty+'</output><button id="plus" aria-label="Ein Exemplar hinzufügen">'+icon('plus')+'</button></div>':'<button id="plus" class="primary">'+icon('plus')+'Zur Sammlung</button>';
  // Nur bei Änderungen neu zeichnen, sonst geht ein Tippen während des Ladens verloren.
  if(el.dataset.now!==html){el.innerHTML=html;el.dataset.now=html}
  function mutate(n){
   const rows=row?binder.map(r=>r===row?{...r,p,qty:r.qty+n}:r).filter(r=>r.qty>0):[{c,p,qty:1,added:today(),log:addLog([],(p.updated||'').slice(0,10),p.trend)},...binder];
   if(!save(rows)){$('error').textContent='Speichern nicht möglich. Der Speicher deines Browsers ist voll.';return}
   if(!row){keepSafe();toast('In deiner Sammlung gespeichert')}
   else if(row.qty+n<1)toast('Aus deiner Sammlung entfernt');
   render();dock(p);
  }
  $('plus').onclick=()=>mutate(1);if(row)$('less').onclick=()=>mutate(-1);
 }
 cleanup=()=>recent();
 choose();
}

/* ---------- Einstellungen: PSA-Schlüssel und Backup ---------- */
const mask=k=>k.length>8?k.slice(0,4)+' … '+k.slice(-4):'gespeichert';
function settings(focus,back){
 const k=apiKey(),n=binder.reduce((s,r)=>s+r.qty,0);
 pop('Einstellungen','<section><h3>PSA-10-Preise</h3>'
  +(k?'<p>Freigeschaltet mit dem Schlüssel '+esc(mask(k))+'.'+(psaUse?' '+psaUse.used+' von '+psaUse.limit+' Abfragen in diesem Monat genutzt.':'')+'</p><button class="secondary" id="nokey">Schlüssel entfernen</button>'
  :'<p>Die Verkaufspreise kommen von PokeInvest. Dafür brauchst du einmalig einen kostenlosen Schlüssel. Er reicht für 500 Abfragen im Monat.</p><ol><li><a href="https://www.pokeinvest.io/data-api/free" target="_blank" rel="noopener">Schlüssel bei PokeInvest holen</a>. Dort gibst du nur eine E-Mail-Adresse ein.</li><li>Schlüssel kopieren und hier einfügen.</li></ol><form id="keyform"><input id="newkey" aria-label="PokeInvest-Schlüssel" placeholder="Schlüssel einfügen" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="primary">Speichern</button></form><p id="keyerror" role="alert"></p><p class="note">Der Schlüssel bleibt auf diesem Gerät und steht nicht im Backup.</p>')
  +'</section><section><h3>Sammlung sichern</h3><p>'+(n?plural(n,'Karte ist','Karten sind')+' auf diesem Gerät gespeichert.':'Neue Karten werden automatisch auf diesem Gerät gespeichert.')+' Mit einem Backup gehen sie auch beim Handywechsel nicht verloren.</p><div class="pair"><button class="secondary" id="export"'+(n?'':' disabled')+'>'+icon('save')+'Backup speichern</button><button class="secondary" id="import">'+icon('upload')+'Backup laden</button></div><p class="note">Browser können Daten von Seiten löschen, die du lange nicht öffnest. Sicherer ist Glanzwert als App: In Safari auf „Teilen“ und „Zum Home-Bildschirm“ tippen. Die App hat einen eigenen Speicher, nimm deine Karten deshalb mit einem Backup mit.</p></section><section><h3>Hilfe</h3><button class="secondary" id="how">So funktioniert Glanzwert</button></section>');
 $('how').onclick=help;
 $('import').onclick=()=>pick('restore');
 $('export').onclick=exportBackup;
 if(k)$('nokey').onclick=()=>{store.drop('key');store.drop('psause');psaUse=null;settings();toast('Schlüssel entfernt')};
 else{
  if(focus)$('newkey').focus({preventScroll:true});
  $('keyform').onsubmit=async e=>{
   e.preventDefault();
   const value=$('newkey').value.trim(),btn=$('keyform').querySelector('button'),t=token;
   if(!value){$('keyerror').textContent='Füge zuerst deinen Schlüssel ein.';return}
   btn.disabled=true;btn.textContent='Prüfe …';$('keyerror').textContent='';
   try{
    await loadPsa({tp:246723,label:'Holo'},value,true);
    store.set('key',value);if(t!==token)return;
    toast('PSA-10-Preise freigeschaltet');back?back():settings();render();
   }catch(e){
    if(t!==token)return;
    btn.disabled=false;btn.textContent='Speichern';
    $('keyerror').textContent=e.status===401?'Dieser Schlüssel wurde nicht erkannt. Kopiere ihn noch einmal vollständig.':e.status===429?'Das Limit dieses Schlüssels ist für diesen Monat erreicht.':'PokeInvest ist gerade nicht erreichbar. Versuche es später noch einmal.';
   }
  };
 }
}
$('settings').onclick=()=>settings();
async function exportBackup(){
 const name='glanzwert-backup-'+today()+'.json';
 const file=new File([JSON.stringify({app:'glanzwert',version:1,created:new Date().toISOString(),binder},null,1)],name,{type:'application/json'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){
  try{await navigator.share({files:[file]});toast('Backup gespeichert');return}catch(e){if(e.name==='AbortError')return}
 }
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),6e4);toast('Backup gespeichert');
}
$('restore').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 const got=file.size<2e7?readBackup(await file.text()):null;
 if(!got||!got.rows.length){pop('Backup nicht lesbar','<p>In dieser Datei stecken keine Glanzwert-Karten. Wähle eine Datei, die mit „glanzwert-backup“ beginnt.</p><button class="primary" id="again">Andere Datei wählen</button>');$('again').onclick=()=>pick('restore');return}
 const m=mergeRows(binder,got.rows),same=got.rows.length-m.added-m.raised;
 pop('Backup laden','<p>Das Backup enthält '+plural(got.rows.reduce((s,r)=>s+r.qty,0),'Karte','Karten')+'.</p><ul><li>'+plural(m.added,'neuer Eintrag kommt','neue Einträge kommen')+' dazu</li>'+(m.raised?'<li>Bei '+m.raised+' steigt die Stückzahl</li>':'')+(same?'<li>'+plural(same,'Eintrag hast','Einträge hast')+' du schon</li>':'')+(got.bad?'<li>'+plural(got.bad,'Eintrag ist','Einträge sind')+' beschädigt und wird ausgelassen</li>':'')+'</ul><p>Deine jetzigen Karten bleiben erhalten.</p><button class="primary" id="merge">Karten übernehmen</button>');
 $('merge').onclick=()=>{
  if(!save(m.rows))return toast('Speichern nicht möglich. Der Speicher ist voll.');
  keepSafe();close();if(library){render();updateBinder()}else location.hash='sammlung';toast('Backup geladen');
 };
};

/* ---------- Hilfe ---------- */
function help(){
 pop('So funktioniert’s','<section><h3>Scannen</h3><p>Stelle neben der Suche die Sprache der Karte ein. Halte die Karte gerade, fülle den Rahmen aus und vermeide Spiegelungen. Vergleiche danach Bild, Set und Nummer. Du kannst auch direkt „Mew 065/128“ suchen.</p><button class="secondary" id="demo">'+icon('scan')+'Mit Beispielkarte testen</button></section><section><h3>Preise</h3><p>Der große Preis ist der heutige Cardmarket-Trend für Karten ohne Bewertung. „Vor 1 Monat“ ist derselbe Trend vor 30 Tagen. PSA 10 ist der mittlere Preis echter Verkäufe der englischen Ausgabe, umgerechnet in Euro. Glanzwert schätzt keine Preise: Fehlt ein Wert, gibt es dafür keine Daten.</p></section><section><h3>Speichern</h3><p>Sammlung, zuletzt angesehene Karten und Preise bleiben auf diesem Gerät. Fotos werden nur auf dem Gerät gelesen und nicht hochgeladen. Für Bilder und Preise fragt der Browser TCGdex, CardDex, PokeInvest und Frankfurter ab.</p></section><p class="note">Pokémon ist eine Marke der jeweiligen Rechteinhaber. Kartenillustrationen © Pokémon / Nintendo / Creatures / GAME FREAK. PSA ist eine Marke von Collectors Universe. Glanzwert gehört zu keinem dieser Unternehmen. Lizenzen: <a href="TCGlicense.txt">TCGdex</a>, <a href="NOTICE.txt">Tesseract.js</a>, <a href="OFL.txt">Schriften Unbounded und Outfit</a></p>');
 $('demo').onclick=async()=>{const t=token,img=new Image();img.src='065.webp';await img.decode();if(t!==token)return;toStart();$('lang').value='de';align(img)};
}
$('help').onclick=help;
/* ---------- Scanner ---------- */
const pick=id=>{$(id).value='';$(id).click()};
$('upload').onclick=()=>pick('file');
for(const id of ['file','take'])$(id).onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 const t=pop('Foto öffnen','<p>Foto wird geladen …</p>');
 const img=new Image(),url=URL.createObjectURL(file);
 try{img.src=url;await img.decode();if(token===t)align(img)}catch{if(token===t)pop('Foto nicht lesbar','<p>Bitte wähle ein JPEG-, PNG- oder WebP-Bild.</p>')}finally{URL.revokeObjectURL(url)}
};
function choosePhoto(){
 pop('Karte scannen','<p>Halte die Karte gerade und vermeide Spiegelungen. Name und Nummer müssen gut lesbar sein.</p><button id="native" class="primary">'+icon('camera')+'Foto aufnehmen</button><button id="alt" class="secondary">'+icon('upload')+'Foto auswählen</button>');
 $('native').onclick=()=>pick('take');$('alt').onclick=()=>pick('file');
}
async function startScan(){
 if(!navigator.mediaDevices?.getUserMedia)return choosePhoto();
 const t=pop('Karte scannen','<p>Halte die Karte gerade und fülle den Rahmen aus.</p><div class="capture"><video playsinline muted autoplay></video></div><button id="snap" disabled class="primary">'+icon('camera')+'Aufnehmen</button><button id="alt" class="secondary">Foto auswählen</button>');
 $('alt').onclick=()=>pick('file');
 const video=box.querySelector('video');let stream;
 const stop=()=>stream?.getTracks().forEach(x=>x.stop());
 cleanup=stop;
 try{
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1440}},audio:false});
  if(t!==token){stop();return}
  video.srcObject=stream;await video.play();if(t!==token)return;
  $('snap').disabled=false;
  $('snap').onclick=()=>{const frame=canvas(video.videoWidth,video.videoHeight);frame.getContext('2d').drawImage(video,0,0);align(frame)};
 }catch{if(token!==t)return;pop('Kamera nicht verfügbar','<p>Erlaube den Kamerazugriff oder nutze die Kamera deines Geräts über die Fotoauswahl.</p><button id="native" class="primary">Foto aufnehmen</button><button id="alt" class="secondary">Foto auswählen</button>');$('native').onclick=()=>pick('take');$('alt').onclick=()=>pick('file')}
}
$('camera').onclick=$('tabscan').onclick=startScan;
function canvas(w,h){const el=document.createElement('canvas');el.width=w;el.height=h;return el}
function align(img){
 pop('Karte ausrichten','<p>Ziehe das Foto so, dass die Karte den Rahmen füllt. Name und Nummer müssen sichtbar sein.</p><div class="capture"></div><label class="range">Zoom<input id="zoom" type="range" min="0.5" max="4" step="0.01" value="1"></label><button class="primary" id="read">'+icon('scan')+'Karte erkennen</button>');
 const frame=canvas(1200,1650),ctx=frame.getContext('2d'),zoom=$('zoom');
 box.querySelector('.capture').appendChild(frame);
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
 let x=0,y=0,drag=null;
 function paint(){
  const s=Math.max(1200/w,1650/h)*Number(zoom.value);
  ctx.fillStyle='white';ctx.fillRect(0,0,1200,1650);
  ctx.drawImage(img,600+x-w*s/2,825+y-h*s/2,w*s,h*s);
 }
 zoom.oninput=paint;
 frame.onpointerdown=e=>{drag=[e.clientX,e.clientY,x,y];frame.setPointerCapture(e.pointerId)};
 frame.onpointermove=e=>{if(!drag)return;const s=1200/frame.clientWidth;x=drag[2]+s*(e.clientX-drag[0]);y=drag[3]+s*(e.clientY-drag[1]);paint()};
 frame.onpointerup=frame.onpointercancel=()=>drag=null;
 paint();$('read').onclick=()=>recognize(frame);
}
function crop(frame,y,h,contrast=false){
 const part=canvas(1200,h),ctx=part.getContext('2d');
 ctx.drawImage(frame,0,y,1200,h,0,0,1200,h);
 if(contrast){
  const px=ctx.getImageData(0,0,1200,h),d=px.data;
  for(let i=0;i<d.length;i+=4){const gray=.3*d[i]+.59*d[i+1]+.11*d[i+2];d[i]=d[i+1]=d[i+2]=(gray-128)*2.1+128}
  ctx.putImageData(px,0,0);
 }
 return part;
}
async function recognize(frame){
 const l=lang(),t=pop('Karte erkennen','<p id="phase">Texterkennung wird gestartet …</p><progress></progress><p class="note">Das Foto bleibt auf deinem Gerät.</p>');
 let worker,timeout;
 const shutdown=()=>{clearTimeout(timeout);worker?.terminate();worker=null};
 cleanup=shutdown;
 const fail=msg=>{
  if(token!==t)return;
  pop('Kein sicherer Treffer','<p>'+msg+'</p><button id="again" class="secondary">Erneut ausrichten</button><button class="primary" id="manual">Manuell suchen</button>');
  $('again').onclick=()=>align(frame);$('manual').onclick=()=>{close();toStart();reset();render();input.focus()};
 };
 timeout=setTimeout(()=>fail('Die Texterkennung dauert zu lange. Bitte versuche es noch einmal.'),45000);
 try{
  await load(l);if(t!==token)return;
  const root=new URL('./',location.href).href;
  worker=await Tesseract.createWorker(({de:'deu',en:'eng',ja:'jpn'})[l],1,{workerPath:root+'worker.min.js',corePath:root,langPath:root.slice(0,-1),workerBlobURL:false,errorHandler:()=>fail('Die Texterkennung konnte nicht geladen werden.')});
  if(t!==token){shutdown();return}
  $('phase').textContent='Name wird gelesen …';
  await worker.setParameters({tessedit_pageseg_mode:'11'});
  const read=async(y,h,boost)=>(await worker.recognize(crop(frame,y,h,boost))).data.text;
  let top=await read(0,280,true);if(token!==t)return;
  $('phase').textContent='Kartennummer wird geprüft …';
  let bottom=await read(1410,240,true);if(token!==t)return;
  let result=suggestion(data[l],top,bottom);
  if(!result.includes('/')){
   await worker.setParameters({tessedit_pageseg_mode:'6'});
   bottom+=' '+await read(1450,200,false);if(token!==t)return;
   if(!result)top+=' '+await read(0,210,false);
   result=suggestion(data[l],top,bottom);
  }
  if(token!==t)return;
  if(!result)return fail('Name und Nummer waren nicht eindeutig. Richte die Karte gerade aus und vermeide Spiegelungen.');
  close();toStart();reset();input.value=result;scanNote='Vorschlag vom Scan. Vergleiche Bild, Set und Nummer, bevor du speicherst.';render();
  $('searchbar').scrollIntoView({block:'start'});
 }catch{fail('Die Erkennung ist fehlgeschlagen. Prüfe deine Verbindung oder suche die Karte per Name und Nummer.')}
}
window.addEventListener('pagehide',()=>{if(modal.open)close()});
show();
