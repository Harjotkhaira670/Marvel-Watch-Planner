import { matches } from './library.js';

// Match either the name on the mask or the person behind it.
const aliases = {
  'Professor X': 'Charles Xavier', Magneto: 'Erik Lehnsherr', Wolverine: 'Logan James Howlett',
  Cyclops: 'Scott Summers', Mystique: 'Raven Darkholme', Nightcrawler: 'Kurt Wagner',
  Gambit: 'Remy LeBeau', Beast: 'Hank McCoy', Storm: 'Ororo Munroe', 'X-23': 'Laura',
  Deadpool: 'Wade Wilson', 'Iron Man': 'Tony Stark', Hulk: 'Bruce Banner',
  'War Machine': 'James Rhodes Rhodey', 'Black Widow': 'Natasha Romanoff',
  'Captain America': 'Steve Rogers', 'Sam Wilson': 'Falcon Captain America',
  'Bucky Barnes': 'Winter Soldier James Buchanan', 'Joaquin Torres': 'Falcon',
  'John Walker': 'US Agent', 'Red Guardian': 'Alexei Shostakov', Ghost: 'Ava Starr',
  Bob: 'Sentry Robert Reynolds', 'Black Panther': 'T’Challa', Hawkeye: 'Clint Barton',
  'Wanda Maximoff': 'Scarlet Witch', 'Ant-Man': 'Scott Lang', Wasp: 'Hope van Dyne',
  'Doctor Strange': 'Stephen Strange Dr Strange', 'Captain Marvel': 'Carol Danvers',
  'Ms. Marvel': 'Kamala Khan', 'Spider-Man': 'Peter Parker', 'Star-Lord': 'Peter Quill',
  'Reed Richards': 'Mister Fantastic Mr Fantastic', 'Sue Storm': 'Susan Storm Invisible Woman',
  'Johnny Storm': 'Human Torch', 'Ben Grimm': 'The Thing', 'Doctor Doom': 'Victor von Doom Dr Doom'
};

const searchName = name => name + ' ' + (aliases[name] || '');

// Return three featured names for a matching film, or null to hide the film.
export function doomHighlights(pick, movie, team, query) {
  if (team && !pick.teams.includes(team)) return null;
  const names = pick.characters;
  if (!query.trim()) return names.slice(0, 3);
  const title = [movie.title, ...names.map(searchName), ...pick.teams].join(' ');
  if (!matches({ ...movie, title }, query)) return null;
  const featured = names.find(name => matches({title: searchName(name), year: ''}, query));
  return featured ? [featured, ...names.filter(name => name !== featured)].slice(0, 3) : names.slice(0, 3);
}

export function doomExtras(catalog, full, target = 'doom') {
  return full ? catalog.plans[target].filter(p => p.extra).map(p => p.id) : [];
}

// Recognize full runs saved before the two guides had distinct links.
export function isPureFan(catalog, state) {
  return state.target === 'doom' && catalog.plans.doom.some(p => p.extra && state.extras?.includes(p.id));
}

// Both runs share season checks. Pure Fan follows premiere order, while
// Essentials pairs both seasons with Endgame.
export function doomRun(catalog, full) {
  if (full) return catalog.plans.doom.flatMap(p =>
    [...catalog.doomSeasons.filter(season => season.fullBefore === p.id), p]);
  return catalog.plans.doom.filter(p => !p.extra).flatMap(p =>
    p.id === 'endgame' ? [p, ...catalog.doomSeasons] : [p]);
}

// Both counters use the catalog, independent of which run or team is on screen.
export function doomProgress(catalog, watchedTitles, full = true) {
  const ids = new Set(doomRun(catalog, full).map(pick => pick.id));
  const total = ids.size;
  let watched = 0;
  for (const id of ids) if (watchedTitles.has(id)) watched++;
  return { watched, total, percent: total ? Math.round(100 * watched / total) : 0 };
}

export function doomCounters(catalog, watchedTitles) {
  const essential = doomProgress(catalog, watchedTitles, false);
  const full = doomProgress(catalog, watchedTitles);
  return { essential, full, unlocked: full.total > 0 && full.watched === full.total };
}
