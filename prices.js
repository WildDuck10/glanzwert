/* Alles, was Preise lädt und im Browser zwischenspeichert.
   Der Speichername "volt-" bleibt bestehen, damit alte Sammlungen erhalten bleiben. */
const store={
 get(k,d){try{return JSON.parse(localStorage.getItem('volt-'+k))??d}catch{return d}},
 set(k,v){try{localStorage.setItem('volt-'+k,JSON.stringify(v));return true}catch{return false}},
 drop(k){try{localStorage.removeItem('volt-'+k)}catch{}}
};
const today=()=>dayOf(Date.now());
// CardDex aktualisiert täglich gegen 7 Uhr UTC. Danach zählt ein neuer Preistag.
const priceDay=()=>dayOf(Date.now()-7.25*36e5);

async function getJson(url,{headers,wait=11000}={}){
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),wait);
 try{
  const r=await fetch(url,{headers,signal:ac.signal});
  const body=await r.json().catch(()=>null);
  if(!r.ok)throw Object.assign(Error('HTTP '+r.status),{status:r.status,body});
  return {body,headers:r.headers};
 }finally{clearTimeout(timer)}
}

/* ---------- Aktueller Preis: Cardmarket über TCGdex ---------- */
const cardCache=new Map();
async function loadCard(c,force=false){
 const k=c.lang+':'+c.id,old=cardCache.get(k);
 if(!force&&old&&Date.now()-old.time<600000)return old.card;
 const {body:card}=await getJson('https://api.tcgdex.net/v2/'+c.lang+'/cards/'+encodeURIComponent(c.id));
 if(card?.id!==c.id)throw Error('Falsche Karte');
 card.lang=c.lang;cardCache.set(k,{time:Date.now(),card});return card;
}

/* ---------- Tagesverlauf: Cardmarket über CardDex ---------- */
const CARDDEX='https://api.carddex.dev/v1/';
let hist=store.get('hist',{});
function saveHist(){
 const keys=Object.keys(hist);
 if(keys.length>500)keys.sort((a,b)=>hist[a].a<hist[b].a?-1:1).slice(0,keys.length-500).forEach(k=>delete hist[k]);
 if(!store.set('hist',hist))store.drop('hist');
}
const series=h=>h&&hist[h]?.v?.length?hist[h]:null;
const fresh=(h,days)=>hist[h]&&hist[h].a===priceDay()&&hist[h].d>=days;
async function loadSeries(ids,days=35,force=false){
 const need=[...new Set(ids)].filter(h=>h&&(force||!fresh(h,days)));
 for(let i=0;i<need.length;i+=50){
  const part=need.slice(i,i+50),list=f=>part.filter(f).map(encodeURIComponent).join(',');
  const cards=list(h=>!h.includes('::')),prints=list(h=>h.includes('::'));
  const url=CARDDEX+'prices/history?days='+days+(cards?'&ids='+cards:'')+(prints?'&variants='+prints:'');
  const {body}=await getJson(url);
  for(const h of part)hist[h]={...toSeries(body?.data?.[h]),a:priceDay(),d:days};
  saveHist();
 }
}
// Sonderstempel und Erstauflagen haben eigene Artikel. Hier suchen wir den passenden Verlauf dazu.
const printCache=new Map();
async function findHistory(c,o){
 if(o.h||!o.cm)return o.h||null;
 const base=historyCard(c.id,c.lang);
 if(!printCache.has(base))printCache.set(base,getJson(CARDDEX+'cards/'+encodeURIComponent(base)+'/variants').then(r=>r.body?.data||[]).catch(()=>[]));
 const hit=(await printCache.get(base)).find(v=>v.cardmarket_id===o.cm);
 if(hit)o.h=hit.id;
 return o.h||null;
}

/* ---------- Dollar in Euro: Referenzkurs der EZB über Frankfurter ---------- */
let fx={rate:.93791,date:'2026-12-29',...store.get('fx',{})};
async function loadRate(){
 if(fx.a===today())return;
 try{
  const {body}=await getJson('https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR');
  if(body?.rates?.EUR>0){fx={rate:body.rates.EUR,date:body.date,a:today()};store.set('fx',fx)}
 }catch{}
}

/* ---------- PSA 10: Verkäufe über PokeInvest ---------- */
const POKEINVEST='https://www.pokeinvest.io/api/prices/';
let psaSaved=store.get('psa',{}),psaSample={},psaUse=store.get('psause',null);
const apiKey=()=>store.get('key','');
// Reverse Holo teilt sich oft die Nummer mit der normalen Karte und braucht einen eigenen Platz.
const psaId=p=>p?.tp?p.tp+(/reverse|1\. ?Auflage|schattenlos/i.test(p.label)?':'+tidy(p.label):''):'';
function psaOf(p){
 const k=psaId(p);if(!k)return null;
 const mine=psaSaved[k],sample=psaSample[k];
 return !mine||(sample&&sample.at>mine.at)?sample||mine||null:mine;
}
const psaEur=p=>{const x=psaOf(p);return x?.usd?x.usd*fx.rate:null};
const psaOld=p=>{const x=psaSaved[psaId(p)];return !x||daysBetween(x.at,today())>=7};
async function askPsa(id,key){
 const {body,headers}=await getJson(POKEINVEST+encodeURIComponent(id),{headers:{'X-API-Key':key}});
 const used=Number(headers.get('X-Calls-Used')),limit=Number(headers.get('X-Calls-Limit'));
 if(limit>0){psaUse={used,limit,at:today()};store.set('psause',psaUse)}
 return body;
}
// Jede Karte wird höchstens einmal pro Woche abgefragt, damit das Monatslimit reicht.
async function loadPsa(p,key=apiKey(),force=false){
 const k=psaId(p);if(!k||!key)return null;
 if(!force&&!psaOld(p))return psaSaved[k];
 let j=await askPsa(p.tp,key);
 const other=pickPrinting(j,p.label);
 if(other)j=await askPsa(other,key);
 psaSaved[k]=other===null?{usd:null,at:today(),none:true}:parsePsa(j,today());
 store.set('psa',psaSaved);return psaSaved[k];
}
