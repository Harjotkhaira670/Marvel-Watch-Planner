import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { makePlan, duration } from './planner.js';
import { libraryIds } from './library.js';
import { doomExtras, doomHighlights, doomProgress, doomCounters, doomRun } from './doom.js';
import { readHistory, restoreProgress, withHistory, completed } from './history.js';
import { addReleases, releases, countdown } from './upcoming.js';

const catalog = JSON.parse(readFileSync('catalog.json', 'utf8'));
const plan = changes => makePlan(catalog, {target: 'dpw', budget: 420, seen: [], extras: [], ...changes});

test('every catalog title opens a plan or explains why no prep is needed', () => {
  assert.deepEqual(Object.keys(catalog.titles).sort(), Object.keys(catalog.plans).sort());
  const ids = Object.values(catalog.titles).map(movie => movie.imdb);
  assert.equal(new Set(ids).size, ids.length);
  for (const [id, picks] of Object.entries(catalog.plans)) {
    const title = catalog.titles[id];
    assert.ok(existsSync('assets/' + (title.backdrop || (id === 'loki' ? 'loki-show' : id)) + '-wide.jpg'));
    assert.match(catalog.titles[id].imdb, /^tt\d+$/);
    assert.ok(picks.length || catalog.titles[id].start, id);
    assert.ok(title.series ? Number.isInteger(title.episodes) && title.episodes > 0 : title.minutes > 0, id);
    assert.equal(new Set(picks.map(p => p.id)).size, picks.length);
    for (const pick of picks) {
      assert.notEqual(pick.id, id);
      assert.ok(catalog.titles[pick.id] && (pick.minutes ?? catalog.titles[pick.id].minutes) > 0 && pick.why);
    }
  }
  for (const [id, title] of Object.entries(catalog.titles)) assert.ok(existsSync('assets/' + (title.cover || id) + '.jpg'));
});

test('TV series appear once, stay out of Movies and preserve the original Loki episode', () => {
  const tv = libraryIds(catalog, {}, 'show', '');
  const films = libraryIds(catalog, {}, 'movie', '');
  assert.equal(tv.length, 104);
  assert.equal(films.length, 108);
  assert.equal(new Set([...tv, ...films]).size, Object.keys(catalog.titles).length);
  assert.deepEqual(tv.filter(id => catalog.titles[id].title === 'Loki'), ['loki']);
  assert.equal(catalog.titles.loki.episode, 'S1 E1 · Glorious Purpose');
  assert.equal(catalog.titles.loki.minutes, 53);
  for (const id of ['wandavision','x97','daredeviltv','bornagain','shield','spider67','eyes','groot','visionquest','assembled']) {
    assert.ok(tv.includes(id), id);
  }
  assert.deepEqual(libraryIds(catalog, {}, 'show', 'Spider-Man 1994'), ['spider94']);
  assert.deepEqual(libraryIds(catalog, {}, 'show', 'Cloak and Dagger'), ['cloak']);
});

test('retired movies, shows and shorts stay out of the library and recommendations', () => {
  const updated = structuredClone(catalog);
  addReleases(updated);
  for (const id of ['big6','big6tv','baymax','baymochi','baydreams','bayand','bigchibi','dracula','frank','thing']) {
    assert.equal(updated.titles[id], undefined, id);
    for (const group of [updated.plans, updated.trueBelievers]) {
      assert.equal(group[id], undefined, id);
      assert.ok(!Object.values(group).flat().some(p => p.id === id), id);
    }
  }
  for (const query of ['Big Hero 6', 'Baymax', 'Big Chibi', 'Frankenstein', 'Dracula', 'Fred and Barney']) {
    assert.deepEqual(libraryIds(updated, {}, 'all', query), [], query);
  }
});

