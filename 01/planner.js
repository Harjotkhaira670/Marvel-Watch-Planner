import { totalMinutes } from './practice.js';
import { doomRun, isPureFan } from './doom.js';

// Let the demo run while the exercise is blank. A returned 0 is valid.
export function runtime(minutes) {
  const answer = totalMinutes(minutes);
  if (answer !== undefined) return answer;
  return minutes.reduce((sum, value) => sum + value, 0);
}

export function makePlan(catalog, state) {
  const titles = catalog.titles;
  const fixed = state.target === 'doom';
  const picks = fixed ? doomRun(catalog, isPureFan(catalog, state)) : catalog.plans[state.target];
  const included = picks.filter(pick => fixed || !pick.extra || state.extras.includes(pick.id));
  const options = picks.filter(pick => !included.includes(pick));
  const believers = fixed ? [] : catalog.trueBelievers[state.target].map(pick => ({
    ...pick, extra: true, believer: true
  }));
  // Keep the hand-picked order of the main list, slotting fan picks in by release year.
  for (const pick of believers) {
    if (!state.extras.includes(pick.id)) continue;
    const position = included.findIndex(item => titles[item.id].year > titles[pick.id].year);
    included.splice(position < 0 ? included.length : position, 0, pick);
  }
  const remaining = included.filter(pick => !state.seen.includes(pick.id));
  // A crossover may need just one season or one specific episode of a show.
  const cost = pick => pick.minutes ?? titles[pick.id].minutes;
  const minutes = runtime(remaining.map(cost));
  const essentials = runtime(remaining.filter(pick => !pick.extra).map(cost));

  return {
    included, options, believers, minutes, essentials,
    watched: included.length - remaining.length,
    left: state.budget - minutes,
    shortfall: Math.max(0, essentials - state.budget)
  };
}

export function duration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return m + 'm';
  return h + 'h' + (m ? ' ' + m + 'm' : '');
}
