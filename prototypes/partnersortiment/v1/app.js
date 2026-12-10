'use strict';

const $ = id => document.getElementById(id);
const sites = [
  {
    "name": "TWG",
    "city": "Schweinfurt",
    "distance": "4 km",
    "items": [
      0,
      1,
      3,
      8,
      9,
      10
    ]
  },
  {
    "name": "TWG",
    "city": "Werneck",
    "distance": "12 km",
    "items": [
      2,
      4,
      5,
      12,
      13
    ]
  },
  {
    "name": "TWG",
    "city": "Gochsheim",
    "distance": "15 km",
    "items": [
      6,
      7,
      9,
      11,
      14
    ]
  },
  {
    "name": "PRÜM",
    "city": "Schonungen",
    "distance": "18 km",
    "items": [
      10,
      11,
      15,
      16
    ]
  },
  {
    "name": "PRÜM",
    "city": "Gerolzhofen",
    "distance": "29 km",
    "items": [
      11,
      14,
      16,
      17
    ]
  },
  {
    "name": "GHZ",
    "city": "Haßfurt",
    "distance": "35 km",
    "items": [
      1,
      5,
      8,
      12,
      13,
      17
    ]
  }
];
const storageKey = 'porter-partnerfreischaltung-v1';
function readState() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
  const favorites = Array.isArray(saved.favorites) ? saved.favorites : [];
  return {
    assortmentRevision: 2,
    partner: saved.assortmentRevision === 2 && Number.isInteger(saved.partner) && sites[saved.partner] ? saved.partner : null,
    favorites: [...new Set(favorites.filter(i => Number.isInteger(i) && products[i]))],
    skipPartnerConfirmation: saved.skipPartnerConfirmation === true
  };
}
let state = readState();
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
}

let view = 'catalog';
let category = 'Böden';
let dialogOpener;
const dialog = $('dialog');
const sidebar = $('sidebar');

function siteName(id) {
  return sites[id].name + ' ' + sites[id].city;
}

function carried(product, index) {
  if (state.partner === null) return true;
  return sites[state.partner].items.includes(index);
}

function productInContext(product, index) {
  if (state.partner === null || !carried(product, index)) return product;
  const brand = sites[state.partner].name;
  return { ...product, brand, price: product.partnerPrice || product.price };
}

const brandImages = {
  PORTER: 'por/porter.svg',
  TWG: 'por/twg.png',
  'PRÜM': 'https://images.nuernbergmesse.de/files/09cf065f-5c4e-6803-4c29-c553f5c6040c.png'
};
function drawBrand(element, brand) {
  element.dataset.brand = brand;
  element.textContent = brand;
  if (!brandImages[brand]) return;
  const img = document.createElement('img');
  img.alt = '';
  img.onload = () => { if (element.dataset.brand === brand) element.replaceChildren(img); };
  img.src = brandImages[brand];
}
let loadingTimer;
function loadCatalog() {
  clearTimeout(loadingTimer);
  const site = sites[state.partner];
  const loader = $('catalogLoader');
  loader.hidden = !site;
  if (!site) return;
  drawBrand($('loadBrand'),site.name);
  $('loadName').textContent = 'Sortiment für ' + siteName(state.partner) + ' wird geladen …';
  loadingTimer = setTimeout(() => { loader.hidden = true; }, 2000);
}

function buildCards() {
  $('siteCards').innerHTML = sites.map((site, i) => `
    <article class="card">
      <label class="sitePick">
        <input type="radio" name="projectSite" value="${i}" aria-labelledby="siteName-${i}">
        <strong id="siteName-${i}">${siteName(i)}</strong>
        <span class="siteLocation">${site.distance}</span>
      </label>
      <div class="siteService">
        <span class="serviceType">VR-Bemusterung</span>
        <button class="siteInfo" type="button" data-detail="${i}" aria-label="Informationen zur VR-Bemusterung bei ${siteName(i)}">
          <img src="por/calendar-month.svg" alt="">
        </button>
      </div>
    </article>`).join('');
}

