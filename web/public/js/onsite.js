/**
 * Page « Dormir sur place » : plan interactif, fiches chambres avec photos, demande de réservation.
 */
'use strict';

(() => {
  const { esc, api, loadAnalytics } = window.MM;
  const { render, bind, euro } = window.MMPlan;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const state = { rooms: [], nights: {}, stay: {}, priority: {}, onsite: {}, codeRequired: false, floor: 'rdc', filter: 'all', selectedId: null };

  const statusOf = (r) => (!r.bookable ? 'off' : r.available ? 'free' : 'taken');
  const FILTERS = {
    all: () => true,
    available: (r) => r.available,
    private_bath: (r) => r.private_bath,
    baby_bed: (r) => r.baby_bed,
    pmr: (r) => r.pmr,
    large: (r) => r.capacity >= 3,
  };
  const matches = (r) => FILTERS[state.filter](r);
  const floorLabel = (f) => (f === 'rdc' ? 'Rez-de-chaussée' : 'Étage');

  function bindText(name, value) {
    $$(`[data-bind="${name}"]`).forEach((el) => {
      el.textContent = value || '';
      if (el.tagName !== 'SPAN') el.hidden = !value;
    });
  }

  const lits = (n) => `${n} lit${n > 1 ? 's' : ''}`;
  /** Prix le plus bas affichable sur une carte (« / lit » pour un dortoir). */
  function priceHint(r) {
    if (r.price_both === null || r.price_both === undefined) return '';
    return `${euro(r.price_both)}${r.per_bed ? ' / lit' : ''} · ${state.stay.short}`;
  }
  /** Texte de disponibilité : « Disponible », « 3 lits libres », « Complet »… */
  const availText = (r, st) => (st === 'free' ? (r.per_bed ? `${lits(r.beds_free)} libre${r.beds_free > 1 ? 's' : ''}` : 'Disponible')
    : st === 'taken' ? (r.per_bed ? 'Complet' : 'Réservée') : 'Indisponible');

  /* ---------- En-tête : statistiques et formules ---------- */
  function renderHeader() {
    const bookable = state.rooms.filter((r) => r.bookable);
    const free = bookable.filter((r) => r.available);
    const beds = bookable.reduce((s, r) => s + r.capacity, 0);
    $('#onsite-stats').innerHTML = `
      <span class="stat-chip"><strong>${free.length}</strong> chambre${free.length > 1 ? 's' : ''} disponible${free.length > 1 ? 's' : ''} sur ${bookable.length}</span>
      <span class="stat-chip"><strong>${beds}</strong> couchages au total</span>`;
    const s = state.stay, p = state.priority;
    $('#nights-info').innerHTML = `
      <div class="night-card stay-card"><span aria-hidden="true">${'🌙'.repeat(Math.min(s.nights || 1, 4))}</span><div>
        <strong>Réservation pour ${esc(s.short)}</strong>
        <small>${esc(s.label)}${s.dates ? ` · ${esc(s.dates)}` : ''}</small>
        <small>Chaque réservation couvre tout le séjour.</small></div></div>
      ${p.active ? `<div class="night-card prio-card"><span aria-hidden="true">⭐</span><div>
        <strong>Priorité à la famille et aux témoins jusqu’au ${esc(p.until_label)}</strong>
        <small>Les chambres sur place leur sont réservées en priorité. Les autres invités peuvent déjà faire une demande :
          elle est inscrite sur liste d’attente. Réservations ouvertes à tous à partir du ${esc(p.open_label)}.</small></div></div>` : ''}`;
    $('#closed-banner').hidden = !!state.onsite.open;
    ['rdc', 'etage'].forEach((f) => {
      const list = state.rooms.filter((r) => r.floor === f && r.bookable);
      $(`#tab-${f}-sub`).textContent = `${list.filter((r) => r.available).length} libre(s) sur ${list.length}`;
    });
  }

  /* ---------- Plan + liste ---------- */
  function renderPlan() {
    $('#plan').innerHTML = render(state.floor, state.rooms, {
      selectedId: state.selectedId,
      matches,
      statusOf,
      badge: (r) => (statusOf(r) === 'free' ? (r.per_bed ? `${lits(r.beds_free)} libre${r.beds_free > 1 ? 's' : ''}` : `${r.capacity} pers.`)
        : statusOf(r) === 'taken' ? (r.per_bed ? 'Complet' : 'Réservée') : 'Indisponible'),
    });
  }

  function renderList() {
    const list = state.rooms.filter((r) => r.floor === state.floor && matches(r));
    $('#list-title').textContent = `${floorLabel(state.floor)} — ${list.length} chambre${list.length > 1 ? 's' : ''}`;
    $('#room-grid').innerHTML = list.map((r) => {
      const st = statusOf(r);
      const cover = r.photos[0];
      return `<button type="button" class="room-card is-${st}" data-room="${r.id}">
        <span class="rc-photo">${cover ? `<img src="${esc(cover.url)}" alt="" loading="lazy">` : '<span class="rc-placeholder" aria-hidden="true">🛏️</span>'}
          ${r.photos.length > 1 ? `<span class="rc-count">📷 ${r.photos.length}</span>` : ''}</span>
        <span class="rc-body">
          <span class="rc-top"><strong>${esc(r.name)}</strong>
            <span class="badge ${st === 'free' ? 'badge-ok' : 'badge-full'}">${esc(availText(r, st))}</span></span>
          <span class="rc-line">👥 ${r.per_bed ? `Dortoir · ${r.capacity} lits, réservables à l’unité` : `${r.capacity} pers. · ${esc(r.beds)}`}</span>
          <span class="rc-line">${r.private_bath ? '🚿 Salle d’eau privative' : '🚿 Sanitaires partagés'}${r.baby_bed ? ' · 👶 Lit bébé' : ''}</span>
          ${r.pmr ? '<span class="rc-line rc-pmr">♿ Accessible PMR</span>' : ''}
          ${priceHint(r) ? `<span class="rc-price">${esc(priceHint(r))}</span>` : ''}
        </span>
      </button>`;
    }).join('') || '<p class="muted center">Aucune chambre ne correspond à ce filtre à cet étage.</p>';
  }

  function refresh() {
    renderHeader();
    renderPlan();
    renderList();
  }

  /* ---------- Fiche chambre ---------- */
  const dialog = $('#room-dialog');

  function openRoom(id) {
    const r = state.rooms.find((x) => x.id === id);
    if (!r) return;
    state.selectedId = id;
    if (r.floor !== state.floor) setFloor(r.floor);
    else renderPlan();
    $('#rd-floor').textContent = `${floorLabel(r.floor)} · ${r.area}`;
    $('#rd-title').textContent = r.name;
    const st = statusOf(r);
    const canBook = st === 'free' && state.onsite.open;

    const gallery = r.photos.length
      ? `<div class="gallery" aria-roledescription="carrousel" aria-label="Photos de ${esc(r.name)}">
          <div class="gallery-track" id="gallery-track">
            ${r.photos.map((p, i) => `<img src="${esc(p.url)}" alt="${esc(r.name)}, photo ${i + 1} sur ${r.photos.length}" loading="${i ? 'lazy' : 'eager'}">`).join('')}
          </div>
          ${r.photos.length > 1 ? `<button type="button" class="g-nav g-prev" aria-label="Photo précédente">‹</button>
            <button type="button" class="g-nav g-next" aria-label="Photo suivante">›</button>
            <span class="g-count" id="g-count">1 / ${r.photos.length}</span>` : ''}
        </div>`
      : '<div class="gallery gallery-empty"><span aria-hidden="true">🛏️</span><small>Photos à venir</small></div>';

    const price = (key) => (r[key] === null || r[key] === undefined ? '<em>à préciser</em>' : esc(euro(r[key])));
    const max = r.per_bed ? r.beds_free : r.capacity;
    const options = Array.from({ length: Math.max(0, Math.min(20, max)) }, (_, i) => i + 1);
    const unit = r.per_bed ? ' / lit' : '';

    $('#rd-body').innerHTML = `
      ${gallery}
      <div class="rd-content">
        <ul class="rd-facts">
          <li><span aria-hidden="true">👥</span><div><small>${r.per_bed ? 'Dortoir' : 'Capacité'}</small><strong>${r.per_bed ? `${lits(r.capacity)} · ${lits(r.beds_free)} libre${r.beds_free > 1 ? 's' : ''}` : `${r.capacity} personne${r.capacity > 1 ? 's' : ''}`}</strong></div></li>
          <li><span aria-hidden="true">🛏️</span><div><small>Couchage</small><strong>${esc(r.beds)}</strong></div></li>
          <li><span aria-hidden="true">🚿</span><div><small>Sanitaires</small><strong>${esc(r.bath)}</strong></div></li>
          ${r.pmr ? '<li class="fact-pmr"><span aria-hidden="true">♿</span><div><small>Accessibilité</small><strong>Chambre accessible PMR</strong></div></li>' : ''}
        </ul>
        ${r.description ? `<p class="pre">${esc(r.description)}</p>` : ''}
        <table class="price-table">
          <caption>${r.per_bed ? 'Tarif par lit' : 'Tarif de la chambre'}</caption>
          <tr><th scope="row">${esc(state.stay.label)} <small>(${esc(state.stay.short)})</small></th><td>${price('price_both')}${r.price_both !== null ? unit : ''}</td></tr>
        </table>

        ${canBook ? `
        <form class="form rd-form" id="rd-form" novalidate>
          <h3>Réserver ${esc(r.name)}</h3>
          <div class="grid-2">
            <label class="field">Prénom<input name="first_name" autocomplete="given-name" required maxlength="80"></label>
            <label class="field">Nom<input name="last_name" autocomplete="family-name" required maxlength="80"></label>
          </div>
          <label class="field">${r.per_bed ? 'Nombre de lits' : 'Nombre de personnes'}
            <select name="persons" required>${options.map((n) => `<option value="${n}" ${n === (r.per_bed ? 1 : Math.min(2, r.capacity)) ? 'selected' : ''}>${r.per_bed ? lits(n) : `${n} personne${n > 1 ? 's' : ''}`}</option>`).join('')}</select>
          </label>
          <p class="rd-stay">🌙 Vous réservez pour <strong>${esc(state.stay.short)}</strong> : ${esc(state.stay.label.toLowerCase())}${state.stay.dates ? ` (${esc(state.stay.dates)})` : ''}.</p>
          ${state.priority.active ? `<p class="rd-prio">⭐ Jusqu’au ${esc(state.priority.until_label)}, les chambres sont réservées en priorité à la famille et aux témoins.
            Si vous n’en faites pas partie, votre demande sera inscrite sur liste d’attente.</p>` : ''}
          ${r.per_bed ? '<p class="rd-total" id="rd-total" aria-live="polite" hidden></p>' : ''}
          <div class="grid-2">
            <label class="field">E-mail<input name="email" type="email" autocomplete="email" required maxlength="200"></label>
            <label class="field">Téléphone <small class="opt">(facultatif)</small><input name="phone" type="tel" autocomplete="tel" maxlength="40"></label>
          </div>
          <label class="field">Message <small class="opt">(facultatif)</small><textarea name="message" rows="2" maxlength="2000"></textarea></label>
          ${state.codeRequired ? `<label class="field">Code d'invitation<input name="code" required autocomplete="off" maxlength="100" placeholder="Indiqué sur votre faire-part"></label>` : ''}
          <div class="field captcha">
            <span class="captcha-title">Vérification anti-robot</span>
            <div class="captcha-row">
              <label class="captcha-q" for="rd-captcha-answer" id="rd-captcha-question">Chargement…</label>
              <input id="rd-captcha-answer" name="captcha_answer" inputmode="numeric" autocomplete="off" required maxlength="3" aria-describedby="rd-captcha-question">
              <button type="button" class="captcha-new" id="rd-captcha-new" aria-label="Autre question">↻</button>
            </div>
            <input type="hidden" name="captcha_token">
          </div>
          <div class="hp" aria-hidden="true"><label>Site web <input name="website" tabindex="-1" autocomplete="off"></label></div>
          <button class="btn btn-primary" type="submit">Envoyer ma demande</button>
          <p class="form-status" role="status" aria-live="polite"></p>
          ${state.onsite.note ? `<p class="muted small pre">${esc(state.onsite.note)}</p>` : ''}
        </form>`
        : `<p class="rd-unavailable">${st === 'taken' ? (r.per_bed ? 'Tous les lits de ce dortoir sont réservés.' : 'Cette chambre est déjà réservée.') : st === 'off' ? 'Cette chambre n’est pas proposée à la réservation.' : 'Les réservations en ligne sont closes.'}</p>
           <button type="button" class="btn btn-ghost" id="rd-other">Voir les autres chambres</button>`}
      </div>`;

    setupGallery();
    const form = $('#rd-form');
    if (form) setupForm(form, r);
    $('#rd-other')?.addEventListener('click', () => {
      dialog.close();
      setFilter('available');
    });
    if (!dialog.open) dialog.showModal();
    $('#rd-body').scrollTop = 0;
  }

  function setupGallery() {
    const track = $('#gallery-track');
    if (!track) return;
    const count = $('#g-count');
    const n = track.children.length;
    const index = () => Math.round(track.scrollLeft / track.clientWidth);
    const go = (i) => track.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * track.clientWidth, behavior: 'smooth' });
    $('.g-prev')?.addEventListener('click', () => go(index() - 1));
    $('.g-next')?.addEventListener('click', () => go(index() + 1));
    track.addEventListener('scroll', () => { if (count) count.textContent = `${index() + 1} / ${n}`; }, { passive: true });
  }

  /** Captcha maison (même question de calcul que le formulaire de réponse). */
  async function loadCaptcha(form) {
    const q = $('#rd-captcha-question', form);
    try {
      const c = await api('/captcha');
      q.textContent = c.question;
      form.elements.captcha_token.value = c.token;
      form.elements.captcha_answer.value = '';
    } catch {
      q.textContent = 'Question indisponible, réessayez.';
    }
  }

  function setupForm(form, room) {
    const status = $('.form-status', form);
    loadCaptcha(form);
    $('#rd-captcha-new', form).addEventListener('click', () => loadCaptcha(form));
    // Dortoir : total = prix du lit × nombre de lits
    const total = $('#rd-total', form);
    if (total) {
      const upd = () => {
        const n = +form.elements.persons.value;
        const p = room.price_both;
        total.hidden = p === null || p === undefined;
        if (!total.hidden) total.textContent = `Total : ${euro(p * n)} (${lits(n)} × ${euro(p)})`;
      };
      form.addEventListener('change', upd);
      upd();
    }
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.className = 'form-status';
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const data = Object.fromEntries(new FormData(form).entries());
      data.room_id = room.id;
      const btn = $('button[type=submit]', form);
      btn.disabled = true;
      status.textContent = 'Envoi en cours…';
      try {
        const res = await api('/room-bookings', { method: 'POST', body: data });
        form.innerHTML = `<div class="rd-success ${res.waitlist ? 'is-waitlist' : ''}"><span aria-hidden="true">${res.waitlist ? '⏳' : '✓'}</span><p>${esc(res.message)}</p>
          ${state.onsite.note && !res.waitlist ? `<p class="muted small pre">${esc(state.onsite.note)}</p>` : ''}
          <button type="button" class="btn btn-primary" id="rd-done">Fermer</button></div>`;
        $('#rd-done').addEventListener('click', () => dialog.close());
        await load(); // met à jour les disponibilités
      } catch (err) {
        status.textContent = err.message;
        status.classList.add('error');
        loadCaptcha(form); // chaque question ne sert qu'une fois
        if (err.status === 409) await load();
      } finally {
        btn.disabled = false;
      }
    });
  }

  dialog.addEventListener('close', () => {
    state.selectedId = null;
    renderPlan();
  });
  $('#rd-close').addEventListener('click', () => dialog.close());
  // Clic sur le fond assombri : fermeture
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

  /* ---------- Contrôles ---------- */
  function setFloor(f) {
    state.floor = f;
    $$('.floor-tabs [data-floor]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.floor === f)));
    renderPlan();
    renderList();
  }
  function setFilter(f) {
    state.filter = f;
    $$('.filter-chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === f)));
    renderPlan();
    renderList();
  }
  $$('.floor-tabs [data-floor]').forEach((b) => b.addEventListener('click', () => setFloor(b.dataset.floor)));
  $$('.filter-chip').forEach((b) => b.addEventListener('click', () => setFilter(b.dataset.filter)));
  bind($('#plan'), openRoom);
  $('#room-grid').addEventListener('click', (e) => {
    const card = e.target.closest('[data-room]');
    if (card) openRoom(+card.dataset.room);
  });

  /* ---------- Chargement ---------- */
  async function load() {
    const data = await api('/rooms');
    state.rooms = data.rooms;
    window.MMPlan.setLayout(data.layout);
    $(".filter-chip[data-filter=pmr]").hidden = !state.rooms.some((r) => r.pmr); // filtre affiché s’il existe une chambre PMR
    state.nights = data.nights;
    state.stay = data.stay || {};
    state.priority = data.priority || {};
    state.onsite = data.onsite;
    state.codeRequired = data.code_required;
    refresh();
  }

  async function init() {
    try {
      const [site] = await Promise.all([api('/content'), load()]);
      loadAnalytics();
      bindText('couple', site.content.couple);
      document.title = `Dormir sur place — Mariage ${site.content.couple}`;
      bindText('venue', state.onsite.venue);
      bindText('intro', state.onsite.intro);
      bindText('note', state.onsite.note);
      // Lien direct vers une chambre : /dormir-sur-place/#ch7
      const code = location.hash.slice(1);
      const target = state.rooms.find((r) => r.code === code);
      if (target) openRoom(target.id);
    } catch (err) {
      document.body.insertAdjacentHTML('afterbegin', `<p class="load-error">Impossible de charger les chambres (${esc(err.message)}).</p>`);
    }
  }
  document.addEventListener('DOMContentLoaded', init);
})();
