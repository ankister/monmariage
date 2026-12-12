/**
 * Temps de trajet en voiture depuis la salle de réception jusqu'à chaque gîte (retour après la soirée).
 *
 * Calculé par le serveur avec OSRM (calculateur d'itinéraires libre, données OpenStreetMap),
 * puis gardé en base : un nouveau calcul n'a lieu que si la position du gîte ou de la salle change.
 * Le service utilisé se règle avec la variable ROUTING_URL (par défaut le serveur de démonstration OSRM).
 * Seules les coordonnées des deux points sont envoyées. Un temps saisi à la main dans l'admin est prioritaire.
 */
'use strict';

const { db } = require('./db');

const ROUTING_URL = (process.env.ROUTING_URL || 'https://router.project-osrm.org').replace(/\/+$/, '');
const RETRY_MS = 30 * 60_000; // nouvel essai après un échec (service injoignable…)
let running = false;
let again = false;
let retryTimer = null;
let lastWarn = 0;

/** Salle de réception : le premier lieu de type « salle » placé sur la carte. */
function venue() {
  return db.prepare(`SELECT lat, lng FROM places WHERE kind = 'salle' AND lat IS NOT NULL AND lng IS NOT NULL
                     ORDER BY sort, id LIMIT 1`).get() || null;
}

const keyOf = (g, v) => `${v.lat.toFixed(5)},${v.lng.toFixed(5)}>${g.lat.toFixed(5)},${g.lng.toFixed(5)}`;

async function route(from, to) {
  const url = `${ROUTING_URL}/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=false&alternatives=false`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'monmariage (site de mariage auto-hébergé)' },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const r = data.routes?.[0];
  if (data.code !== 'Ok' || !r) throw new Error(data.code || 'aucun itinéraire');
  return { seconds: Math.round(r.duration), meters: Math.round(r.distance) };
}

/** Recalcule les trajets manquants ou périmés (en arrière-plan, un appel par seconde au plus). */
async function refreshDriveTimes() {
  if (running) { again = true; return; }
  running = true;
  let failed = false;
  try {
    const v = venue();
    const gites = db.prepare('SELECT id, lat, lng, drive_key FROM gites').all();
    const clear = db.prepare('UPDATE gites SET drive_seconds = NULL, drive_meters = NULL, drive_key = NULL WHERE id = ?');
    const save = db.prepare('UPDATE gites SET drive_seconds = ?, drive_meters = ?, drive_key = ? WHERE id = ?');
    for (const g of gites) {
      if (!v || g.lat == null || g.lng == null) {
        if (g.drive_key) clear.run(g.id);
        continue;
      }
      const key = keyOf(g, v);
      if (g.drive_key === key) continue;
      try {
        const r = await route(v, g); // de la salle vers le gîte
        save.run(r.seconds, r.meters, key, g.id);
      } catch (err) {
        failed = true;
        if (Date.now() - lastWarn > 3600_000) {
          lastWarn = Date.now();
          console.warn(`[trajets] Calcul impossible (${err.message}) via ${ROUTING_URL} ; nouvel essai dans 30 min.`);
        }
      }
      await new Promise((r) => setTimeout(r, 1100));
    }
  } catch (err) {
    failed = true;
    console.warn('[trajets]', err.message);
  } finally {
    running = false;
  }
  if (again) { again = false; return refreshDriveTimes(); }
  if (failed && !retryTimer) {
    retryTimer = setTimeout(() => { retryTimer = null; refreshDriveTimes(); }, RETRY_MS);
    retryTimer.unref?.();
  }
}

/** À appeler après une modification d'un gîte ou d'un lieu (ne bloque pas la réponse). */
function scheduleDriveTimes() {
  setImmediate(() => refreshDriveTimes().catch(() => {}));
}

module.exports = { refreshDriveTimes, scheduleDriveTimes };