function syncRadios() {
  for (const radio of $('siteCards').querySelectorAll('input')) {
    radio.checked = Number(radio.value) === state.partner;
  }
}

function renderContext() {
  const base = state.partner === null;
  const name = base ? 'Standort auswählen' : siteName(state.partner);
  $('hintTitle').textContent = base ? 'Grundsortiment' : name;
  $('hint').dataset.brand = base ? '' : sites[state.partner].name;
  drawBrand($('bannerBrand'), base ? 'PORTER' : sites[state.partner].name);
  $('hintText').textContent = base
    ? 'Durchsuchen Sie alle PORTER-Produkte oder wählen Sie einen Standort.'
    : 'Sie sehen die Produktkategorien und Artikel dieses Standorts.';
  $('hint').hidden = view !== 'catalog';
  $('contextLabel').textContent = name;
  $('contextTooltip').textContent = name;
  $('openSide').setAttribute('aria-label', base ? name : name + ' – Standortauswahl ' + (sidebar.hidden ? 'öffnen' : 'schließen'));
  $('openSide').setAttribute('aria-expanded', String(!sidebar.hidden));
  $('siteActions').hidden = base;
  syncRadios();
}

function setSidebar(open) {
  sidebar.hidden = !open;
  $('shell').classList.toggle('closed', !open);
  renderContext();
  (open ? $('closeSide') : $('openSide')).focus();
}

const initialUrl = new URL(location.href);
if (initialUrl.searchParams.has('variante')) {
  initialUrl.searchParams.set('variante', 'b1');
  history.replaceState(null, '', initialUrl);
}

const filterOptions = {
  Hersteller: [],
  Material: ['Eiche', 'Nussbaum', 'Kiefer'],
  Preis: ['Unter 80 €', 'Ab 80 €'],
  Sortierung: ['Preis aufsteigend', 'Preis absteigend']
};
function optionList(values) {
  return values.map(value => '<option>' + value + '</option>').join('');
}
$('filters').innerHTML = Object.entries(filterOptions).map(([label, values]) =>
  '<select aria-label="' + label + '" id="sel' + label + '"><option value="">' + label + '</option>' + optionList(values) + '</select>'
).join('');

function syncBrandFilter(items) {
  const select = $('selHersteller');
  const previous = select.value;
  const brands = [...new Set(items.map(item => item.product.brand))];
  select.innerHTML = '<option value="">Hersteller</option>' + optionList(brands);
  if (brands.includes(previous)) select.value = previous;
}

function clearFilters() {
  $('query').value = '';
  for (const select of $('filters').querySelectorAll('select')) select.selectedIndex = 0;
}

function productCard(item) {
  const { product, index } = item;
  const favorite = state.favorites.includes(index);
  const favoriteButton = view === 'sampling' ? '' : `
    <button class="favorite" data-fav="${index}" aria-pressed="${favorite}" aria-label="Favorit: ${product.name}">
      ${favorite ? '♥' : '♡'}
    </button>`;
  const note = view === 'favorites' && !carried(products[index], index)
    ? '<p class="favoriteNote">Am Standort nicht geführt</p>' : '';
  return `<article class="product">
    <div class="thumb"><img alt="${product.name}" src="${product.image}">${favoriteButton}</div>
    <small>${product.brand}</small><h3>${product.name}</h3><span class="sku">Prod.-Nr.: ${product.sku}</span>
    <div class="price">${product.price} <span>/ ${product.unit || 'm²'}</span><img alt="" src="por/imgEcoIconWFh1.png"></div>${note}
  </article>`;
}