test('old saves keep valid checkmarks, budgets and extras when a title leaves the catalog', () => {
  const removed = {target:'big6tv', extras:[], seen:['big6'], budget:300};
  const saved = {target:'runaways', extras:['rising','big6'], seen:['big6','rising'], budget:570};
  const stored = {
    state:removed, saves:{big6tv:removed, runaways:saved},
    watchedTitles:['big6','big6tv','rising','loki-s1','xmen']
  };
  const {state,saves,watchedTitles} = restoreProgress(catalog, stored);
  assert.equal(state, null);
  assert.deepEqual(Object.keys(saves), ['runaways']);
  assert.deepEqual(saves.runaways, {target:'runaways', extras:['rising'], seen:['rising'], budget:570});
  assert.deepEqual([...watchedTitles], ['rising','loki-s1','xmen']);
  assert.equal(doomCounters(catalog, watchedTitles).full.watched, 2);
  assert.equal(makePlan(catalog, withHistory(catalog, saves.runaways, watchedTitles)).minutes, 0);
  assert.deepEqual(restoreProgress(catalog, {...stored,state:saved}).state, saves.runaways);
});

test('TV prep charges just the selected episodes, with watched time removed', () => {
  assert.equal(plan({target:'zombies'}).minutes, 34);
  assert.equal(plan({target:'zombies',seen:['whatif']}).minutes, 0);
  assert.equal(plan({target:'defenders'}).minutes, 1424 + 698 + 704 + 726);
  assert.equal(plan({target:'luke',extras:['jessica']}).minutes, 698);
  assert.equal(plan({target:'agatha'}).minutes, 363);
  assert.equal(plan({target:'x97'}).minutes, 1564);
});

test('IMDb view sorts by score, breaks ties by title and skips missing scores', () => {
  const scores = { [catalog.titles.iron.imdb]: 8, [catalog.titles.dpw.imdb]: 8,
    [catalog.titles.loki.imdb]: 9, [catalog.titles.iron2.imdb]: 7 };
  assert.deepEqual(libraryIds(catalog, scores, 'rated', ''), ['loki', 'dpw', 'iron', 'iron2']);
  assert.deepEqual(libraryIds(catalog, scores, 'rated', 'Iron Man'), ['iron', 'iron2']);
  assert.deepEqual(libraryIds(catalog, {}, 'rated', ''), []);
});

test('search recognizes punctuation, years and separate formats', () => {
  assert.deepEqual(libraryIds(catalog, {}, 'movie', 'SpiderMan 2002'), ['spider']);
  assert.deepEqual(libraryIds(catalog, {}, 'movie', 'Loki'), []);
  assert.deepEqual(libraryIds(catalog, {}, 'show', 'loki'), ['loki']);
  assert.deepEqual(libraryIds(catalog, {}, 'all', 'VENOM').sort(), ['venom', 'venom2', 'venom3']);
});

test('standalone and optional-only movies start with zero prep', () => {
  assert.equal(plan({target:'iron'}).minutes, 0);
  assert.equal(plan({target:'shang'}).minutes, 0);
  assert.equal(plan({target:'shang', extras:['iron3']}).minutes, 130);
});

test('prep excludes the target', () => {
  assert.equal(plan().minutes, 364);
  assert.equal(plan().left, 56);
  assert.equal(plan({target:'nwh'}).minutes, 262);
  assert.equal(plan({target:'endgame'}).minutes, 296);
});
test('exact fits and shortfalls are distinct', () => {
  assert.equal(plan({budget:364}).left, 0);
  assert.equal(plan({budget:360}).shortfall, 4);
  assert.equal(plan({budget:0}).shortfall, 364);
});
test('extras appear in viewing order and do not change essential time', () => {
  const result = plan({extras:['loki','xmen']});
  assert.deepEqual(result.included.map(p => p.id), ['xmen','dp','logan','dp2','loki']);
  assert.equal(result.left, -101);
  assert.equal(result.shortfall, 0);
});
test('watched picks still appear but cost no time', () => {
  const result = plan({seen:['dp','logan','dp2']});
  assert.equal(result.included.length, 3);
  assert.equal(result.watched, 3);
  assert.equal(result.minutes, 0);
  assert.equal(duration(result.minutes), '0m');
  assert.equal(duration(120), '2h');
  assert.equal(duration(215), '3h 35m');
});

test('watchlist progress only counts currently selected extras and True Believers picks', () => {
  const seen = ['dp', 'xmen', 'blade'];
  const base = plan({seen});
  assert.equal(base.watched, 1);
  assert.equal(base.minutes, 256);
  const extended = plan({seen, extras:['xmen','blade']});
  assert.equal(extended.watched, 3);
  assert.equal(extended.included.length, 5);
  assert.equal(extended.minutes, base.minutes);
  assert.equal(plan({target:'iron', seen}).watched, 0);
});

