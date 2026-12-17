
'use strict';
const $=id=>document.getElementById(id);
const money=cents=>new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(cents/100);
const sites=[
 ['TWG Schweinfurt',4,true,[0,1,3,4,7,6,8,9,10,12]],
 ['TWG Werneck',12,false,[2,4,5,12,13]],
 ['TWG Gochsheim',15,true,[6,7,9,11,14]],
 ['PRÜM Schonungen',18,true,[5,0,6,7,2,10,11,15,16,18]],
 ['PRÜM Gerolzhofen',29,false,[1,4,11,14,16,17]],
 ['GHZ Haßfurt',35,true,[1,5,8,12,13,17]]
];
const base=-1;
const categoryList=['Böden','Fliesen','Wände','Türen','Fenster','Bad','Küche','Licht','Fassade','Garten'];
const colorOf=n=>/dunkel|Nussbaum/i.test(n)?'Dunkel':/Hell|Weiß/i.test(n)?'Hell':'Natur';
const formats=['Landhausdiele','Parkett','Laminat','Designboden','Massivholz','Paneel'];
const siteName=s=>s===base?'Grundsortiment':sites[s][0];
const brands={
 PORTER:{logo:'assets/logo-porter.svg',size:[29,45],bg:'#e6f3ff',line:'#006dcc'},
 TWG:{logo:'assets/logo-twg.png',size:[41,48],bg:'#ecfdf5',line:'#3d6854'},
 'PRÜM':{logo:'assets/logo-pruem.png',size:[91,14],bg:'#f5f0f0',line:'#5e0a09'},
 GHZ:{logo:'assets/logo-ghz.png',size:[87,48],bg:'#eef7e8',line:'#66b331'}
};
const brandOf=s=>s===base?'PORTER':sites[s][0].split(' ')[0];
const brandLogo=s=>{const b=brands[brandOf(s)];return `<img class="brandLogo" src="${b.logo}" alt="" style="width:${b.size[0]}px;height:${b.size[1]}px">`};
// Einstieg: Standardmäßig startet der Prototyp direkt im Katalog mit dem Grundsortiment.
// Mit <html data-einstieg="auswahl"> in index.html erscheint vorher die Einstiegsauswahl
// Grundsortiment/Partnersortiment. Standard ist Variante B (Partnerwahl danach in der Seitenleiste),
// mit data-variante="C" startet Variante C (PLZ und Partnerstandorte direkt im Einstieg).
// Zum Vergleich lässt sich die jeweils andere Variante per #variante-b bzw. #variante-c aufrufen.
const entryScreen=document.documentElement.dataset.einstieg==='auswahl';
const startVariant=document.documentElement.dataset.variante==='C'?'C':variant;
const mode=!entryScreen?variant:location.hash==='#variante-c'?'C':location.hash==='#variante-b'?'B':startVariant;
// Eigene Testdaten je Einstieg, damit sich beide Fassungen auf derselben Domain nicht in die Quere kommen.
const storage='PORTER-Home-Sortimentseinstieg-v2'+(entryScreen?'-auswahl':'')+(mode==='C'?'-C':'');
const calc=(site,i)=>{
 const p=products[i];
 const item={...p,site,i,key:site+'_'+i,category:p.category||'Böden',unit:p.unit||'m²',cents:null};
 if(site===base)return item;
 item.brand=siteName(site).split(' ')[0];
 item.sku=['TWG','TW','TG','PR','PG','GHZ'][site]+'-'+p.sku.slice(-5);
 item.cents=i<8?[9690,8850,7990,10278,5490,8900,10990,5990][i]:Math.round(parseFloat(p.price.replace(',','.'))*100);
 if(i===0&&site===0)item.name='Eiche Premium · Landhausdiele';
 if(i===0&&site===3){item.name='Eiche Classic · Landhausdiele';item.cents=9950}
 return item;
};
const catalog=new Map();
for(const site of [base,...sites.keys()]){
 for(const i of (site===base?[...products.keys()]:sites[site][3])){
  const p=calc(site,i);
  catalog.set(p.key,p);
 }
}
function initial(){
 return {site:base,opened:!entryScreen||mode==='A',skip:false,keys:[],location:'97421 Schweinfurt'};
}
let model=initial();
try{
 let value=JSON.parse(localStorage.getItem(storage));
 if(!value&&mode!=='C'){
  const previous=JSON.parse(localStorage.getItem('PORTER-Home-Sortimentseinstieg-v1'));
  if(previous && Array.isArray(previous.keys)){
   value={...initial(),keys:previous.keys,location:previous.location || initial().location};
  }
 }
 if(value&&Array.isArray(value.keys)){
  model={site:value.site,opened:entryScreen?value.opened:true,skip:value.skip,location:value.location,keys:value.keys.filter(k=>catalog.has(k))};
  if(model.site!==base&&!sites[model.site])model.site=base;
 }
}catch{}
const save=()=>{try{localStorage.setItem(storage,JSON.stringify(model))}catch{}};
let entry={step:'choose',loc:null,searched:false,pick:null},entryTimer;
let view='catalog',sidebar=false,category='Böden',query='',filters={},lastFocus,loadTimer,loading=false;
const dismissed=new Set();
const dialog=$('dlg');
const heard=s=>{$('live').textContent=s};
const img=(k,cls='')=>`<img class="${cls}" src="${assets[k]}" alt="">`;
const picture=p=>`<img src="${p.image}" alt="${p.name}">`;
const tag=p=>`<span class="origin ${p.site===base?'base':''}">${p.site===base?'Favorisiert im Grundsortiment':'Favorisiert bei '+siteName(p.site)}</span>`;
const price=p=>p.site===base?'<span class="muted">Ohne Preis</span>':`${money(p.cents)} <span>/ ${p.unit}</span>`;
function go(next,cat){
 sidebar=false;query='';filters={};category=cat??(next==='catalog'?'Böden':'');view=next;loading=false;clearTimeout(loadTimer);render();
}
function popup(title,body,footer=''){
 lastFocus=document.activeElement;
 dialog.classList.toggle('site-confirmation', Boolean(footer));
 dialog.innerHTML=`<header><b id="dlgTitle">${title}</b><button class="plain dlgClose" aria-label="Dialog schließen" data-dismiss><img src="assets/partner-schliessen.svg" alt=""></button></header><section>${body}</section>${footer}`;
 dialog.showModal();
}
dialog.addEventListener('close',()=>{
 const to=lastFocus?.isConnected?lastFocus:$('closeSide')||$('hamburger');
 to?.focus();
});
const actions=(label,style)=>`<div class="actions"><button type="submit" class="${style}">${label}</button><button type="button" class="cancel" data-dismiss>Abbrechen</button></div>`;
function confirmChoice(title,body,action,accept,footerStyle){
 if (footerStyle) {
  const footer = `<footer>
   <button type="button" class="cancel" data-dismiss>Abbrechen</button>
   <button type="submit" form="choice" class="${footerStyle}">${action}</button>
  </footer>`;
  popup(title,`<form id="choice">${body}</form>`,footer);
 } else {
  popup(title,`<form id="choice">${body}${actions(action,'primary')}</form>`);
 }
 $('choice').onsubmit=e=>{e.preventDefault();accept();dialog.close()};
}
function welcome(){
 if(mode==='C'&&entry.step==='partner')return partnerFlow();
 const strip=ids=>`<div class="swatch">${ids.map(i=>picture(products[i])).join('')}</div>`;
 return `<div class="stage"><div class="welcome"><div><h1 id="entryTitle" tabindex="-1">Wie möchten Sie starten?</h1><div class="choiceRow">
 <div class="choice">${strip([0,1,5])}<section><h2>Angebot eines Partners ansehen</h2><p>Wählen Sie einen Standort und entdecken Sie, welche Produkte er zu welchen Preisen führt.</p><button class="primary" data-start="partner">Partnerstandort auswählen</button></section></div>
 <div class="choice">${strip([2,3,7])}<section><h2>Inspiration sammeln</h2><p>Stöbern Sie im Grundsortiment und merken Sie sich Herstellerprodukte für Ihre Bemusterung.</p><button class="outline" data-start="base">Grundsortiment entdecken</button></section></div></div>
 <p class="muted">Sie können das Sortiment später jederzeit im Katalog wechseln.</p></div></div></div>`;
}
function partnerFlow(){
 const ids=entry.searched?findSites(entry.loc):[];
 const busy=entry.pick!==null;
 let result='';
 if(entry.searched&&!ids.length){
  result=`<div class="flowEmpty" role="status"><p><b>Für „${esc(entry.loc)}“ wurde kein Partnerstandort gefunden.</b></p><p>Prüfen Sie die PLZ oder starten Sie im Grundsortiment. Dort können Sie später jederzeit einen Standort wählen.</p><div class="flowEmptyActions"><button class="outline" id="fixLoc">PLZ ändern</button><button class="plain link" data-start="base">Im Grundsortiment starten</button></div></div>`;
 }else if(entry.searched){
  result=`<p class="flowCount" role="status">${ids.length} Partnerstandorte in der Nähe von ${esc(entry.loc)}</p><div class="flowSites">${ids.map(i=>{
   const [name,km,vr]=sites[i],chosen=entry.pick===i;
   return `<button class="location${chosen?' picked':''}" data-pick="${i}" aria-pressed="${chosen}" ${busy&&!chosen?'disabled':''}><span class="siteName">${name}${chosen?'<span aria-hidden="true">✓</span>':''}</span><small>${km} km entfernt</small><span class="siteService"><span class="vr${vr?'':' noVr'}">${vr?'VR-Bemusterung':'Produktberatung'}</span><span class="siteInfo" aria-hidden="true">${img('calendar')}</span></span>${chosen?'<span class="flowLoading">Sortiment wird geladen …<span class="loader"></span></span>':''}</button>`;
  }).join('')}</div><p class="flowNote">Nach der Auswahl sehen Sie die Produkte und Preise dieses Standorts. Den Standort können Sie im Katalog jederzeit wechseln.</p>`;
 }
 return `<div class="stage"><div class="welcome flow"><div>
 <button class="plain back" id="flowBack" ${busy?'disabled':''}>‹ Zurück zur Auswahl</button>
 <div class="choice wide"><section>
 <h1 id="flowTitle" tabindex="-1">Partnerstandort auswählen</h1>
 <p>Geben Sie die PLZ Ihres Bauorts ein. Wir zeigen Ihnen die Partnerstandorte in Ihrer Nähe.</p>
 <form id="flowFind" class="flowFind"><label class="fieldlabel" for="flowLoc">PLZ des Bauorts *</label><div class="sideTools"><input class="input" id="flowLoc" required autocomplete="postal-code" placeholder="z. B. 97421" value="${esc(entry.loc??(model.location.match(/\d{5}/)?.[0]||model.location))}" ${busy?'disabled':''}><button class="primary" ${busy?'disabled':''}>Standorte anzeigen</button></div></form>
 ${result}
 </section></div>
 <p class="muted flowAlt">Lieber erst stöbern? <button class="plain link" data-start="base" ${busy?'disabled':''}>Grundsortiment entdecken</button></p>
 </div></div></div>`;
}
function esc(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function showEntry(step,focusId){
 entry.step=step;render();
 if(step==='partner')bindFlow();
 if(focusId)$(focusId)?.focus();
}
function bindFlow(){
 const f=$('flowFind');if(!f)return;
 f.onsubmit=e=>{
  e.preventDefault();
  entry.loc=$('flowLoc').value.trim();entry.searched=true;model.location=entry.loc;save();
  const hit=findSites(entry.loc).length;
  showEntry('partner',hit?null:'fixLoc');
  if(hit)document.querySelector('[data-pick]')?.focus();
  heard(document.querySelector('.flowCount,.flowEmpty p')?.textContent||'');
 };
}
function pickSite(i){
 entry.pick=i;showEntry('partner');
 document.querySelector(`[data-pick="${i}"]`)?.focus();
 heard('Das Sortiment von '+siteName(i)+' wird geladen.');
 clearTimeout(entryTimer);
 entryTimer=setTimeout(()=>{
  model.opened=true;model.site=i;dismissed.delete(i);save();
  entry={step:'choose',loc:null,searched:false,pick:null};
  go('catalog');$('openSide')?.focus();heard(siteName(i)+' ausgewählt.');
 },900);
}
function itemCard(p){
 const active=model.keys.includes(p.key);
 const caption=active?'Aus Favoriten entfernen':'Als Favorit merken';
 return `<article class="product"><div class="thumb">${picture(p)}<button class="favorite" data-fav="${p.key}" aria-label="${caption} · ${p.name} · ${siteName(p.site)}" aria-pressed="${active}" title="${caption}"><img src="${active?'assets/herz-voll.svg':assets.heart}" alt=""></button></div>
 <small>${p.brand}</small><h3>${p.name}</h3><span class="sku">Prod.-Nr.: ${p.sku}</span>
 <div class="price">${view==='catalog'&&p.site===base?'':price(p)}${img('eco')}</div>${view==='favorites'?tag(p):''}</article>`;
}
function items(){
 return view==='favorites'?model.keys.map(k=>catalog.get(k)):[...catalog.values()].filter(p=>p.site===model.site);
}
function drawProducts(){
 const all=items();
 if(!all.length){
  $('products').innerHTML='<div class="empty"><h2>Noch keine Favoriten</h2><p>Merken Sie sich Produkte über das Herz im Katalog.</p></div>';return;
 }
 const results=all.filter(p=>{
  if(category&&category!==p.category)return false;
  if(filters.Hersteller&&filters.Hersteller!==p.brand)return false;
  if(filters.Material&&!products[p.i].name.includes(filters.Material))return false;
  if(filters.Farbe&&filters.Farbe!==colorOf(p.name))return false;
  if(filters.Format&&!p.name.includes(filters.Format))return false;
  if(filters.Preis&&((filters.Preis==='Unter 80 €')!==(p.cents<8000)))return false;
  return [p.name,p.brand,p.sku,siteName(p.site)].join(' ').toLowerCase().includes(query.trim().toLowerCase());
 });
 const sorter={'Preis aufsteigend':(a,b)=>a.cents-b.cents,'Preis absteigend':(a,b)=>b.cents-a.cents,'Name A–Z':(a,b)=>a.name.localeCompare(b.name,'de'),'Name Z–A':(a,b)=>b.name.localeCompare(a.name,'de')}[filters.Sortierung];
 if(sorter)results.sort(sorter);
 $('products').innerHTML=results.length?results.map(itemCard).join(''):(!all.some(p=>p.category===category)&&view!=='favorites'?'<div class="empty"><h2>Noch keine Produkte in dieser Kategorie</h2><p>Im Prototyp sind Beispiele für Böden, Wände, Türen, Fenster, Fassade und Garten hinterlegt.</p></div>':'')||'<div class="empty"><h2>Keine passenden Produkte</h2><button class="outline" data-reset>Suche und Filter zurücksetzen</button></div>';
 if($('reset'))$('reset').hidden=!query&&!Object.values(filters).some(Boolean);
}
function filterBar(all){
 const fields={Hersteller:[...new Set(all.map(p=>p.brand))],Material:['Eiche','Nussbaum','Kiefer'],Farbe:['Hell','Natur','Dunkel'],Format:formats.filter(f=>all.some(p=>p.name.includes(f)))};
 if(model.site!==base)fields.Preis=['Unter 80 €','Ab 80 €'];
 fields.Sortierung=model.site===base?['Name A–Z','Name Z–A']:['Preis aufsteigend','Preis absteigend','Name A–Z','Name Z–A'];
 return `<div class="filters">${Object.entries(fields).map(([field,values])=>`<select data-filter="${field}" class="${filters[field]?'applied':''}" aria-label="${field}"><option value="">${field}</option>${values.map(v=>`<option ${v===filters[field]?'selected':''}>${v}</option>`).join('')}</select>`).join('')}<button class="reset" data-reset id="reset" hidden>Zurücksetzen</button></div>`;
}
const measure=document.createElement('canvas').getContext('2d');
function sizePills(){
 for(const select of document.querySelectorAll('.filters select')){
  const css=getComputedStyle(select);
  measure.font=`${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
  const text=select.options[select.selectedIndex]?.text||'';
  select.style.width=Math.ceil(measure.measureText(text).width+parseFloat(css.paddingLeft)+parseFloat(css.paddingRight)+4)+'px';
 }
}
document.fonts?.ready.then(sizePills);
function banner(){
 if(dismissed.has(model.site))return '';
 const neutral=model.site===base,brand=brands[brandOf(model.site)];
 const title=neutral?'Grundsortiment':siteName(model.site);
 const copy=neutral?'Entdecken Sie Herstellerprodukte und lassen Sie sich inspirieren.':`Entdecken Sie Produkte bei ${brandOf(model.site)}. Bitte fragen Sie direkt am Standort nach, ob ein Artikel vorrätig oder lieferbar ist.`;
 return `<aside class="hint brandHint" style="--brand-bg:${brand.bg};--brand-line:${brand.line}">${brandLogo(model.site)}<div><strong>${title}</strong><p>${copy}</p></div><button id="closeBanner" aria-label="Hinweis schließen">×</button></aside>`;
}
function renderCatalog(){
 const fav=view==='favorites';
 const all=items();
 const present=new Set(all.map(p=>p.category));
 const categories=fav?[...present]:model.site===base?categoryList:categoryList.filter(c=>present.has(c));
 if(!categories.includes(category))category=fav?'':categories[0];
 const list=`<div class="subnav${fav?' favSub':''}">${categories.map(c=>`<button data-cat="${c}" class="${c===category?'chosen':''}">${c}</button>`).join('')}</div>`;
 const trigger=model.site===base?'Standort auswählen':siteName(model.site);
 $('main').innerHTML=`<div class="shell ${sidebar?'':'closed'}">
 <nav class="left" aria-label="Katalognavigation">
 <button data-view="favorites" class="${fav?'on':''}"><img src="assets/herz-voll.svg" alt="">Favoriten<small id="count">${model.keys.length}</small></button>${fav?list:''}
 <button data-view="catalog" class="${fav?'':'on'}">${img('categories')}Produktkategorien</button>${fav?'':list}</nav>
 <div class="toolbar"><label class="search">${img('search')}<input id="query" type="search" placeholder="Suche" aria-label="Produkte suchen"></label>
 <div class="toolActions"><button class="outline advice" id="advice" aria-haspopup="dialog">Beratung anfragen</button>${fav?'':`<button class="partnerBtn" id="openSide" aria-expanded="${sidebar}" aria-controls="sidebar" title="${trigger}"><span>${trigger}</span></button>`}</div></div>
 <section class="catalog" aria-label="${fav?'Favoriten':'Katalog'}">${fav?'':filterBar(all)+(loading?'':banner())}
 ${loading?`<div class="loading brandLoading" role="status">${brandLogo(model.site)}<p><span class="sr">${siteName(model.site)}: </span>Sortiment wird geladen …</p></div>`:''}
 <div class="results" ${loading?'hidden':''}><div id="products"></div></div></section>
 ${sidebar?`<aside class="sidebar" id="sidebar" aria-label="Standort auswählen"><div class="sidehead"><strong>Standort auswählen</strong><button id="closeSide" aria-label="Standortauswahl schließen" title="Seitenleiste einklappen"><img src="assets/sidebar-einklappen.svg" alt=""></button></div>
 <div id="sideContent"><form id="find"><label class="fieldlabel" for="bauort">Bauort eingeben *</label><div class="sideTools"><input class="input" required id="bauort" aria-label="Bauort eingeben" placeholder="PLZ oder Ort"><button class="secondary-filled" aria-label="Standorte suchen"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button></div></form><div id="matches"></div></div>
 ${model.site===base?'':'<footer><button class="secondary-filled" id="clearSite">Standortauswahl aufheben</button></footer>'}</aside>`:''}</div>`;
 $('query').value=query;
 sizePills();
 drawProducts();
 if(sidebar){
  $('bauort').value=model.location;
  matches();
  $('find').onsubmit=e=>{e.preventDefault();model.location=$('bauort').value.trim();save();matches()};
  $('bauort').oninput=()=>{$('matches').innerHTML='<p class="help muted">Drücken Sie die Eingabetaste, um Standorte zu suchen.</p>'};
 }
}
function findSites(loc){
 let ids=[];
 if(/schweinfurt|97421|97422|97424/i.test(loc))ids=[0,1,2,3,4,5];
 else if(/werneck|97440/i.test(loc))ids=[1,0,3];
 else if(/schonungen|97453/i.test(loc))ids=[3,0,2];
 else if(/gochsheim|97469/i.test(loc))ids=[2,0,3];
 else if(/gerolzhofen|97447/i.test(loc))ids=[4,2,1];
 else if(/haßfurt|hassfurt|97437/i.test(loc))ids=[5,3,0];
 return ids;
}
function matches(){
 const loc=model.location;
 const ids=findSites(loc);
 if(!ids.length){
  $('matches').innerHTML=`<p class="help">${loc?'Für diesen Bauort wurde kein Partnerstandort gefunden.':'Geben Sie eine PLZ oder einen Ort ein, um Standorte in der Nähe zu sehen.'}</p><button id="example">Beispielbauort Schweinfurt anzeigen</button>`;
  return;
 }
 $('matches').innerHTML=`<div class="siteList">${ids.map(i=>{
  const [name,km,vr]=sites[i],active=model.site===i;
  return `<div class="location siteCard${active?' on':''}"><button class="locationPick" data-site="${i}" aria-pressed="${active}"><span class="siteName">${name}</span>${ids.length===6?`<small>${km} km</small>`:''}</button>${active?`<button class="clearPick" data-clear aria-label="Auswahl von ${name} aufheben" title="Standortauswahl aufheben"><img src="assets/standort-aufheben.svg" alt=""></button>`:''}
  <div class="siteService"><span class="vr${vr?'':' noVr'}">${vr?'VR-Bemusterung':'Produktberatung'}</span><button class="siteInfo" data-detail="${i}" aria-haspopup="dialog" aria-label="Details und Terminanfrage für ${name}" title="Details und Termin anfragen">${img('calendar')}</button></div></div>`;
 }).join('')}</div>`;
}
function openSide(show){
 sidebar=show;render();
 (show?$('bauort'):$('openSide'))?.focus();
}
function changeSite(next){
 if(next===model.site)return;
 const run=()=>{
  clearTimeout(loadTimer);
  model.site=next;category='Böden';query='';filters={};dismissed.delete(next);
  save();loading=next!==base;render();
  heard(next===base?'Grundsortiment geöffnet.':siteName(next)+' ausgewählt.');
  const active=$('matches')?.querySelector('[aria-pressed=true]');
  (active||$('closeSide'))?.focus();
  if(loading)loadTimer=setTimeout(()=>{
   loading=false;
   const wait=document.querySelector('.loading');
   if(wait){wait.insertAdjacentHTML('beforebegin',banner());wait.remove()}
   const result=document.querySelector('.results');if(result)result.hidden=false;
  },750);
 };
 if(model.site===base||model.skip){run();return}
 const clear=next===base;
 const action=clear?'Standortauswahl aufheben':'Standort wechseln';
 const msg=clear?`Wenn Sie die Auswahl von ${siteName(model.site)} aufheben, sehen Sie wieder das Grundsortiment.`:`Sie wechseln von ${siteName(model.site)} zu ${siteName(next)}. Der Katalog zeigt dann die Produkte und Preise von ${siteName(next)}.`;
 confirmChoice(action+'?',`<p>${msg}</p><div class="hint"><b>Ihre Planung bleibt erhalten</b><p>Favoriten und bemusterte Produkte bleiben erhalten. Suche und Filter werden zurückgesetzt.</p></div><label class="check"><input type="checkbox" id="skip">Beim Wechseln oder Aufheben nicht mehr fragen</label>`,action,()=>{model.skip=$('skip').checked;run()},clear?'secondary-filled':'primary');
}

function render(){
 const first=!model.opened;
 for(const button of document.querySelectorAll('.modules button')){
  const active=button.dataset.view===(view==='favorites'?'catalog':view);
  if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');
  button.disabled=first||!button.dataset.view;
 }
 if(first)$('main').innerHTML=welcome();
 else renderCatalog();
}
function updateFav(key){
 const p=catalog.get(key);
 const included=model.keys.includes(key);
 model.keys=included?model.keys.filter(x=>x!==key):[...model.keys,key];save();
 const scroller=document.querySelector('.catalog'),y=scroller.scrollTop;
 const side=$('sideContent'),sy=side?.scrollTop||0;
 if(view==='favorites')render();else{$('count').textContent=model.keys.length;drawProducts()}
 document.querySelector('.catalog').scrollTop=y;
 if($('sideContent'))$('sideContent').scrollTop=sy;
 (document.querySelector('[data-fav="'+key+'"]')||document.querySelector('.left [data-view="favorites"]'))?.focus({preventScroll:true});
 heard(p.name+(included?' entfernt.':' gemerkt.'));
}
function menu(open){$('menu').hidden=!open;$('hamburger').setAttribute('aria-expanded',String(open))}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!document.querySelector('dialog[open]')){
  if(!$('menu').hidden){menu(false);$('hamburger').focus()}
  else if(sidebar)openSide(false);
 }
});
document.addEventListener('input',e=>{if(e.target.id==='query'){query=e.target.value;drawProducts()}});
document.addEventListener('change',e=>{
 const field=e.target.dataset.filter;
 if(field){filters[field]=e.target.value;e.target.classList.toggle('applied',!!e.target.value);sizePills();drawProducts()}
});
document.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(button?.id==='hamburger'){menu($('menu').hidden);return}
 menu(false);
 if(!button||button.disabled||button.closest('#consultationDialog'))return;
 const id=button.id,d=button.dataset;
 if('dismiss' in d){dialog.close();return}
 if(id==='advice'){consult.open(button);return}
 if('detail' in d){consult.open(button,Number(d.detail));return}
 if(d.start==='partner'&&mode==='C'){entry={step:'partner',loc:null,searched:false,pick:null};showEntry('partner','flowLoc');return}
 if('pick' in d){pickSite(Number(d.pick));return}
 if(id==='flowBack'){entry={step:'choose',loc:null,searched:false,pick:null};showEntry('choose');document.querySelector('[data-start=partner]')?.focus();return}
 if(id==='fixLoc'){$('flowLoc').focus();$('flowLoc').select();return}
 if(d.start){
  clearTimeout(entryTimer);entry={step:'choose',loc:null,searched:false,pick:null};
  model.opened=true;
  model.site=base;
  dismissed.delete(base);
  save();
  go('catalog');
  if(d.start==='partner')openSide(true);else $('openSide').focus();
  return;
 }
 if(d.view){go(d.view);return}
 if(d.cat){go(view,d.cat);return}
 if(d.fav){updateFav(d.fav);return}
 if('clear'in d){changeSite(base);return}
 if('site'in d){changeSite(Number(d.site));return}
 if('reset'in d){query='';filters={};render();$('query')?.focus();return}
 if(id==='closeBanner'){dismissed.add(model.site);button.parentElement.remove();$('openSide').focus()}
 if(id==='openSide'||id==='closeSide')openSide(!sidebar);
 if(id==='clearSite')changeSite(base);
 if(id==='example'){$('bauort').value='97421 Schweinfurt';$('find').requestSubmit()}
 if(id==='again'){
  model.opened=false;save();entry={step:'choose',loc:null,searched:false,pick:null};go('catalog');$('entryTitle').focus();return;
 }
 if(id==='variant'){location.hash=mode==='C'?'variante-b':'variante-c';return}
 if(id==='restart'||id==='seed'){
  const seed=id==='seed';
  const replace=()=>{
   model=initial();dismissed.clear();
   if(seed){
    model.opened=true;model.site=3;model.location='97421 Schweinfurt';model.keys=['-1_0','0_0','3_5'];
   }
   save();go(seed?'favorites':'catalog');
  };
  if(model.keys.length||model.site!==base||(entryScreen&&model.opened))confirmChoice(seed?'Beispiel laden?':'Test zurücksetzen?',`<p class="help">Die aktuellen Testdaten dieser Variante werden ${seed?'durch die Beispieldaten ersetzt':'gelöscht'}.</p>`,seed?'Beispiel laden':'Zurücksetzen',replace);else replace();
 }
});
const consult=initConsultation({
 sites:sites.map(([name,km,vr])=>({name:name.split(' ')[0],city:name.split(' ').slice(1).join(' '),vr,distance:km+' km'})),
 siteName,
 findSiteIds:findSites,
 getActiveSite:()=>model.site===base?null:model.site,
 getBuildLocation:()=>model.location||'',
 catalogEntry:'advice',
 fallbackFocus:['closeSide','advice','openSide','hamburger']
});
render();
$('variant').textContent=mode==='C'?'Zu Variante B wechseln':'Zu Variante C wechseln';
$('variantTag').textContent=!entryScreen?'Direkt im Katalog':mode==='C'?'Einstieg mit Partnerwahl':'Mit Einstiegsauswahl';
$('again').hidden=!entryScreen;
$('variant').hidden=!entryScreen||mode===startVariant;
window.addEventListener('hashchange',()=>location.reload());