function renderProducts() {
  const catalog = view === 'catalog';
  const sampling = view === 'sampling';
  const items = products.map((product, index) => ({ product: productInContext(product, index), index }))
    .filter(({ index }) => catalog ? carried(products[index], index) : state.favorites.includes(index));
  const available = [...new Set(items.map(({product}) => product.category || 'Böden'))];
  if (catalog && !available.includes(category)) category = available[0];
  syncBrandFilter(items);
  const query = $('query').value.trim().toLocaleLowerCase('de');
  const brand = $('selHersteller').value;
  const material = $('selMaterial').value;
  const priceFilter = $('selPreis').value;
  const sorting = $('selSortierung').value;
  function amount(text) { return parseFloat(text.replace(',', '.')); }
  const visible = items.filter(({ product, index }) => {
    if (sampling) return true;
    const price = amount(product.price);
    return ((!catalog && view !== 'favorites') || !category || category === (product.category || 'Böden')) &&
      (!brand || product.brand === brand) &&
      (!material || products[index].name.includes(material)) &&
      (!priceFilter || (priceFilter === 'Unter 80 €' ? price < 80 : price >= 80)) &&
      (!query || (product.name + ' ' + product.brand + ' ' + product.sku).toLocaleLowerCase('de').includes(query));
  });
  if (sorting && !sampling) {
    visible.sort((a, b) => (sorting === 'Preis aufsteigend' ? 1 : -1) * (amount(a.product.price) - amount(b.product.price)));
  }

  $('heading').textContent = catalog ? category : sampling ? 'Favoriten für die Bemusterung' : 'Favoriten';
  $('heading').classList.toggle('sr', catalog);
  $('count').textContent = state.favorites.length;
  $('filters').hidden = sampling;
  $('query').closest('label').hidden = sampling;
  (sampling ? $('catalogTab') : $('samplingTab')).removeAttribute('aria-current');
  (sampling ? $('samplingTab') : $('catalogTab')).setAttribute('aria-current', 'page');
  $('favs').classList.toggle('active', view === 'favorites');
  $('categories').innerHTML = available.map(name =>
    '<button class="' + (category === name ? 'active' : '') + '" data-category="' + name + '">' + name + '</button>'
  ).join('');

  if (visible.length) {
    $('products').innerHTML = visible.map(productCard).join('');
    return;
  }
  let message = 'Keine passenden Produkte gefunden.';
  let action = '<button id="resetList">Filter zurücksetzen</button>';
  if (!catalog && !items.length) {
    message = sampling ? 'Markieren Sie Produkte im Katalog als Favoriten für Ihre Bemusterung.' : 'Sie haben noch keine Favoriten.';
    action = '<button id="allProducts">Zum Katalog</button>';

  }
  $('products').innerHTML = '<div class="emptyProducts"><p>' + message + '</p>' + action + '</div>';
}

function showView(next, nextCategory = category) {
  view = next;
  renderContext();
  category = nextCategory;
  clearFilters();
  renderProducts();
}

function dialogButton(label, action, primary = false) {
  const button = document.createElement('button');
  button.textContent = label;
  if (primary) button.className = 'primary';
  button.onclick = action;
  $('actions').append(button);
}

function openDialog(title, body) {
  dialogOpener = document.activeElement;
  $('dialogTitle').textContent = title;
  $('dialogBody').innerHTML = body;
  $('actions').replaceChildren();
  dialog.showModal();
}
dialog.addEventListener('close', () => {
  const fallback = sidebar.hidden ? $('openSide') : $('closeSide');
  const target = dialogOpener?.getClientRects().length ? dialogOpener : fallback;
  target.focus();
});
$('closeDialog').onclick = () => dialog.close();

function applySite(next) {
  state.partner = next;
  clearFilters();
  loadCatalog();
  save();
  renderContext();
  if (next === null && !dialog.open) $('closeSide').focus();
  renderProducts();
  $('status').textContent = next === null ? 'Grundsortiment geöffnet.' : 'Partnersortiment von ' + siteName(next) + ' geöffnet.';
}

