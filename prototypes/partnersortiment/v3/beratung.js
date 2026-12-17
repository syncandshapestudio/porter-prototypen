'use strict';
// Terminanfrage (Beratung vor Ort), übernommen aus dem B1-Klickdummy (consultation.js).
// Unverbindliche Anfrage: kein Live-Kalender, keine Buchung. Der Versand wird nur simuliert,
// Eingaben bleiben im Speicher dieses Dialogs und werden beim Schließen verworfen.
// Geöffnet wird der Dialog von app.js (Toolbar „Beratung anfragen“ und Kalender-Button der Standortkarten).

function initConsultation({ sites, siteName, findSiteIds, getActiveSite, getBuildLocation, catalogEntry = 'advice', fallbackFocus = [] }) {
  const dialog = document.getElementById('consultationDialog');
  const title = document.getElementById('consultationTitle');
  const form = document.getElementById('consultationForm');
  const body = document.getElementById('consultationBody');
  const footer = document.getElementById('consultationActions');
  const close = document.getElementById('closeConsultation');
  const discoveryTitle = 'Beratung vor Ort entdecken';
  const services = {
    vr: ['Beratung mit PORTER inkl. VR', 'Erleben Sie Ihr Zuhause in Virtual Reality.'],
    product: ['Produktberatung', 'Besprechen Sie Materialien, Ausstattung und Produkte.'],
    both: ['Beides', 'Kombinieren Sie das VR-Erlebnis mit einer Produktberatung.']
  };
  const days = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const times = ['Vormittags', 'Nachmittags', 'Flexibel'];
  const contactFields = ['name', 'email', 'phone', 'message'];
  let opener;
  let flow;

  function emptyDraft() {
    return { name: '', email: '', phone: '', message: '', days: [], time: '' };
  }

  const places = { '97421': 'Schweinfurt', '97422': 'Schweinfurt', '97424': 'Schweinfurt', '97440': 'Werneck',
    '97453': 'Schonungen', '97469': 'Gochsheim', '97447': 'Gerolzhofen', '97437': 'Haßfurt' };

  function open(anchor, siteId = null) {
    if (dialog.open || document.querySelector('dialog[open]')) return;
    opener = anchor;
    flow = {
      suggestedSite: getActiveSite(),
      buildLocation: getBuildLocation(),
      searchService: '',
      postcode: '',
      results: [],
      resultSite: null,
      draft: emptyDraft()
    };
    if (siteId !== null) selectSite(siteId, null);
    else if (flow.suggestedSite !== null) showShortcut();
    else showServices();
    dialog.showModal();
    focusStep();
  }

  function action(label, name, variant = 'outline', attributes = '') {
    return `<button type="button" class="${variant}" data-action="${name}" ${attributes}>${label}</button>`;
  }

  function submit(label) {
    return `<button type="submit" class="primary">${label}</button>`;
  }

  function show(step, heading, content, buttons = '') {
    flow.step = step;
    dialog.dataset.step = step;
    dialog.classList.toggle('partnerDetailsDialog', step === 'details');
    title.textContent = heading;
    body.innerHTML = content;
    body.scrollTop = 0;
    footer.innerHTML = buttons;
    footer.hidden = !buttons;
    close.disabled = step === 'sending';
    if (dialog.open) focusStep();
  }

  function focusStep() {
    const heading = body.querySelector('[data-step-heading]') || title;
    heading.focus({ preventScroll: true });
  }

  function trail(...items) {
    return `<div class="consultationTrail">${items.map((item, index) =>
      index === items.length - 1 ? `<strong>${item}</strong>` : `<span>${item}</span>`).join('<span aria-hidden="true">›</span>')}</div>`;
  }

  function supports(siteId, service) {
    return service === 'product' || sites[siteId].vr;
  }

  function serviceLabel(service) {
    return service === 'both' ? 'VR- und Produktberatung' : services[service][0];
  }

  function serviceOptions(keys, field, selected) {
    return keys.map(key => `
      <label class="consultationOption">
        <input class="sr" type="radio" name="${field}" value="${key}" ${selected === key ? 'checked' : ''}>
        <span><strong>${key === 'product' ? 'Nur Produktberatung' : services[key][0]}</strong><small>${services[key][1]}</small></span>
      </label>`).join('');
  }

  function showShortcut() {
    show('shortcut', discoveryTitle, `
      <p>Möchten Sie beim aktuell ausgewählten Standort oder bei einem anderen Partner einen Beratungstermin anfragen?</p>
      <p>Das ausgewählte Sortiment bleibt bei Ihrer Suche bestehen.</p>`,
      action(`Bei ${siteName(flow.suggestedSite)} anfragen`, 'useSuggestedSite', 'primary') +
      action('Anderen Partner suchen', 'services'));
  }

  function showServices() {
    show('services', discoveryTitle, `
      <div class="consultationIntro">
        <h3 tabindex="-1" data-step-heading>Wie möchten Sie beraten werden?</h3>
        <p>Ihre Auswahl hilft uns, passende Partner für Sie zu finden.</p>
      </div>
      <fieldset class="consultationGroup">
        <legend class="sr">Beratungsart</legend>
        ${serviceOptions(['vr', 'product', 'both'], 'searchService', flow.searchService)}
      </fieldset>`,
      action('Weiter', 'search', 'primary', flow.searchService ? '' : 'disabled') +
      action('Zurück', flow.suggestedSite === null ? 'close' : 'shortcut', 'partnerDetailsClose'));
  }

  function showSearch() {
    show('search', discoveryTitle, `
      <div class="consultationIntro">
        <h3 tabindex="-1" data-step-heading>Ihren Beratungspartner finden</h3>
        <p>Geben Sie die Postleitzahl Ihres gewünschten Beratungsorts ein. Wir zeigen Ihnen passende PORTER-Partner in der Nähe.</p>
      </div>
      <div class="consultationField">
        <label for="consultationPostcode">Postleitzahl <span aria-hidden="true">*</span></label>
        <input id="consultationPostcode" class="input" name="postcode" inputmode="numeric" required
          aria-describedby="consultationPostcode-help consultationPostcode-error">
        <p id="consultationPostcode-error" class="error" hidden></p>
        <small id="consultationPostcode-help">Probieren Sie 97421 Schweinfurt oder 97440 Werneck.</small>
      </div>
      <div class="consultationNotice"><h4>Beratungsort und Liefergebiet</h4>
        <p>Beratung und VR-Erlebnis können unabhängig vom Bauort stattfinden. Für eine spätere Bestellung ist das Liefergebiet des Partners maßgeblich.</p>
      </div>`, submit('Partner anzeigen') + action('Zurück', 'services', 'partnerDetailsClose'));
    form.elements.postcode.value = flow.postcode;
  }

  function submitSearch() {
    const postcode = form.elements.postcode;
    flow.postcode = postcode.value.trim();
    if (!/^[0-9]{5}$/.test(flow.postcode)) {
      fieldError(postcode, 'Geben Sie eine fünfstellige Postleitzahl ein.');
      postcode.focus();
      return;
    }
    flow.results = findSiteIds(flow.postcode).filter(id => supports(id, flow.searchService));
    flow.resultSite = null;
    showResults();
  }

  function showResults() {
    const { postcode, results, searchService, resultSite } = flow;
    const location = places[postcode] ? `${postcode} ${places[postcode]}` : postcode;
    const navigation = trail('Beratungsort', 'Partnerübersicht');
    if (!results.length) {
      show('results', discoveryTitle, `
        ${navigation}
        <div class="consultationIntro">
          <h3 tabindex="-1" data-step-heading>Keine passenden Partner gefunden</h3>
          <p>Für „${serviceLabel(searchService)}“ haben wir am Beratungsort ${location} keine Partner gefunden.</p>
        </div>`,
      action('Beratungsort ändern', 'search', 'primary') + action('Beratungsart ändern', 'services', 'partnerDetailsClose'));
      return;
    }
    show('results', discoveryTitle, `
      ${navigation}
      <div class="consultationIntro">
        <h3 tabindex="-1" data-step-heading>${location} · ${results.length} Partner gefunden</h3>
        <p class="consultationMuted">${serviceLabel(searchService)} · nach Entfernung sortiert</p>
      </div>
      <fieldset class="consultationGroup consultationResults">
        <legend class="sr">Partner für die Anfrage auswählen</legend>
        ${results.map(id => `
          <label class="consultationOption">
            <span><strong>${siteName(id)}</strong><small>${siteSummary(id)}</small></span>
            <input type="radio" name="resultSite" value="${id}" ${resultSite === id ? 'checked' : ''}>
          </label>`).join('')}
      </fieldset>
      <p class="consultationMuted">Die Partnerwahl gilt für diese Anfrage. Ihr aktives Sortiment bleibt bestehen.</p>`,
    action('Weiter', 'selectResult', 'primary', resultSite === null ? 'disabled' : '') +
    action('Zurück', 'search', 'partnerDetailsClose'));
  }

  function siteSummary(id) {
    const site = sites[id];
    return `${site.city} · ${site.distance} · ${site.vr ? 'VR-Begehung und Produktberatung' : 'Produktberatung'}`;
  }

  function selectSite(siteId, back, service = sites[siteId].vr ? 'vr' : 'product') {
    flow.siteId = siteId;
    flow.detailsBack = back;
    flow.service = service;
    showDetails();
  }

  function showDetails() {
    const { siteId, service, buildLocation, detailsBack } = flow;
    const site = sites[siteId];
    const fromSearch = detailsBack === showResults;
    const intro = site.vr && (!fromSearch || service !== 'product')
      ? 'Erleben Sie Ihr Zuhause in Virtual Reality und besprechen Sie Materialien und Produkte mit dem Partner.'
      : 'Besprechen Sie Materialien, Ausstattung und Produkte mit dem Partner.';
    const vrOption = `<label class="consultationOption">
      <input class="sr" type="radio" name="service" value="vr" ${service === 'vr' ? 'checked' : ''}>
      <span><strong>Beratung mit PORTER inkl. VR</strong><small>Ihr Zuhause in Virtual Reality erleben.</small></span>
    </label>`;
    const productCopy = '<span><strong>Nur Produktberatung</strong><small>Materialien und Ausstattung besprechen.</small></span>';
    const productOption = `<label class="consultationOption">
      <input class="sr" type="radio" name="service" value="product" ${service === 'product' ? 'checked' : ''}>
      ${productCopy}
    </label>`;

    show('details', 'Partnerdetails', `
      ${fromSearch ? trail('Beratungsort', 'Partnerübersicht', 'Partnerdetails') : ''}
      <div class="partnerDetailsIntro">
        <h3>${siteName(siteId)}</h3>
        <p>${siteSummary(siteId)}</p>
      </div>
      <div class="partnerDetailsImages" aria-hidden="true">
        <div><img src="assets/partner-bildplatzhalter.png" alt=""></div>
        <div><img src="assets/partner-bildplatzhalter.png" alt=""></div>
      </div>
      <p>${intro}</p>
      ${fromSearch
        ? `<div class="consultationNotice">
            <h4>So geht es weiter</h4>
            <p>Sie fragen ${serviceLabel(service)} an. Der Partner stimmt den Termin persönlich mit Ihnen ab.</p>
          </div>`
        : site.vr
        ? `<fieldset class="consultationGroup"><legend class="sr">Beratungsart auswählen</legend>${vrOption}${productOption}</fieldset>`
        : `<div class="consultationOption partnerDetailsSelected">${productCopy}</div>`}
      <p class="partnerDetailsLocation"></p>
      <div class="partnerDetailsContact">
        <h4>Kontaktdaten des Partners <small>(Beispieldaten)</small></h4>
        <ul>
          <li><span><img src="assets/partner-adresse.svg" alt=""></span>Musterstraße 44 · ${site.city}</li>
          <li><span><img src="assets/partner-telefon.svg" alt=""></span>+49 9721 …</li>
          <li><span><img src="assets/partner-email.svg" alt=""></span>beratung@partner.example</li>
        </ul>
      </div>`, action('Termin anfragen', 'contact', 'primary') +
      action(detailsBack ? 'Zurück' : 'Schließen', 'detailsBack', 'partnerDetailsClose'));

    const delivery = findSiteIds(buildLocation).includes(siteId)
      ? 'wird in der Demo beliefert' : 'Lieferung offen';
    body.querySelector('.partnerDetailsLocation').textContent = buildLocation
      ? `Bauort: ${buildLocation} · ${delivery}` : 'Bauort noch offen';
  }

  function requestContext(step, heading) {
    const path = flow.detailsBack === showResults
      ? ['Beratungsort', 'Partnerübersicht', 'Partnerdetails', 'Terminanfrage']
      : ['Partnerdetails', 'Terminanfrage'];
    return `
      ${trail(...path)}
      <div class="consultationIntro">
        <h3 class="consultationRequestTitle">Terminanfrage stellen</h3>
        <p class="consultationMuted">${siteName(flow.siteId)} · ${serviceLabel(flow.service)}</p>
      </div>
      <ol class="consultationProgress" aria-label="Fortschritt">
        ${['Kontaktdaten', 'Terminwünsche', 'Prüfen und senden'].map((label, index) => `
          <li ${index + 1 === step ? 'aria-current="step"' : ''}>
            <span aria-hidden="true">${index + 1}</span><span class="sr">${label}</span>
          </li>`).join('')}
      </ol>
      <h4 class="consultationStepTitle" tabindex="-1" data-step-heading>${heading}</h4>`;
  }

  function showContact() {
    show('contact', discoveryTitle, `
      ${requestContext(1, 'Kontaktdaten')}
      <p class="consultationMuted consultationDemo">Verwenden Sie für die Demo Beispieldaten. Der Versand wird simuliert.</p>
      <div class="consultationField">
        <label for="consultationName">Name <span aria-hidden="true">*</span></label>
        <input id="consultationName" class="input" name="name" required maxlength="120" placeholder="Ihr vollständiger Name"
          aria-describedby="consultationName-error">
        <p id="consultationName-error" class="error" hidden></p>
      </div>
      <div class="consultationField">
        <label for="consultationPhone">Telefonnummer <span>(optional)</span></label>
        <input id="consultationPhone" class="input" name="phone" type="tel" maxlength="50" placeholder="+49 …">
      </div>
      <div class="consultationField">
        <label for="consultationEmail">E-Mail-Adresse <span aria-hidden="true">*</span></label>
        <input id="consultationEmail" class="input" name="email" type="email" required maxlength="254" placeholder="name@beispiel.de"
          aria-describedby="consultationEmail-error">
        <p id="consultationEmail-error" class="error" hidden></p>
      </div>
      <div class="consultationField">
        <label for="consultationMessage">Nachricht <span>(optional)</span></label>
        <textarea id="consultationMessage" class="input" name="message" rows="3" maxlength="2000"></textarea>
      </div>`, submit('Weiter') + action('Zurück zu den Partnerdetails', 'details', 'partnerDetailsClose'));
    for (const key of contactFields) form.elements[key].value = flow.draft[key];
  }

  function fieldError(field, message) {
    const error = document.getElementById(field.id + '-error');
    if (!error) return;
    error.textContent = message;
    error.hidden = !message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }

  function submitContact() {
    for (const key of contactFields) flow.draft[key] = form.elements[key].value;
    const name = form.elements.name;
    const email = form.elements.email;
    const nameError = name.value.trim() ? '' : 'Geben Sie Ihren Namen ein.';
    const emailError = email.validity.valid ? '' : 'Geben Sie eine gültige E-Mail-Adresse ein.';
    fieldError(name, nameError);
    fieldError(email, emailError);
    const firstError = form.querySelector('[aria-invalid="true"]');
    if (firstError) firstError.focus();
    else showTiming();
  }

  function showTiming() {
    show('timing', discoveryTitle, `
      ${requestContext(2, 'Terminwünsche')}
      <fieldset class="consultationGroup">
        <legend>Bevorzugte Wochentage <small>(optional)</small></legend>
        <div class="consultationChips">
          ${days.map(day => `<label><input type="checkbox" name="days" value="${day}"
            ${flow.draft.days.includes(day) ? 'checked' : ''} aria-label="${day}"><span>${day.slice(0, 2)}</span></label>`).join('')}
        </div>
      </fieldset>
      <fieldset class="consultationGroup">
        <legend>Bevorzugte Tageszeit <small>(optional)</small></legend>
        <div class="consultationChips">
          ${times.map(time => `<label><input type="radio" name="time" value="${time}"
            ${flow.draft.time === time ? 'checked' : ''}><span>${time}</span></label>`).join('')}
        </div>
      </fieldset>
      <div class="consultationNotice consultationNoticeWithIcon">
        <img src="${assets.info}" alt="">
        <div><h4>Terminabstimmung</h4>
          <p>Ihre Angaben sind Terminwünsche. Den konkreten Termin stimmen Sie persönlich mit dem Partner ab.</p>
        </div>
      </div>`,
    submit('Anfrage prüfen') + action('Zurück', 'contact', 'partnerDetailsClose'));
  }

  function showReview() {
    show('review', discoveryTitle, `
      ${requestContext(3, 'Prüfen und senden')}
      <p class="consultationMuted">Sie können Ihre Angaben vor dem Senden anpassen.</p>
      <dl class="consultationSummary"></dl>
      <div class="consultationNotice consultationNoticeWarning consultationNoticeWithIcon">
        <img src="assets/beratung-warnung.svg" alt="">
        <div><h4>Produktverfügbarkeit</h4>
          <p>Das Angebot vor Ort kann vom PORTER-Katalog abweichen. Klären Sie die Verfügbarkeit wichtiger Produkte vor Ihrem Besuch direkt mit dem Partner.</p>
        </div>
      </div>
      <details class="consultationTest">
        <summary>Demo-Einstellungen</summary>
        <label class="check"><input type="checkbox" name="simulateError"> Versandfehler beim ersten Versuch simulieren</label>
      </details>`, submit('Versand simulieren') + action('Zurück', 'timing', 'partnerDetailsClose'));

    const draft = flow.draft;
    const wishes = [...draft.days, draft.time].filter(Boolean).join(' · ');
    const summary = [
      ['Empfänger', siteName(flow.siteId)],
      ['Beratungsart', serviceLabel(flow.service)],
      ['Terminwünsche', wishes || 'Keine Präferenz'],
      ['Name', draft.name],
      ['E-Mail-Adresse', draft.email],
      ['Telefonnummer', draft.phone],
      ['Nachricht', draft.message]
    ];
    const list = body.querySelector('dl');
    for (const [label, value] of summary) {
      if (!value.trim()) continue;
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = label;
      description.textContent = value.trim();
      row.append(term, description);
      list.append(row);
    }
  }

  function simulateSend(fail) {
    show('sending', 'Versand wird simuliert', `
      <p>Die Anfrage an <strong>${siteName(flow.siteId)}</strong> wird vorbereitet …</p>`);
    window.setTimeout(fail ? showError : showSuccess, 600);
  }

  function showError() {
    show('error', 'Versand fehlgeschlagen', `
      <p>Der simulierte Versand ist fehlgeschlagen. Ihre Angaben sind weiterhin vorhanden.</p>`,
    action('Angaben prüfen', 'review') + action('Erneut simulieren', 'retry', 'primary'));
  }

  function showSuccess() {
    show('success', 'Versand simuliert', `
      <p>Die Demo hat den Versand Ihrer Anfrage an <strong>${siteName(flow.siteId)}</strong> simuliert.</p>
      <p>Im regulären Ablauf meldet sich der Standort zur Terminabstimmung bei Ihnen.</p>`,
    action(opener?.id === catalogEntry ? 'Zurück zum Katalog' : 'Zurück zur Standortauswahl', 'close', 'primary'));
  }

  function leaveDraft(proceed) {
    const dirty = Object.values(flow.draft).some(value => value.length > 0);
    if (!dirty || flow.step === 'success') {
      proceed();
      return;
    }
    flow.discard = { resume: screens[flow.step], proceed };
    show('discard', 'Anfrage verwerfen?', `
      <p>Wenn Sie die Anfrage verwerfen, gehen Ihre bisherigen Eingaben verloren.</p>`,
    action('Weiter bearbeiten', 'resume') + action('Anfrage verwerfen', 'discard', 'primary'));
  }

  function requestClose() {
    if (flow.step === 'sending') return;
    if (flow.step === 'discard') flow.discard.resume();
    else leaveDraft(() => dialog.close());
  }

  const screens = {
    shortcut: showShortcut,
    services: showServices,
    search: showSearch,
    details: showDetails,
    contact: showContact,
    timing: showTiming,
    review: showReview,
    error: showError
  };
  const actions = {
    ...screens,
    useSuggestedSite() {
      selectSite(flow.suggestedSite, showShortcut);
    },
    selectResult() {
      selectSite(flow.resultSite, showResults, flow.searchService);
    },
    detailsBack() {
      if (flow.detailsBack) leaveDraft(flow.detailsBack);
      else requestClose();
    },
    resume: () => flow.discard.resume(),
    discard() {
      flow.draft = emptyDraft();
      flow.discard.proceed();
    },
    retry: () => simulateSend(false),
    close: requestClose
  };
  const submits = {
    search: submitSearch,
    contact: submitContact,
    timing: showReview,
    review: () => simulateSend(form.elements.simulateError.checked)
  };

  close.addEventListener('click', requestClose);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    requestClose();
  });
  dialog.addEventListener('close', () => {
    const visible = element => element?.isConnected && element.getClientRects().length > 0;
    const target = visible(opener) ? opener
      : fallbackFocus.map(id => document.getElementById(id)).find(visible);
    flow = undefined;
    opener = undefined;
    body.replaceChildren();
    footer.replaceChildren();
    target?.focus({ preventScroll: true });
  });
  form.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (button && !button.disabled) actions[button.dataset.action](button);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    submits[flow.step]?.();
  });
  form.addEventListener('input', ({ target }) => {
    if (flow.step === 'contact') flow.draft[target.name] = target.value;
    if (target.name === 'postcode') flow.postcode = target.value.trim();
    fieldError(target, '');
  });
  form.addEventListener('change', ({ target }) => {
    switch (target.name) {
      case 'searchService':
        flow.searchService = target.value;
        footer.querySelector('[data-action="search"]').disabled = false;
        break;
      case 'resultSite':
        flow.resultSite = Number(target.value);
        footer.querySelector('[data-action="selectResult"]').disabled = false;
        break;
      case 'service':
        flow.service = target.value;
        break;
      case 'days':
        flow.draft.days = Array.from(form.querySelectorAll('[name="days"]:checked'), input => input.value);
        break;
      case 'time':
        flow.draft.time = target.value;
        break;
    }
  });

  return { open, isOpen: () => dialog.open };
}
