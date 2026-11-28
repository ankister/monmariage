/**
 * Chambres et plan d'EXEMPLE (bâtiment fictif), insérés une seule fois quand la table des chambres est vide.
 *
 * Le vrai plan de votre lieu ne doit pas être écrit ici : importez-le dans l'admin
 * (Chambres → Plan → Importer un plan), il reste alors uniquement dans la base de données du serveur.
 *
 * Chambres : x, y, w, h = position sur le plan SVG (viewBox 1000 × 430), bed_icon = schéma de lits dessiné.
 * Plan : liste d'éléments par niveau (voir web/public/js/onsite-plan.js pour le format).
 */
'use strict';

const RDC = 'rdc';
const ETAGE = 'etage';
const PRIV = 'Salle d’eau privative (douche, lavabo)';
const SHARED = 'Sanitaires partagés à l’étage';

// [code, nom, nom court, étage, surface, capacité, lits, sanitaires, privative, lit bébé, description, x, y, w, h, icône]
const ROWS = [
  ['ex1', 'Chambre 1', 'CH. 1', RDC, '16 m²', 3, '1 lit double + 1 lit simple', PRIV, 1, 0,
    'Chambre lumineuse donnant sur le jardin.', 156, 26, 190, 148, 'double+single'],
  ['ex2', 'Chambre 2', 'CH. 2', RDC, '15 m²', 2, '1 lit double', PRIV, 1, 0,
    'Au calme, avec un grand placard.', 346, 26, 190, 148, 'double'],
  ['ex3', 'Chambre 3', 'CH. 3', RDC, '12 m²', 2, '2 lits simples', PRIV, 1, 0,
    'Idéale pour deux amis.', 646, 26, 164, 148, 'twin'],
  ['ex4', 'Chambre 4', 'CH. 4', RDC, '12 m²', 3, '1 lit double + 1 lit bébé', PRIV, 1, 1,
    'Équipée d’un lit bébé.', 810, 26, 164, 148, 'double+baby'],
  ['ex5', 'Chambre 5', 'CH. 5', RDC, '20 m²', 2, '1 lit double', PRIV, 1, 0,
    'De plain-pied, accessible en fauteuil roulant.', 226, 256, 220, 148, 'double'],
  ['ex6', 'Chambre 6', 'CH. 6', RDC, '17 m²', 3, '1 lit double + 1 lit enfant', PRIV, 1, 0,
    'Chambre familiale près du salon.', 556, 256, 210, 148, 'double+child'],
  ['ex7', 'Dortoir A', 'DORTOIR A', ETAGE, '24 m²', 5, '5 lits simples', SHARED, 0, 0,
    'Grand dortoir pour une bande d’amis.', 26, 26, 220, 148, 'dorm5'],
  ['ex8', 'Chambre 7', 'CH. 7', ETAGE, '14 m²', 3, '1 lit double + 1 lit simple', SHARED, 0, 0,
    'Sous les toits, vue dégagée.', 246, 26, 170, 148, 'double+single'],
  ['ex9', 'Chambre 8', 'CH. 8', ETAGE, '14 m²', 2, '1 lit double', SHARED, 0, 0,
    'Près des douches.', 526, 26, 170, 148, 'double'],
  ['ex10', 'Chambre 9', 'CH. 9', ETAGE, '12 m²', 2, '1 lit double', SHARED, 0, 0,
    'Petite chambre cosy.', 696, 26, 150, 148, 'double'],
  ['ex11', 'Chambre 10', 'CH. 10', ETAGE, '18 m²', 4, '2 lits doubles', SHARED, 0, 0,
    'Grande chambre pour deux couples.', 226, 256, 200, 148, 'double2'],
  ['ex12', 'Dortoir B', 'DORTOIR B', ETAGE, '22 m²', 5, '5 lits simples', SHARED, 0, 0,
    'Second dortoir, côté jardin.', 606, 256, 200, 148, 'dorm5'],
];

function defaultRooms() {
  return ROWS.map((r, i) => ({
    code: r[0], name: r[1], short_name: r[2], floor: r[3], area: r[4], capacity: r[5], beds: r[6], bath: r[7],
    private_bath: r[8], baby_bed: r[9], description: r[10], x: r[11], y: r[12], w: r[13], h: r[14], bed_icon: r[15], sort: i,
  }));
}

/* ---------- Plan d'exemple ---------- */
const zone = (kind, x, y, w, h) => ({ type: 'zone', kind, x, y, w, h });
const label = (x, y, text, style = 'plain', size = 10) => ({ type: 'label', x, y, text, style, size });
const steps = (x, w, y0, y1, gap = 12) => {
  const ys = [];
  for (let y = y0; y <= y1; y += gap) ys.push(y);
  return { type: 'steps', x, w, ys };
};
const shower = (x, y) => [{ ...zone('bath', x, y, 36, 24), front: true }, { ...label(x + 18, y + 15, 'SdE', 'bath', 7), front: true }];

function defaultLayout() {
  return {
    version: 1,
    floors: {
      rdc: [
        zone('hall', 26, 26, 130, 378), label(91, 205, 'HALL', 'strong', 11), label(91, 219, 'D’ENTRÉE', 'strong', 11),
        { type: 'entry', x: 91, y: 22, dir: 'down' },
        zone('common', 156, 174, 818, 82), label(565, 219, 'COULOIR', 'spaced'),
        zone('bath', 536, 26, 110, 148), label(591, 103, 'SANITAIRES', 'bath', 9),
        zone('stair', 156, 256, 70, 148), steps(156, 70, 280, 364), label(191, 390, 'ESCALIER', 'strong', 7),
        zone('tech', 446, 256, 110, 148), label(501, 333, 'LINGERIE', 'strong', 9),
        zone('common', 766, 256, 208, 148), label(870, 333, 'SALON', 'spaced'),
        ...shower(308, 148), ...shower(498, 148), ...shower(772, 148), ...shower(936, 148),
        ...shower(408, 378), ...shower(728, 378),
      ],
      etage: [
        zone('common', 26, 174, 948, 82), label(500, 219, 'DÉGAGEMENT', 'spaced'),
        zone('bath', 416, 26, 110, 148), label(471, 98, 'DOUCHES', 'bath', 9), label(471, 111, '& WC', 'bath', 8),
        zone('kitchen', 846, 26, 128, 148), label(910, 103, 'KITCHENETTE', 'kitchen', 9),
        zone('bath', 26, 256, 130, 148), label(91, 333, 'SANITAIRES', 'bath', 9),
        zone('stair', 156, 256, 70, 148), steps(156, 70, 280, 364), label(191, 390, 'ESCALIER', 'strong', 7),
        zone('tech', 426, 256, 180, 148), label(516, 333, 'RANGEMENT', 'strong', 9),
        zone('common', 806, 256, 168, 148), label(890, 333, 'SALLE DE JEUX', 'spaced', 9),
      ],
    },
  };
}

module.exports = { defaultRooms, defaultLayout };