function requestSite(next) {
  const previous = state.partner;
  if (next === previous) return;
  if (previous === null || state.skipPartnerConfirmation) {
    applySite(next);
    return;
  }
  syncRadios();
  const removing = next === null;
  const message = removing
    ? 'Wenn Sie die Auswahl von ' + siteName(previous) + ' aufheben, sehen Sie wieder das Grundsortiment.'
    : 'Sie wechseln von ' + siteName(previous) + ' zu ' + siteName(next) + '. Im Katalog sehen Sie dann das Sortiment dieses Standorts.';
  openDialog(removing ? 'Standortauswahl aufheben?' : 'Standort wechseln?',
    '<p>' + message + ' Ihre Favoriten bleiben erhalten.</p>' +
    '<label class="check"><input type="checkbox" id="skipConfirmation"> Beim Wechseln oder Aufheben nicht mehr fragen</label>');
  dialogButton('Abbrechen', () => dialog.close());
  dialogButton(removing ? 'Auswahl aufheben' : 'Standort wechseln', () => {
    state.skipPartnerConfirmation = $('skipConfirmation').checked;
    applySite(next);
    dialog.close();
  }, true);
}

$('siteList').addEventListener('change', event => {
  if (event.target.name === 'projectSite') requestSite(Number(event.target.value));
});
$('siteCards').addEventListener('click', event => {
  const button = event.target.closest('[data-detail]');
  if (!button) return;
  const id = Number(button.dataset.detail);
  openDialog('VR-Bemusterung', '<p><strong>' + siteName(id) + '</strong></p><p>Dieser Standort bietet eine Bemusterung in VR an.</p>');
  dialogButton('Schließen', () => dialog.close());
});
$('bauort').addEventListener('input', () => {
  $('siteList').hidden = true;
  $('noSites').hidden = true;
  $('missingLocation').hidden = Boolean($('bauort').value.trim());
});
$('find').addEventListener('submit', event => {
  event.preventDefault();
  $('missingLocation').hidden = true;
  const query = $('bauort').value.trim();
  const matches = /schweinfurt|97421/i.test(query) ? sites.map((_, i) => i)
    : /werneck|97440/i.test(query) ? [0,1,3] : [];
  Array.from($('siteCards').children).forEach((card, i) => { card.hidden = !matches.includes(i); });
  const found = matches.length > 0;
  $('siteList').hidden = !found;
  $('noSites').hidden = found;
  $('status').textContent = found ? matches.length + ' Partnerstandorte gefunden.' : 'Kein Partnerstandort gefunden.';
});
$('exampleLocation').onclick = () => {
  $('bauort').value = '97421 Schweinfurt';
  $('find').requestSubmit();
  $('bauort').focus();
};
$('openSide').onclick = () => setSidebar(sidebar.hidden);
$('closeSide').onclick = () => setSidebar(false);
$('removePartner').onclick = () => requestSite(null);

$('filters').addEventListener('change', renderProducts);
$('query').addEventListener('input', renderProducts);
$('catalogTab').onclick = () => showView('catalog');
$('samplingTab').onclick = () => showView('sampling');
$('favs').onclick = () => showView('favorites', null);
$('all').onclick = () => showView('catalog', 'Böden');
$('categories').addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (button) showView(view === 'sampling' ? 'favorites' : view, button.dataset.category);
});
$('products').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'allProducts') return showView('catalog', 'Böden');
  if (button.id === 'resetList') {
    clearFilters();
    renderProducts();
    return;
  }
  if (button.dataset.fav === undefined) return;
  const index = Number(button.dataset.fav);
  if (state.favorites.includes(index)) state.favorites = state.favorites.filter(i => i !== index);
  else state.favorites.push(index);
  save();
  renderProducts();
  ($('products').querySelector('[data-fav="' + index + '"]') || $('products').querySelector('button') || $('favs')).focus();
});

window.addEventListener('storage', event => {
  if (event.key !== storageKey && event.key !== null) return;
  const previous = state.partner;
  state = readState();
  if (previous !== state.partner) { clearFilters(); loadCatalog(); }
  if (previous !== state.partner && dialog.open && $('skipConfirmation')) dialog.close();
  renderContext();
  renderProducts();
});

buildCards();
renderContext();
renderProducts();