test('completing a saved TV prep selection clears the remaining time', () => {
  const saved = plan({target:'x97', seen:['x92']});
  assert.equal(saved.watched, 1);
  assert.equal(saved.minutes, 0);
});

test('customizable plans have two distinct True Believers picks outside the regular plan', () => {
  for (const [target, picks] of Object.entries(catalog.plans)) {
    const original = plan({target});
    if (target === 'doom') {
      assert.deepEqual(original.believers, []);
      continue;
    }
    const ids = original.believers.map(pick => pick.id);
    assert.equal(ids.length, 2, target);
    assert.equal(new Set([target, ...picks.map(p => p.id), ...ids]).size, 3 + picks.length, target);
    for (const pick of original.believers) {
      assert.ok(pick.why && pick.believer && pick.extra && catalog.titles[pick.id], target);
    }
    const updated = plan({target, extras: ids});
    assert.equal(updated.minutes, original.minutes + ids.reduce((sum, id) => sum + catalog.titles[id].minutes, 0));
    assert.equal(updated.essentials, original.essentials);
    assert.deepEqual(updated.options, original.options);
    assert.equal(plan({target, extras: ids, seen: ids}).minutes, original.minutes);
  }
});

test('fan picks respect viewing order and stay separate from essential shortfalls', () => {
  const result = plan({extras:['origins','blade','loki'], budget:364});
  assert.deepEqual(result.included.map(p => p.id), ['blade','origins','dp','logan','dp2','loki']);
  assert.equal(result.shortfall, 0);
  assert.equal(result.left, -281);
  assert.equal(plan({target:'iron', extras:['invincible']}).minutes, 83);
});

test('both Doomsday guides include both Loki seasons alongside 14 or 54 movies', () => {
  const full = plan({target:'doom', extras:doomExtras(catalog, true)});
  const short = plan({target:'doom', extras:doomExtras(catalog, false)});
  assert.equal(full.included.length, 56);
  assert.equal(full.minutes, 6865 + 285 + 309);
  assert.equal(full.essentials, short.minutes);
  assert.equal(short.minutes, 1891 + 285 + 309);
  assert.equal(short.essentials, short.minutes);
  assert.equal(short.included.length, 16);
  assert.equal(short.included.some(p => p.extra), false);
  const fullIds = full.included.map(p => p.id);
  assert.deepEqual(fullIds.filter(id => !id.startsWith('loki')), catalog.plans.doom.map(p => p.id));
  assert.equal(fullIds[fullIds.indexOf('widow') - 1], 'loki-s1');
  assert.equal(fullIds[fullIds.indexOf('marvels') - 1], 'loki-s2');
  for (const run of [full, short]) {
    assert.deepEqual(run.options, []);
    assert.deepEqual(run.believers, []);
  }
  assert.deepEqual(short.included.map(p => p.id),
    'xmen x2 cap avengers infinity endgame loki-s1 loki-s2 shang nwh madness wakanda dpw brave bolts firststeps'.split(' '));
  const years = full.included.map(p => (catalog.titles[p.id] ?? p).year);
  assert.deepEqual(years, [...years].sort());
  for (const pick of [...full.included, ...short.included]) {
    assert.ok(pick.teams.length && pick.characters.length);
  }
  const watched = plan({target:'doom', extras:doomExtras(catalog, true), seen:['xmen','iron']});
  assert.equal(watched.minutes, full.minutes - 104 - 126);
  assert.equal(watched.essentials, full.essentials - 104);
});

