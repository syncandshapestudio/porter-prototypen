'use strict';

const $ = id => document.getElementById(id);
const view = $('view');
const query = $('query');
const total = $('total');
const SITE_TITLE = 'PORTER Prototypen';

const prototypes = (window.PROTOTYPES || []).map(p => ({
  ...p,
  versions: Array.isArray(p.versions) ? p.versions : [],
})).filter(p => /^[a-z0-9-]+$/.test(p.slug || '') && p.versions.length);

const latest = p => p.versions[p.versions.length - 1];
const thumbOf = p => p.thumb || `prototypes/${p.slug}/thumb.png`;
const dateFmt = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
const fmtDate = iso => {
  const d = new Date(iso + 'T12:00:00');
  return isNaN(d) ? iso : dateFmt.format(d);
};

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(child));
  }
  return node;
}

function parseRoute() {
  const [, slug = '', version = ''] = location.hash.split('/');
  return { slug: decodeURIComponent(slug), version: decodeURIComponent(version) };
}

/* Übersicht */
function renderGallery() {
  document.body.classList.remove('in-detail');
  document.title = SITE_TITLE;
  const q = query.value.trim().toLowerCase();
  const list = prototypes
    .filter(p => !q || `${p.title} ${p.description || ''}`.toLowerCase().includes(q))
    .sort((a, b) => latest(b).date.localeCompare(latest(a).date));

  total.textContent = q
    ? `${list.length} von ${prototypes.length}`
    : `${prototypes.length} ${prototypes.length === 1 ? 'Prototyp' : 'Prototypen'}`;

  const heading = el('h1', { class: 'sr', text: 'Alle Prototypen' });
  let body;
  if (!list.length) {
    body = el('div', { class: 'empty' },
      el('p', { text: prototypes.length ? 'Keine Prototypen gefunden. Versuch einen anderen Suchbegriff.' : 'Noch keine Prototypen vorhanden. Trag den ersten in data/prototypes.js ein.' }),
      q && el('button', { class: 'btn', type: 'button', text: 'Suche zurücksetzen', onclick: () => { query.value = ''; renderGallery(); query.focus(); } }));
  } else {
    body = el('ul', { class: 'grid' }, list.map(tile));
  }
  view.replaceChildren(el('section', { class: 'gallery', 'aria-label': 'Prototypen' }, heading, body));
}

function tile(p) {
  const last = latest(p);
  const n = p.versions.length;
  const img = el('img', { src: thumbOf(p), alt: '', loading: 'lazy' });
  const thumb = el('span', { class: 'thumb' }, img);
  img.addEventListener('error', () => thumb.replaceChildren(el('span', { class: 'none', text: 'Kein Vorschaubild' })));
  const stack = el('span', { class: `stack ${n > 2 ? 's2' : n > 1 ? 's1' : ''}`.trim() }, thumb);
  return el('li', {},
    el('a', { class: 'tile', href: `#/${p.slug}` },
      stack,
      el('small', { text: `Aktualisiert ${fmtDate(last.date)}` }),
      el('h2', { text: p.title }),
      el('span', { class: 'tag', text: n === 1 ? '1 Version' : `${n} Versionen` })));
}

/* Detailansicht */
function renderDetail(slug, versionId) {
  const p = prototypes.find(x => x.slug === slug);
  document.body.classList.add('in-detail');
  if (!p) {
    document.title = SITE_TITLE;
    view.replaceChildren(el('div', { class: 'gallery' },
      el('div', { class: 'empty' },
        el('p', { text: 'Diesen Prototyp gibt es nicht.' }),
        el('a', { class: 'btn', href: '#/', text: 'Zur Übersicht' }))));
    return;
  }
  const version = p.versions.find(v => v.id === versionId) || latest(p);
  const isLatest = version === latest(p);
  const path = `prototypes/${p.slug}/${version.id}/index.html`;
  document.title = `${p.title} ${version.id} · ${SITE_TITLE}`;

  const versionList = el('ul', { class: 'versions' },
    [...p.versions].reverse().map(v =>
      el('li', {},
        el('a', { href: `#/${p.slug}/${v.id}`, 'aria-current': v === version ? 'true' : null },
          el('span', { class: 'vid' },
            el('span', { text: v.id }),
            el('span', { class: 'vdate', text: fmtDate(v.date) })),
          v.note && el('span', { class: 'vnote', text: v.note })))));

  const rail = el('aside', { class: 'rail', 'aria-label': 'Prototyp-Informationen' },
    el('a', { class: 'back', href: '#/', text: '‹ Alle Prototypen' }),
    el('div', {}, el('h1', { text: p.title }), p.description && el('p', { class: 'desc', text: p.description })),
    el('div', {}, el('h2', { text: 'Versionen' }), versionList));

  const modes = [['desktop', 'Desktop'], ['tablet', 'Tablet'], ['mobile', 'Mobil']];
  const frame = el('div', { class: 'frame' },
    el('div', { class: 'bar' }, el('span', { class: 'url', text: path })),
    el('iframe', {
      src: path,
      title: `${p.title} ${version.id}`,
      sandbox: 'allow-scripts allow-same-origin allow-forms allow-modals allow-popups allow-downloads',
    }));
  const viewport = el('div', { class: 'group viewport', role: 'group', 'aria-label': 'Ansichtsgröße' },
    modes.map(([mode, label]) => el('button', {
      class: 'btn sm', type: 'button', text: label, 'aria-pressed': mode === 'desktop' ? 'true' : 'false',
      onclick: e => {
        frame.className = `frame ${mode === 'desktop' ? '' : mode}`.trim();
        e.currentTarget.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
      },
    })));

  const stagebar = el('div', { class: 'stagebar' },
    viewport,
    isLatest && p.versions.length > 1 && el('span', { class: 'tag green', text: 'Aktuelle Version' }),
    el('span', { class: 'spacer' }),
    el('button', { class: 'btn sm', type: 'button', text: 'Link kopieren', onclick: copyLink }),
    el('a', { class: 'btn sm primary', href: path, target: '_blank', rel: 'noopener', text: 'In neuem Tab öffnen' }));

  view.replaceChildren(el('div', { class: 'detail' },
    rail,
    el('section', { class: 'stage', 'aria-label': `${p.title} ${version.id}` }, stagebar, el('div', { class: 'canvas' }, frame))));
}

async function copyLink() {
  let ok = true;
  try { await navigator.clipboard.writeText(location.href); } catch { ok = false; }
  const toast = el('div', { class: 'toast', role: 'status', text: ok ? 'Link kopiert' : 'Kopieren nicht möglich. Kopier die Adresse aus der Adressleiste.' });
  document.body.append(toast);
  setTimeout(() => toast.remove(), 2200);
}

/* Routing */
function route() {
  const { slug, version } = parseRoute();
  if (slug) renderDetail(slug, version);
  else renderGallery();
  window.scrollTo(0, 0);
}

query.addEventListener('input', () => { if (!parseRoute().slug) renderGallery(); });
window.addEventListener('hashchange', route);
route();
