/**
 * Plan SVG des chambres sur place, partagé entre la page « Dormir sur place » et l'administration.
 * Le plan (parties communes) vient de la base de données du serveur, jamais du code : setLayout(layout).
 * Les couleurs sont gérées en CSS (classes .room, .z-*) pour suivre le thème du site.
 *
 * Format d'un niveau : liste d'éléments, dessinés dans l'ordre (front: true = par-dessus les chambres) :
 *   { type: 'zone', kind: 'common|hall|tech|bath|stair|kitchen', x, y, w, h }
 *   { type: 'label', x, y, text, style: 'plain|spaced|strong|bath|kitchen', size }
 *   { type: 'steps', x, w, ys: [y1, y2, …] }        marches d'escalier
 *   { type: 'entry', x, y, dir: 'down|up', text }   flèche d'entrée
 */
'use strict';

window.MMPlan = (() => {
  const esc = (s) => window.MM.esc(s);
  const n = (v) => Number(v) || 0;
  let layout = null;

  /* ---------- Parties communes (murs, couloirs, sanitaires…) ---------- */
  const LABEL_CLASS = {
    plain: 'z-label', spaced: 'z-label z-spaced', strong: 'z-label z-strong', bath: 'z-bathlabel', kitchen: 'z-kitchenlabel',
  };
  function element(e) {
    switch (e.type) {
      case 'zone':
        return `<rect class="z-${esc(e.kind)}" x="${n(e.x)}" y="${n(e.y)}" width="${n(e.w)}" height="${n(e.h)}"/>`;
      case 'label':
        return `<text class="${LABEL_CLASS[e.style] || 'z-label'}" x="${n(e.x)}" y="${n(e.y)}" text-anchor="middle" font-size="${n(e.size) || 10}">${esc(e.text)}</text>`;
      case 'steps':
        return `<g class="z-steps">${(e.ys || []).map((y) => `<line x1="${n(e.x)}" y1="${n(y)}" x2="${n(e.x) + n(e.w)}" y2="${n(y)}"/>`).join('')}</g>`;
      case 'entry': {
        const x = n(e.x), y = n(e.y), d = e.dir === 'up' ? -1 : 1, tip = y + 20 * d;
        return `<path class="z-arrow" d="M${x} ${y} L${x} ${tip} M${x - 5} ${tip - 6 * d} L${x} ${tip} L${x + 5} ${tip - 6 * d}"/>`
          + `<text class="z-label" x="${x}" y="${d > 0 ? y + 34 : y - 28}" text-anchor="middle" font-size="8">${esc(e.text || 'Entrée')}</text>`;
      }
      default: return '';
    }
  }
  const layer = (floor, front) => ((layout && layout.floors && layout.floors[floor]) || [])
    .filter((e) => !!e.front === front).map(element).join('');

  /** Enregistre le plan reçu de l'API (null : seules les chambres sont dessinées). */
  function setLayout(l) { layout = l && typeof l === 'object' ? l : null; }

  /* ---------- Schémas de lits façon plan d'architecte ---------- */
  function beds(r) {
    const x = r.x + 8, y = r.y + 8, right = r.x + r.w, bottom = r.y + r.h;
    const dbl = (bx, by) => `<rect x="${bx}" y="${by}" width="34" height="38" rx="2"/><rect x="${bx + 4}" y="${by + 3}" width="11" height="7" rx="1"/><rect x="${bx + 19}" y="${by + 3}" width="11" height="7" rx="1"/>`;
    const sgl = (bx, by) => `<rect x="${bx}" y="${by}" width="20" height="34" rx="2"/><rect x="${bx + 4}" y="${by + 3}" width="12" height="6" rx="1"/>`;
    const crib = (bx, by) => `<rect class="crib" x="${bx}" y="${by}" width="18" height="24" rx="2"/>`;
    let g = '';
    switch (r.bed_icon) {
      case 'dorm5': g = sgl(x, y) + sgl(x + 34, y) + sgl(x + 68, y) + sgl(x, bottom - 42) + sgl(right - 28, bottom - 42); break;
      case 'double2': g = dbl(x, y) + dbl(right - 42, bottom - 46); break;
      case 'twin': g = sgl(x, y) + sgl(right - 28, y); break;
      case 'double+single': g = dbl(x, y) + sgl(right - 28, y); break;
      case 'double+child': g = dbl(x, y) + sgl(right - 28, y).replace('<rect ', '<rect class="child" '); break;
      case 'double+baby': g = dbl(x, y) + crib(right - 26, y); break;
      default: g = dbl(x, y);
    }
    return `<g class="beds">${g}</g>`;
  }

  /**
   * Construit le SVG d'un niveau.
   * opts.selectedId : chambre mise en avant ; opts.matches(room) : false = chambre estompée (filtre)
   * opts.statusOf(room) : 'free' | 'taken' | 'off' ; opts.badge(room) : texte de la pastille
   */
  function render(floor, rooms, opts = {}) {
    const list = rooms.filter((r) => r.floor === floor);
    const roomSvg = list.map((r) => {
      const status = opts.statusOf ? opts.statusOf(r) : 'free';
      const cls = ['room', `is-${status}`];
      if (opts.selectedId === r.id) cls.push('is-selected');
      if (opts.matches && !opts.matches(r)) cls.push('is-dim');
      const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      const badge = opts.badge ? opts.badge(r) : `${r.capacity} pers.`;
      const state = status === 'free' ? 'disponible' : status === 'taken' ? 'déjà réservée' : 'non proposée';
      return `<g class="${cls.join(' ')}" data-room="${r.id}" tabindex="0" role="button"
                aria-label="${esc(r.name)}, ${r.capacity} personnes, ${state}">
        <rect class="bg" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="3"/>
        ${beds(r)}
        <text class="name" x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="12">${esc(r.short_name)}${r.pmr ? ' ♿' : ''}</text>
        <text class="area" x="${cx}" y="${cy + 20}" text-anchor="middle" font-size="9.5">${esc(r.area)}</text>
        <rect class="pill" x="${cx - 40}" y="${cy + 28}" width="80" height="18" rx="9"/>
        <text class="pill-text" x="${cx}" y="${cy + 40.5}" text-anchor="middle" font-size="9.5">${esc(badge)}</text>
      </g>`;
    }).join('');
    return `<svg class="floor-plan" viewBox="0 0 1000 430" xmlns="http://www.w3.org/2000/svg" role="group"
              aria-label="Plan ${floor === 'rdc' ? 'du rez-de-chaussée' : 'de l’étage'}">
      <rect class="z-wall" x="16" y="16" width="968" height="398" rx="4"/>
      ${layer(floor, false)}
      ${roomSvg}
      <g pointer-events="none">${layer(floor, true)}</g>
    </svg>`;
  }

  /** Clic ou Entrée/Espace sur une chambre du plan. */
  function bind(container, onPick) {
    container.addEventListener('click', (e) => {
      const g = e.target.closest('[data-room]');
      if (g) onPick(+g.dataset.room);
    });
    container.addEventListener('keydown', (e) => {
      const g = e.target.closest('[data-room]');
      if (g && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onPick(+g.dataset.room);
      }
    });
  }

  /** Formate un prix en euros (null → texte de remplacement). */
  const euro = (n, fallback = 'Tarif à venir') =>
    n === null || n === undefined ? fallback
      : new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);

  return { render, bind, euro, setLayout };
})();