test('Loki checks carry across runs in both directions and stay distinct from the pilot', () => {
  const checks = new Set(['loki']);
  const state = {target:'doom', seen:['loki'], extras:['loki','into'], budget:420};
  const current = () => makePlan(catalog, withHistory(catalog, state, checks));
  assert.equal(current().watched, 0);
  assert.equal(current().minutes, 2485);
  checks.add('loki-s1');
  assert.equal(current().minutes, 2200);
  assert.equal(current().watched, 1);
  state.extras = doomExtras(catalog, true);
  assert.equal(current().watched, 1);
  assert.equal(current().minutes, 6865 + 309);
  checks.add('loki-s2');
  assert.equal(current().watched, 2);
  assert.equal(current().minutes, 6865);
  assert.equal(doomCounters(catalog, checks).essential.watched, 2);
  assert.equal(doomCounters(catalog, checks).full.watched, 2);
  state.extras = [];
  assert.equal(current().watched, 2);
  assert.equal(current().minutes, 1891);
  checks.delete('loki-s2');
  assert.equal(current().watched, 1);
  assert.equal(current().minutes, 2200);
  assert.equal(doomCounters(catalog, checks).full.watched, 1);
});

test('Doomsday measures unique titles against the full run, including after an undo', () => {
  const seen = new Set(['loki', 'into', 'doom']);
  const full = doomRun(catalog, true);
  assert.deepEqual(doomProgress(catalog, seen), {watched:0, total:56, percent:0});
  seen.add('iron').add('iron');
  assert.deepEqual(doomProgress(catalog, seen), {watched:1, total:56, percent:2});
  for (const {id} of full.slice(0,28)) seen.add(id);
  assert.equal(doomProgress(catalog, seen).percent, 50);
  for (const {id} of full) seen.add(id);
  assert.equal(doomProgress(catalog, seen).percent, 100);
  seen.delete('iron');
  assert.equal(doomProgress(catalog, seen).percent, 98);
});

test('the 14 essential films count toward both challenges and the 40 extras count only toward Pure Fan', () => {
  const watched = new Set(['xmen']);
  const counters = () => doomCounters(catalog, watched);
  assert.deepEqual(counters().essential, {watched:1, total:16, percent:6});
  assert.deepEqual(counters().full, {watched:1, total:56, percent:2});
  watched.add('iron');
  assert.equal(counters().essential.watched, 1);
  assert.equal(counters().full.watched, 2);
  for (const {id, extra} of catalog.plans.doom) if (!extra) watched.add(id);
  assert.equal(counters().essential.percent, 88);
  watched.add('loki-s1').add('loki-s2');
  assert.equal(counters().essential.percent, 100);
  assert.equal(counters().full.watched, 17);
  assert.equal(counters().unlocked, false);
});

test('Pure Fan requires all 54 films and both Loki seasons, and relocks on undo', () => {
  const watched = new Set(['doom', 'loki', 'into']);
  const counters = () => doomCounters(catalog, watched);
  assert.equal(counters().full.watched, 0);
  for (const pick of catalog.plans.doom) {
    assert.equal(counters().unlocked, false);
    watched.add(pick.id);
  }
  assert.deepEqual(counters().full, {watched:54, total:56, percent:96});
  assert.equal(counters().essential.percent, 88);
  assert.equal(counters().unlocked, false);
  watched.add('loki-s1');
  assert.equal(counters().unlocked, false);
  watched.add('loki-s2');
  assert.equal(counters().unlocked, true);
  assert.equal(counters().full.percent, 100);
  watched.delete('loki-s1');
  assert.equal(counters().unlocked, false);
  watched.add('loki-s1');
  watched.delete('iron');
  assert.equal(counters().essential.percent, 100);
  assert.equal(counters().unlocked, false);
  watched.add('iron');
  watched.delete('xmen');
  assert.equal(counters().essential.percent, 94);
  assert.equal(counters().unlocked, false);
});

test('earlier checks migrate once and match across plans without marking a whole TV show', () => {
  const stored = {
    state:{target:'dpw', seen:['dp']},
    saves:{doom:{target:'doom',seen:['dp','xmen']}, x97:{target:'x97',seen:['x92']}}
  };
  const history = readHistory(catalog, stored);
  assert.deepEqual([...history].sort(), ['dp','xmen']);
  history.delete('dp');
  assert.deepEqual(withHistory(catalog, stored.saves.doom, history).seen, ['xmen']);
  // The local animated series and the shared X-Men fan pick both remain checked.
  assert.deepEqual(withHistory(catalog, stored.saves.x97, history).seen, ['x92','xmen']);
  assert.deepEqual([...readHistory(catalog, {...stored, watchedTitles:[]})], []);
});

