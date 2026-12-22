import { isShow } from './library.js';
import { doomRun, isPureFan } from './doom.js';

// Older browsers have only per-plan checkmarks. An explicitly empty history
// means the viewer has unchecked everything and must take precedence.
export function readHistory(catalog, stored) {
  if (Array.isArray(stored?.watchedTitles)) return new Set(stored.watchedTitles);
  const plans = { ...stored?.saves };
  if (stored?.state) plans[stored.state.target] = stored.state;
  const seen = Object.values(plans).flatMap(plan => plan.seen);
  return new Set(seen.filter(id => catalog.titles[id] && !isShow(catalog.titles[id])));
}

// An older watchlist can contain retired titles as targets or individual picks.
// Keep the remaining plans and season checks without selecting replacement extras.
export function restoreProgress(catalog, stored) {
  const available = new Set([...Object.keys(catalog.titles), ...catalog.doomSeasons.map(p => p.id)]);
  const keep = (ids = []) => ids.filter(id => available.has(id));
  const clean = plan => ({ ...plan, extras: keep(plan.extras), seen: keep(plan.seen) });
  const saves = {};
  for (const [id, plan] of Object.entries(stored?.saves ?? {})) {
    if (Object.hasOwn(catalog.plans, id) && plan?.target === id) saves[id] = clean(plan);
  }
  const state = Object.hasOwn(catalog.plans, stored?.state?.target) ? clean(stored.state) : null;
  const watchedTitles = new Set(keep([...readHistory(catalog, stored)]));
  return { state, saves, watchedTitles };
}

// A TV recommendation may cover only a particular season or episode.
// Keep those checks local instead of treating them as a whole series.
export function withHistory(catalog, plan, watchedTitles) {
  if (plan.target === 'doom') {
    const picks = doomRun(catalog, isPureFan(catalog, plan));
    return { ...plan, seen: picks.map(p => p.id).filter(id => watchedTitles.has(id)) };
  }
  const picks = [...catalog.plans[plan.target], ...catalog.trueBelievers[plan.target]];
  const seen = picks.filter(({id}) => isShow(catalog.titles[id])
    ? plan.seen.includes(id) : watchedTitles.has(id)).map(pick => pick.id);
  return { ...plan, seen };
}

export function completed(target, plan, watchedTitles) {
  return watchedTitles.has(target) && plan.watched === plan.included.length;
}
