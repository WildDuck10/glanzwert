const tidy=s=>String(s??'').toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]/gu,'');
const trimNum=n=>tidy(n).replace(/^0+(?=\d)/,'');
function catalog([sets,rows],lang){
 return rows.flatMap(([id,n,name,path])=>{
  const sid=id.slice(0,-n.length-1);
  if(/^(?:[AB]\d[a-z]?|P-[AB])$/.test(sid)||path.includes('/tcgp/'))return [];
  const [set,total]=sets[sid]||[sid,0];
  return [{id,n,name,path,lang,sid,set,total,number:trimNum(n),key:tidy(name),terms:tidy(name+' '+set+' '+sid)}];
 });
}
function findCards(list,q,filter=''){
 const query=q.toLowerCase().trim().replace(/#/g,'');
 const num=query.match(/(?:^|\s)([a-z]{0,4}\d{1,4})(?:\s*\/\s*([a-z]{0,4}\d{1,4}))?(?=\s|$)/i);
 const n=num?trimNum(num[1]):'', total=num?.[2]?trimNum(num[2]):'';
 const terms=query.replace(num?.[0]||'',' ').split(/\s+/).map(tidy).filter(Boolean);
 const name=terms.join('');
 const score=c=>(c.key===name?8:c.key.startsWith(name)?5:0)+(c.path?1:0)+(c.sid==='30th'?2:0);
 return list.filter(c=>(!filter||filter===c.sid)&&(!n||c.number===n)&&(!total||trimNum(c.total)===total)&&terms.every(t=>c.terms.includes(t))).sort((a,b)=>score(b)-score(a)||a.n.localeCompare(b.n,'de',{numeric:true}));
}
function suggestion(list,top,bottom){
 const line=tidy(top);
 const match=bottom.toUpperCase().replace(/O/g,'0').replace(/[IL|]/g,'1').match(/(\d{1,4})\s*[/／]\s*(\d{1,4})/);
 const n=match?trimNum(match[1]):'',den=match?trimNum(match[2]):'';
 const numbered=n?list.filter(c=>c.number===n&&trimNum(c.total)===den):[];
 const named=pool=>pool.filter(c=>c.key.length>=2&&line.includes(c.key)).sort((a,b)=>b.key.length-a.key.length)[0];
 const best=named(numbered)||named(list);
 if(numbered.length&&(!best||numbered.some(c=>c.key.startsWith(best.key))))return [best?.name,match[1]+'/'+match[2]].filter(Boolean).join(' ');
 if(best)return best.name;
 return '';
}
function optionsFor(c){
 const lang=c.lang||'de',main=c.pricing?.cardmarket?.idProduct;
 const v=c.variants_detailed;
 if(v?.length)return v.map((d,i)=>{
  const kind=x=>String(x.type||'').toLowerCase(),reverse=kind(d)==='reverse';
  const label=variantLabel(d,reverse);
  const p=d.pricing?.cardmarket;
  const shared=reverse&&v.some(x=>kind(x)!=='reverse'&&x.thirdParty?.cardmarket&&x.thirdParty.cardmarket===d.thirdParty?.cardmarket);
  const o=priceOption(d.variantId||String(i),label,p,shared);
  const cm=d.thirdParty?.cardmarket||p?.idProduct;
  return links(o,cm,d.thirdParty?.tcgplayer,historyId(c.id,lang,shared,main?cm===main:i===0));
 });
 const p=c.pricing?.cardmarket,flags=c.variants||{},cm=p?.idProduct;
 const tp=Object.values(c.pricing?.tcgplayer||{}).find(x=>x?.productId)?.productId;
 const out=[links(priceOption('base',flags.holo&&!flags.normal?'Holo':flags.normal?'Normal':'Standard',p,false),cm,tp,historyId(c.id,lang,false,true))];
 if(flags.reverse)out.push(links(priceOption('reverse','Reverse Holo',p,true),cm,tp,historyId(c.id,lang,true,true)));
 if(flags.holo&&flags.normal)out.push(priceOption('holo','Holo',null,false));
 return out;
}
// Die Datenbank schreibt Varianten uneinheitlich, zum Beispiel „holo“ oder „pokemon-together“.
function variantLabel(d,reverse){
 const nice=s=>{s=String(s).replace(/-/g,' ');return s.charAt(0).toUpperCase()+s.slice(1)};
 const parts=[reverse?'Reverse Holo':d.type||'Standard',d.subtype,d.foil,...(d.stamp||[]).map(s=>'Stempel '+nice(s))];
 if(d.size&&!/^standard$/i.test(d.size))parts.push(d.size);
 return parts.filter(Boolean).map((s,i)=>i?s:nice(s)).join(', ').replace(/Stempel (\d\. Auflage)/,'$1');
}
function priceOption(id,label,p,holo){
 const price=k=>{const val=p?.[k+(holo?'-holo':'')];return p?.unit==='EUR'&&Number.isFinite(val)&&val>0?val:null};
 return {id,label,trend:price('trend'),week:price('avg7'),month:price('avg30'),updated:p?.updated};
}
function links(o,cm,tp,h){
 if(cm)o.cm=cm;
 if(tp)o.tp=tp;
 if(h)o.h=h;
 return o;
}

/* ---------- Tagesverlauf (CardDex) ----------
   Eine Reihe ist {s:Starttag, v:[Preis oder null je Tag], w:Ø 7 Tage, m:Ø 30 Tage}. */
const DAY=864e5;
const dayOf=t=>new Date(t).toISOString().slice(0,10);
const addDays=(day,n)=>dayOf(Date.parse(day+'T00:00:00Z')+n*DAY);
const daysBetween=(a,b)=>Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/DAY);