test('Marvelized needs the main title and every chosen pick, with no charge for the target', () => {
  const watched = new Set(['dp','logan','dp2']);
  const saved = {target:'dpw', budget:420, seen:[], extras:[]};
  const current = () => makePlan(catalog, withHistory(catalog, saved, watched));
  const done = () => completed('dpw', current(), watched);
  assert.equal(done(), false);
  assert.equal(current().minutes, 0);
  watched.add('dpw');
  assert.equal(done(), true);
  assert.equal(current().minutes, 0);
  saved.extras.push('xmen');
  assert.equal(done(), false);
  watched.add('xmen');
  assert.equal(done(), true);
  watched.delete('dp');
  assert.equal(done(), false);
  assert.equal(completed('iron', plan({target:'iron'}), new Set(['iron'])), true);
});

test('Doomsday highlights character aliases and combines searches with the team filter', () => {
  const find = (query, team = '') => doomRun(catalog, true).flatMap(p => {
    const names = doomHighlights(p, catalog.titles[p.id] ?? p, team, query);
    return names ? [[p.id, names[0]]] : [];
  });
  assert.deepEqual(find('Sylvie', 'Multiverse'), [['loki-s1','Sylvie'],['loki-s2','Sylvie']]);
  assert.deepEqual(find('Gambit', 'X-Men'), [['origins','Gambit'],['dpw','Gambit']]);
  assert.deepEqual(find('Remy LeBeau'), find('Gambit'));
  assert.deepEqual(find('Gambit', 'Avengers'), []);
  assert.deepEqual(find('Victor von Doom', 'Fantastic Four').map(([id]) => id), ['four','surfer','four15','firststeps']);
  assert.deepEqual(find('Sentry'), [['bolts','Bob']]);
  assert.ok(find('Bucky Barnes', 'Thunderbolts').length >= 3);
  assert.deepEqual(find('Namor', 'Wakanda & Talokan'), [['wakanda','Namor']]);
});

test('upcoming films have local artwork, unique picks and finite prep times', () => {
  const updated = structuredClone(catalog);
  addReleases(updated);
  for (const [id, movie] of Object.entries(releases)) {
    assert.ok(existsSync('assets/' + movie.art + '-wide.jpg'));
    const picks = [...updated.plans[id], ...updated.trueBelievers[id]];
    assert.equal(updated.trueBelievers[id].length, 2);
    assert.equal(new Set(picks.map(p => p.id)).size, picks.length);
    for (const pick of picks) assert.ok(catalog.titles[pick.id]?.minutes && pick.why);
    const all = makePlan(updated, {target:id, budget:420, seen:[], extras:picks.map(p=>p.id)});
    assert.ok(Number.isFinite(all.minutes) && all.minutes > 0);
  }
  assert.deepEqual(libraryIds(updated, {}, 'movie', 'X-Men 2028'), ['newxmen']);
  assert.deepEqual(libraryIds(updated, {}, 'rated', 'Secret Wars'), []);
});

test('Secret Wars keeps the Doomsday plan intact and adds the film as the finale', () => {
  const updated = structuredClone(catalog);
  addReleases(updated);
  const state = {target:'secretwars', budget:420, seen:[], extras:[]};
  const short = makePlan(updated, state);
  const full = makePlan(updated, {...state, extras:doomExtras(updated,true,state.target)});
  assert.equal(short.minutes, 850);
  assert.equal(short.included.length, 6);
  assert.equal(full.included.length, 55);
  assert.equal(full.minutes, 7017);
  assert.equal(full.included.at(-1).id, 'doom');
  assert.deepEqual(updated.plans.doom, catalog.plans.doom);
});

test('release countdown uses calendar days and handles undated films', () => {
  const movie = {date:'2027-12-17'};
  assert.equal(countdown(movie, new Date(2027,11,15,23)), '2 days to go');
  assert.equal(countdown(movie, new Date(2027,11,16)), 'Opens tomorrow');
  assert.equal(countdown(movie, new Date(2027,11,17,23)), 'Opens today');
  assert.equal(countdown(movie, new Date(2027,11,18)), 'Release date passed');
  assert.equal(countdown({date:null}), 'In development');
});