// TCGdex und CardDex nutzen fast überall dieselben Nummern. Nur diese Reihen heißen anders.
function historyCard(id,lang){
 if(lang==='ja')return 'ja-'+id;
 return String(id).replace(/^30th-c-/,'30ccc-').replace(/^30th-/,'30c-').replace(/^(swsh4\.5)sv-/,'$1-').replace(/^(swsh12\.5)gg-/,'$1-');
}
// Bildadresse: ein TCGdex-Pfad oder '+' für ein Bild bei CardDex. Bei CardDex steckt die Adresse schon in der Kartennummer.
const cardDexImage=(id,lang)=>{const h=historyCard(id,lang);return 'https://images.carddex.dev/cards/'+encodeURIComponent(h.slice(0,h.lastIndexOf('-')))+'/'+encodeURIComponent(h)+'.webp'};
const imageUrl=(c,path=c.path)=>!path?'':path==='+'?cardDexImage(c.id,c.lang):'https://assets.tcgdex.net/'+path+'/low.webp';
// null bedeutet: eigener Cardmarket-Artikel (z. B. Sonderstempel), der erst gesucht werden muss.
function historyId(id,lang,shared,main){
 if(!id)return null;
 if(shared)return historyCard(id,lang)+'::reverse_holo';
 return main?historyCard(id,lang):null;
}
function toSeries(rows){
 const good=(rows||[]).filter(r=>/^\d{4}-\d\d-\d\d$/.test(r?.date)&&Number.isFinite(r.trend_price)&&r.trend_price>0).sort((a,b)=>a.date<b.date?-1:1);
 if(!good.length)return {s:'',v:[]};
 const s=good[0].date,last=good[good.length-1],v=Array(daysBetween(s,last.date)+1).fill(null);
 for(const r of good)v[daysBetween(s,r.date)]=r.trend_price;
 const avg=n=>Number.isFinite(n)&&n>0?n:null;
 return {s,v,w:avg(last.avg_7d),m:avg(last.avg_30d)};
}
const endOf=x=>x?.v?.length?addDays(x.s,x.v.length-1):'';
const lastOf=x=>x?.v?.length?x.v[x.v.length-1]:null;
function valueAt(x,day){
 if(!x?.v?.length)return null;
 return x.v[daysBetween(x.s,day)]??null;
}
// Letzter bekannter Preis bis zu diesem Tag, davor der erste bekannte Preis.
function carried(x,day){
 if(!x?.v?.length)return null;
 for(let i=Math.min(daysBetween(x.s,day),x.v.length-1);i>=0;i--)if(x.v[i])return x.v[i];
 return x.v.find(Boolean)??null;
}
// Preis von vor 30 Tagen. Fehlt genau dieser Tag, zählt der nächste Tag im Umkreis von vier Tagen.
function monthAgo(x,today=endOf(x)){
 if(!x?.v?.length||!today)return null;
 const goal=addDays(today,-30);
 for(const d of [0,-1,1,-2,2,-3,3,-4,4]){
  const day=addDays(goal,d),price=valueAt(x,day);
  if(price)return {day,price};
 }
 return null;
}
const change=(now,then)=>now>0&&then>0?now/then-1:null;
// Schutz vor falsch zugeordneten Karten: Der letzte Verlaufspreis muss zum aktuellen Trend passen.
function fits(x,trend){
 const last=lastOf(x);
 if(!last)return false;
 if(!trend)return true;
 return Math.abs(last-trend)<=.3||Math.max(last,trend)/Math.min(last,trend)<=1.7;
}
// Was die heutigen Karten an früheren Tagen wert waren.
function portfolio(rows,days=30){
 const used=rows.filter(r=>r.qty>0&&r.x?.v?.length);
 if(!used.length)return null;
 const end=used.map(r=>endOf(r.x)).sort().pop(),start=addDays(end,-days),v=[];
 for(let i=0;i<=days;i++){
  const day=addDays(start,i);
  v.push(Math.round(used.reduce((s,r)=>s+carried(r.x,day)*r.qty,0)*100)/100);
 }
 return {s:start,v,cards:used.reduce((n,r)=>n+r.qty,0)};
}
// Eigene gespeicherte Tagespreise: [[Tag, Preis], …] als Reihe.
function logSeries(log){
 return toSeries((log||[]).map(([date,trend_price])=>({date,trend_price})));
}
function addLog(log,day,price){
 if(!price||!day)return log||[];
 return [...(log||[]).filter(e=>e[0]!==day),[day,price]].sort((a,b)=>a[0]<b[0]?-1:1).slice(-120);
}

/* ---------- PSA 10 (PokeInvest) ---------- */
// Reguläre Karte und Sonderdruck teilen sich manchmal eine Nummer.
// '' = Antwort passt, 'pi_…' = andere Ausgabe laden, null = keine passende Ausgabe.
function pickPrinting(j,label){
 const want=/reverse/i.test(label)?/reverse/i:/1\. ?Auflage/i.test(label)?/1st ed/i:/schattenlos/i.test(label)?/shadowless/i:null;
 if(!want)return '';
 if(want.test(j?.name||''))return '';
 return (j?.other_printings||[]).find(o=>want.test(o.name||''))?.pokeinvest_id||null;
}
function parsePsa(j,today){
 const grade=n=>(j?.graded||[]).find(g=>g.grader==='PSA'&&String(g.grade)===n);
 const amount=g=>[g?.median_usd,g?.newest_sale?.usd].find(n=>Number.isFinite(n)&&n>0)??null;
 const ten=grade('10'),usd=amount(ten);
 const out={usd,at:today,name:String(j?.name||'')};
 if(usd){
  out.sales=ten.sales||0;
  if(ten.low_usd>0)out.low=ten.low_usd;
  if(ten.high_usd>0)out.high=ten.high_usd;
  if(ten.newest_sale?.date)out.last=ten.newest_sale.date;
  if(ten.basis==='last')out.single=true;
 }
 const nine=amount(grade('9'));
 if(nine)out.nine=nine;
 if(j?.population?.psa_10>=0)out.pop=j.population.psa_10;
 if(j?.population?.psa_total>0)out.of=j.population.psa_total;
 if(/^https:\/\/www\.pokeinvest\.io\//.test(j?.page_url||''))out.url=j.page_url;
 return out;
}

/* ---------- Sammlung sichern ---------- */
const rowKey=r=>r.c.lang+':'+r.c.id+':'+r.p.id;
function cleanRow(r){
 const c=r?.c,p=r?.p,txt=(s,n=200)=>typeof s==='string'&&s.length<=n;
 if(!c||!p||!['de','en','ja'].includes(c.lang)||!txt(c.id,60)||!txt(c.n,20)||!txt(c.name)||!(txt(p.id,80)))return null;
 const qty=Math.floor(Number(r.qty));
 if(!(qty>=1&&qty<=9999))return null;
 const price=n=>Number.isFinite(n)&&n>0?n:null;
 const out={c:{id:c.id,n:c.n,name:c.name,path:txt(c.path)?c.path:'',lang:c.lang,sid:txt(c.sid,40)?c.sid:'',set:txt(c.set)?c.set:'',total:Number(c.total)||0,number:txt(c.number,20)?c.number:trimNum(c.n),key:tidy(c.name),terms:tidy(c.name+' '+(c.set||'')+' '+(c.sid||''))},
  p:{id:p.id,label:txt(p.label)?p.label:'Standard',trend:price(p.trend),week:price(p.week),month:price(p.month)},qty};
 if(txt(p.updated,40)&&!Number.isNaN(Date.parse(p.updated)))out.p.updated=p.updated;
 for(const k of ['cm','tp'])if(Number.isInteger(p[k])&&p[k]>0)out.p[k]=p[k];
 if(typeof p.h==='string'&&/^[\w.:-]{3,80}$/.test(p.h))out.p.h=p.h;
 if(/^\d{4}-\d\d-\d\d$/.test(r.added||''))out.added=r.added;
 if(Array.isArray(r.log))out.log=r.log.filter(e=>Array.isArray(e)&&/^\d{4}-\d\d-\d\d$/.test(e[0])&&price(e[1])).map(e=>[e[0],e[1]]).slice(-120);
 return out;
}
function readBackup(text){
 let j;try{j=JSON.parse(text)}catch{return null}
 const list=Array.isArray(j)?j:j?.binder;
 if(!Array.isArray(list))return null;
 const rows=list.map(cleanRow).filter(Boolean);
 return {rows,bad:list.length-rows.length};
}
// Gleiche Karte und Variante: Die höhere Stückzahl gilt. So verdoppelt ein zweiter Import nichts.
function mergeRows(mine,theirs){
 const out=new Map(mine.map(r=>[rowKey(r),r]));let added=0,raised=0;
 for(const r of theirs){
  const k=rowKey(r),old=out.get(k);
  if(!old){out.set(k,r);added++}
  else if(r.qty>old.qty){out.set(k,{...old,qty:r.qty});raised++}
 }
 return {rows:[...out.values()],added,raised};
}
