import { makePlan, duration } from './planner.js';
import { isShow, libraryIds, matches } from './library.js';
import { doomExtras, doomHighlights, doomCounters, doomRun, isPureFan } from './doom.js';
import { restoreProgress, withHistory, completed } from './history.js';
import { releases, addReleases, releaseLabel, countdown } from './upcoming.js';

const $ = selector => document.querySelector(selector);
const offline = globalThis.offlinePlanner;
const imageURL = (name, ext = 'jpg') => offline?.images[name] ?? 'assets/' + name + '.' + ext;
const paths = {
  reset: '<path d="M3 11a9 9 0 1 1 2.1 6.8M3 4.5V11h6.5"/>',
  caution: '<path d="M10.5 3.7a1.75 1.75 0 0 1 3 0l8.2 14.5a1.7 1.7 0 0 1-1.5 2.6H3.8a1.7 1.7 0 0 1-1.5-2.6Z"/><path d="M12 9v4.6m0 3.6h.01" stroke-width="2.5"/>',
  lock: '<rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v2"/>',
  unlocked: '<rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0M9 16l2 2 4-4"/>',
  movie: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16M2 9h5m-5 6h5m10-6h5m-5 6h5M7 12h10"/>',
  show: '<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8"/>',
  heroes: '<path d="M12 2 3.5 5v6c0 5.3 4.6 9.1 8.5 11 3.9-1.9 8.5-5.7 8.5-11V5Z"/><path fill="currentColor" stroke="none" d="m12 5.7 1.6 3.5 3.9.4-2.9 2.7.8 3.9-3.4-2-3.4 2 .8-3.9-2.9-2.7 3.9-.4Z"/>',
  villains: '<path d="m2 3 6 4 4-2 4 2 6-4-2 10-3 5-5 4-5-4-3-5Z"/><path fill="currentColor" stroke="none" d="m5 9 6 3.5-3 1.2Zm14 0-6 3.5 3 1.2Z"/><path d="m10 18 2-2 2 2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h3m3 0h2"/>',
  doom: '<path d="M12 2 4 6 2 17l5 4 5 1 5-1 5-4-2-11Z M6 10l4 2H7Zm12 0-4 2h3ZM8 18v-3h8v3m-5-3v4m2-4v4"/>',
  comic: '<path d="M12 6c-3-2-6-2.5-10-2v15c4-.5 7 0 10 2 3-2 6-2.5 10-2V4c-4-.5-7 0-10 2Zm0 0v15M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1"/>',
  search: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5.5 5.5"/>',
  star: '<path fill="currentColor" stroke="none" d="m12 1 3.3 6.8 7.5 1.1-5.4 5.3 1.3 7.5-6.7-3.6-6.7 3.6 1.3-7.5L1.2 8.9l7.5-1.1Z"/>',
  down: '<path d="M12 3v17m-7-7 7 7 7-7"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 2.8q-1 .4-1 1.7M12 17h.01"/>',
  bookmark: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M4 1h16v22l-8-5-8 5ZM12 4l-1.65 3.4L6.6 8l2.7 2.6-.64 3.7L12 12.55l3.34 1.75-.64-3.7L17.4 8l-3.75-.6Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l3.5 2"/>',
  switch: '<path d="M3 7h17l-4-4m5 14H4l4 4"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3.5h.01"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  trash: '<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7"/>'
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
}
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));

let catalog;
let ratings = { scores: {} };
let filter = 'all';
let state;
let saves = {};
let watchedTitles;
let canStore = true;
let timer;
const dialog = $('dialog[aria-labelledby="dialog-title"]');
const resetDialog = $('#reset-dialog');
const storageKey = 'marvel-watch-planner-v1';
const fresh = (target, budget = 420) => ({
  target, budget: Math.min(budget, maxHours(target) * 60),
  extras: target === 'secretwars' ? doomExtras(catalog, true, target) : [], seen: []
});
const isSaga = target => target === 'doom' || target === 'secretwars';
const maxHours = target => isSaga(target) ? 200 : 99;
const thumbnail = id => imageURL(releases[id] ? releases[id].art + '-wide' : catalog.titles[id].cover || id);
const stamp = `<span class="marvelized">Marvelized<span>${icon('star')}Completed${icon('star')}</span></span>`;
const checkedPlan = plan => withHistory(catalog, plan, watchedTitles);
const titleDetails = movie => movie.series
  ? [movie.year, movie.series, movie.episodes + ' episodes']
  : [movie.year, movie.episode || 'Movie', duration(movie.minutes)];

function buildSchedule() {
  const feature = releases.secretwars;
  $('#feature-art').src = imageURL(feature.art + '-wide');
  $('#premiere').innerHTML = icon('calendar') + releaseLabel(feature) + ' <span>·</span> ' + countdown(feature);
  $('#releases').innerHTML = Object.entries(releases).map(([id, movie]) => {
    const plan = makePlan(catalog, fresh(id));
    const summary = plan.essentials ? duration(plan.essentials) + ' essential viewing' : 'Optional viewing only';
    return `<li><a href="#plan/${id}" class="release-card">
      <img src="${thumbnail(id)}" alt="" width="480" height="270">
      <div class="release-copy">
        <p>${movie.date ? releaseLabel(movie) : countdown(movie)}</p>
        <h3>${movie.title}</h3>
        <small>${summary}</small>
      </div>${icon('right')}
    </a></li>`;
  }).join('');
}

function buildLibrary() {
  const query = $('#search').value;
  const ids = libraryIds(catalog, ratings.scores, filter, query);
  const ranked = filter === 'rated';
  const results = $('#results');
  results.textContent = '';
  if (ranked && !ratings.date) {
    results.textContent = 'IMDb scores are unavailable. Run npm run ratings in the project folder and reload.';
  } else if (!ids.length) {
    results.textContent = 'No matches. Try another title or switch to All.';
  } else if (ranked) {
    const date = new Date(ratings.date + 'T00:00:00').toLocaleDateString('en-US', {dateStyle:'medium'});
    results.textContent = `${ids.length} rated · Highest first · IMDb scores from ${date}`;
  } else if (filter === 'show' && !query) {
    results.textContent = ids.length + ' TV entries · Live action, animation, shorts and documentaries';
  } else if (query) {
    results.textContent = ids.length + (ids.length === 1 ? ' match' : ' matches');
  }
  $('#titles').innerHTML = ids.map(id => poster(id, ranked)).join('');
}

function poster(id, ranked = false) {
  const movie = catalog.titles[id];
  const plan = makePlan(catalog, fresh(id));
  const count = plan.included.filter(pick => !pick.extra).length;
  const title = movie.episode ? movie.title + ' · S1 E1' : movie.title;
  const prep = count ? count + (count === 1 ? ' essential' : ' essentials') + ' · ' + duration(plan.essentials) : 'No prep needed';
  const score = ratings.scores[movie.imdb];
  const selected = id === 'doom' ? fresh(id) : state.target === id ? state : saves[id] || fresh(id);
  const finished = watchedTitles.has(id) && completed(id, makePlan(catalog, checkedPlan(selected)), watchedTitles);
  return `<li data-kind="${isShow(movie) ? 'show' : 'movie'}">
    <a class="poster" href="#plan/${id}">
      <div class="poster-art">
        <img loading="lazy" src="${thumbnail(id)}" alt="" width="342" height="513">
        ${movie.cover ? `<span class="cover-name" aria-hidden="true">${movie.title}</span>` : ''}
        ${movie.series ? `<span class="show-label">${movie.series}</span>` : ''}
        ${finished ? stamp : ''}
      </div>
      ${movie.art ? '<span class="rating future-label">Upcoming</span>' : ''}
      ${ranked ? `<span class="rating" aria-label="IMDb ${score} out of 10">${icon('star')}${score.toFixed(1)}</span>` : ''}
      <h3>${title}</h3>
      <small>${movie.year} · ${prep}</small>
    </a>
  </li>`;
}

$('#browse').onclick = () => {
  const heading = $('#library-title');
  heading.focus({ preventScroll: true });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('.library').scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
};

function setFilter(value) {
  filter = value;
  for (const button of document.querySelectorAll('[data-filter]')) {
    button.setAttribute('aria-pressed', button.dataset.filter === filter);
  }
}
$('#search').oninput = () => { if (catalog) buildLibrary(); };
$('.filters').onclick = event => {
  const selected = event.target.closest('button');
  if (!selected) return;
  setFilter(selected.dataset.filter);
  if (catalog) buildLibrary();
};

function showPage() {
  $('#toast').hidden = true;
  const pure = location.hash === '#plan/doom/full';
  const id = pure ? 'doom' : location.hash.match(/^#plan\/([a-z0-9]+)$/)?.[1];
  const switchingRun = id === 'doom' && state.target === 'doom' && !$('#planner').hidden;
  const isPlan = Object.hasOwn(catalog.plans, id);
  const schedule = location.hash === '#upcoming';
  const watchlist = location.hash === '#watchlist';
  const roster = location.hash.match(/^#(heroes|villains)$/)?.[1];
  $('#planner').classList.toggle('doom', isSaga(id));
  $('#planner').classList.toggle('fire', Boolean(releases[id]));
  $('#back-upcoming').hidden = !releases[id];
  $('#doom-tools').hidden = !isSaga(id);
  $('#doom-live').hidden = id !== 'doom';
  $('#doom-live [data-run=essential]').hidden = pure;
  $('#doom-live [data-run=full]').hidden = !pure;
  $('#character').value = '';
  $('#team').value = '';
  $('#believers').hidden = false;
  if (dialog.open) dialog.close();
  if (resetDialog.open) resetDialog.close();
  $('#planner').hidden = !isPlan;
  $('#home').hidden = isPlan || schedule || Boolean(roster) || watchlist;
  $('#upcoming').hidden = !schedule;
  $('#roster').hidden = !roster;
  $('#watchlist-page').hidden = !watchlist;
  $('#count').textContent = Object.keys(saves).length || '';
  if (watchlist) {
    $('#saved').setAttribute('aria-current', 'page');
    document.title = 'My watchlist · Marvel Watch Planner';
    buildWatchlist();
    window.scrollTo(0, 0);
    $('#watchlist-title').focus({preventScroll:true});
    return;
  }
  $('#saved').removeAttribute('aria-current');
  if (roster) {
    const title = $('.roster-link.' + roster).textContent;
    document.title = title + ' · Marvel Watch Planner';
    $('#roster').className = roster;
    $('#roster-mark').innerHTML = icon(roster);
    $('#roster-title').textContent = title;
    window.scrollTo(0, 0);
    $('#roster-title').focus({preventScroll:true});
    return;
  }
  if (schedule) {
    document.title = 'Upcoming movies · Marvel Watch Planner';
    buildSchedule();
    window.scrollTo(0, 0);
    $('#feature-title').focus({preventScroll:true});
    return;
  }
  document.title = isPlan ? catalog.titles[id].title + ' · Marvel Watch Planner' : 'Marvel Watch Planner';
  if (!isPlan) {
    buildLibrary();
    if (location.hash === '#library-title') {
      $('#library-title').focus({preventScroll:true});
      $('.library').scrollIntoView();
    }
    return;
  }

  if (state.target !== id) state = structuredClone(saves[id] || fresh(id, state.budget));
  if (id === 'doom') state.extras = doomExtras(catalog, pure);
  if (isSaga(id)) setupDoom(id);
  render();
  if (switchingRun) return;
  window.scrollTo(0, 0);
  $('#target').focus({ preventScroll: true });
}

function message(text) {
  clearTimeout(timer);
  $('#toast').classList.toggle('reward-toast', text === doomReward);
  $('#toast').textContent = text;
  if (text === doomReward) $('#toast').insertAdjacentHTML('afterbegin', icon('unlocked'));
  $('#toast').hidden = false;
  timer = setTimeout(() => $('#toast').hidden = true, 3000);
}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ state, saves, watchedTitles: [...watchedTitles] }));
  } catch {
    canStore = false;
    $('.note').textContent = 'Browser storage unavailable. Changes last until you reload.';
  }
}

function loadProgress(stored) {
  ({ state, saves, watchedTitles } = restoreProgress(catalog, stored));
  state ??= fresh('dpw', stored?.state?.budget);
}

function showResetPrompt(finalStep) {
  $('#reset-step').textContent = finalStep ? 'Step 2 of 2' : 'Step 1 of 2';
  $('#reset-title').textContent = finalStep ? 'Are you sure?' : 'Reset your planner?';
  $('#reset-detail').textContent = finalStep
    ? 'Choose “Yes, reset” to permanently delete all planner progress in this browser and return to the homepage.'
    : 'This will clear your saved plans, checkmarks, extras and time budgets in this browser. Both Doomsday counters will return to 0%, and you’ll lose all stamps and rewards.';
  // Cancel occupies the old Confirm position so a double-click cannot erase progress.
  $('#reset-confirm').hidden = finalStep;
  $('#reset-yes').hidden = !finalStep;
  if (!resetDialog.open) resetDialog.showModal();
  $('#reset-cancel').focus();
}

function resetView() {
  loadProgress();
  $('#search').value = '';
  setFilter('all');
  $('#series').open = false;
  $('#saved-plans').replaceChildren();
  $('#completed-stamp').replaceChildren();
  updateMeters();
  // Some browsers restrict the History API when the offline file is opened directly.
  if (location.hash) {
    try { history.replaceState(null, '', location.href.split('#')[0]); }
    catch { location.replace('#'); }
  }
  showPage();
  window.scrollTo(0, 0);
  $('#welcome-title').focus({preventScroll:true});
}

$('#reset').onclick = () => showResetPrompt(false);
$('#reset-confirm').onclick = () => showResetPrompt(true);
$('#close-reset').onclick = $('#reset-cancel').onclick = () => resetDialog.close();
resetDialog.onclick = event => {
  if (event.target === resetDialog && !resetDialog.matches(':hover')) resetDialog.close();
};
$('#reset-yes').onclick = () => {
  if (!resetDialog.open || $('#reset-yes').hidden) return;
  let cleared = false;
  try {
    localStorage.removeItem(storageKey);
    cleared = true;
    canStore = true;
  } catch {
    // Private browsing can block storage even when in-memory plans still work.
  }
  resetView();
  message(cleared ? 'Planner reset. All progress cleared.'
    : 'Session reset. Browser storage is blocked, so older saves may return on reload.');
};

function row(pick, index, plan, option = false) {
  const { id, extra, why, believer } = pick;
  const movie = catalog.titles[id] ?? pick;
  const watched = state.seen.includes(id);
  const added = state.extras.includes(id);
  const change = added ? 'Remove' : 'Add';
  const label = believer ? 'True Believer' : extra ? 'Extra' : 'Essential';
  const badge = believer ? 'fan' : extra ? 'bonus' : '';
  const info = pick.selection || movie.episode || movie.year;
  const minutes = pick.minutes ?? movie.minutes;
  const remaining = minutes - plan.left;
  const hint = watched ? 'Already watched' : added ? 'In your watchlist' : remaining > 0 ? duration(remaining) + ' over budget if added' : 'Fits your budget';
  return `<li data-movie="${id}" class="film ${watched ? 'watched' : ''} ${option ? 'extra' : ''}">
    ${option ? '' : `<span class="order">${String(index + 1).padStart(2, '0')}</span>`}
    <img alt="" src="${thumbnail(pick.cover || id)}" width="76" height="114">
    <div class="details">
      <div class="title"><h3>${movie.title}</h3>${option ? '' : `<span class="tag ${badge}">${label}</span>`}</div>
      <p class="metadata">${info} <span>·</span> ${duration(minutes)}</p>
      ${pick.characters ? '<p class="characters"></p>' : ''}
      <p class="why">${why}</p>
      ${option ? `<small>${hint}</small>` : ''}
      ${!option && extra && state.target !== 'doom' ? `<button class="remove" data-extra="${id}">${believer ? 'Remove from watchlist' : 'Remove extra'}</button>` : ''}
    </div>
    ${option ? `<button class="add" data-extra="${id}" aria-label="${change} ${movie.title}">${icon(added ? 'minus' : 'plus')}<span>${change}</span></button>`
    : `<button class="seen" aria-pressed="${watched}" aria-label="Watched ${movie.title}" title="${watched ? 'Mark as unwatched' : 'Mark as watched'}" data-seen="${id}">${icon('check')}</button>`}
  </li>`;
}

const doomPicks = new Map();
function setupDoom(target) {
  const fixed = target === 'doom';
  const movies = fixed ? doomRun(catalog, isPureFan(catalog, state)) : catalog.plans[target];
  doomPicks.clear();
  $('#team').length = 1;
  for (const pick of fixed ? movies : [...movies, ...catalog.trueBelievers[target]]) doomPicks.set(pick.id, pick);
  const teams = new Set(movies.flatMap(p => p.teams));
  for (const team of [...teams].sort()) $('#team').add(new Option(team, team));
  $('#full-run span').textContent = fixed ? 'Pure Fan' : 'Full run';
  $('#character').placeholder = fixed ? 'Find a character or title' : 'Find a character or movie';
  $('#character').setAttribute('aria-label', $('#character').placeholder);
  for (const full of [true, false]) {
    const picks = fixed ? doomRun(catalog, full) : movies.filter(p => full || !p.extra);
    const minutes = picks.reduce((sum, p) => sum + (p.minutes ?? catalog.titles[p.id].minutes), 0);
    const button = $(full ? '#full-run' : '#essentials');
    const seasons = fixed ? catalog.doomSeasons.length : 0;
    const count = (picks.length - seasons) + ' films' + (seasons ? ' + ' + seasons + ' seasons' : '');
    button.querySelector('small').innerHTML = `${count} <span class="run-time">${duration(minutes)}</span>`;
    button.onclick = () => {
      if (fixed) {
        location.hash = full ? 'plan/doom/full' : 'plan/doom';
        return;
      }
      const fans = catalog.trueBelievers[target].filter(p => state.extras.includes(p.id));
      state.extras = [...doomExtras(catalog, full, target), ...fans.map(p => p.id)];
      render();
    };
  }
  $('#character').oninput = filterDoom;
  $('#team').onchange = filterDoom;
  $('#clear-doom').onclick = () => {
    $('#character').value = '';
    $('#team').value = '';
    filterDoom();
    $('#character').focus();
  };
}

// Filters change visibility only. The budget and checkmarks always cover the entire plan.
function filterDoom() {
  const team = $('#team').value;
  const query = $('#character').value.trim();
  const filtering = Boolean(team || query);
  let count = 0;
  for (const item of document.querySelectorAll('#planner li[data-movie]')) {
    const id = item.dataset.movie;
    const pick = doomPicks.get(id);
    const names = doomHighlights(pick, catalog.titles[id] ?? pick, team, query);
    item.hidden = !names;
    if (names) item.querySelector('.characters').textContent = names.join(' · ');
    if (!item.hidden && item.parentElement.id === 'list') count++;
  }
  $('#optional').hidden = !$('#options li:not([hidden])');
  $('#believers').hidden = !$('#fan-picks li:not([hidden])');
  $('#filtered').hidden = !filtering;
  $('#series').hidden = filtering || state.target === 'doom';
  $('#filtered span').textContent = count ? count + ' in your plan · Budget covers the whole list'
    : $('#optional').hidden && $('#believers').hidden ? 'No matches. Try another name or team.'
    : 'No matches in your plan. See extra picks below.';
}

function renderStart(movie, plan) {
  const standalone = !catalog.plans[state.target].length && !plan.included.length;
  $('#planner').classList.toggle('standalone', standalone);
  $('#heading').textContent = standalone ? 'Start here' : 'Your watchlist';
  $('#intro').textContent = standalone ? movie.start : (plan.included.length
    ? 'Watch these in order before ' + movie.title + '.'
    : 'No required viewing. Add an optional pick below for more background.');
  $('#progress').hidden = !plan.included.length;
  $('#next').hidden = !standalone;
  $('#budget-label').textContent = standalone ? (movie.series ? 'Series length' : 'Movie runtime') : 'Time budget';
  if (canStore) $('.note').textContent = standalone ? 'No prep needed.' : 'Budget covers the watchlist only.';
  if (standalone) {
    const followups = Object.keys(catalog.plans).filter(id =>
      catalog.plans[id].some(p => p.id === state.target));
    followups.sort((a,b) => catalog.titles[a].year - catalog.titles[b].year);
    $('#next').innerHTML = followups.length ? '<h3>Watch next</h3>' + followups.slice(0,3).map(id =>
      `<a href="#plan/${id}"><img alt="" width="44" height="66" src="${thumbnail(id)}">${catalog.titles[id].title}${icon('right')}</a>`
    ).join('') : '<a href="#">Browse more titles ' + icon('right') + '</a>';
  }
}

function backdrop(id) {
  const movie = catalog.titles[id];
  return movie.art || movie.backdrop || (id === 'loki' ? 'loki-show' : id);
}

const doomReward = 'DOOM HAS MET HIS MATCH';
function buildMeters() {
  const coreFilms = catalog.plans.doom.filter(p => !p.extra).length;
  const extraFilms = catalog.plans.doom.length - coreFilms;
  for (const banner of document.querySelectorAll('.doom-banner')) {
    const pure = banner.dataset.run === 'full';
    const label = pure ? 'Pure Fan' : 'Essential';
    const description = pure
      ? `Watch ${coreFilms} core movies, ${extraFilms} extras and both seasons of Loki.`
      : `Watch the ${coreFilms} core movies and both seasons of Loki.`;
    const link = banner.matches('a');
    const art = pure ? imageURL('god-emperor', 'webp') : imageURL(backdrop('doom') + '-wide');
    banner.innerHTML = `
      <img class="doom-art" loading="lazy" src="${art}" alt="">
      <div class="doom-meter">
        <h2>${icon('doom')}${label} <span>Doomsday</span></h2>
        <p>${description}</p>
        <strong class="doom-percent" aria-hidden="true"></strong>
        <span class="doom-total" aria-hidden="true"></span>
        <div class="doom-bar" role="progressbar" aria-label="${label} Doomsday"><div></div></div>
        ${pure ? '<div class="doom-reward"></div>' : ''}
      </div>
      ${link ? `<span class="doom-open">${pure ? 'Open full run' : 'Open essentials'} ${icon('right')}</span>` : ''}`;
  }
  updateMeters();
}

function updateMeters() {
  const counters = doomCounters(catalog, watchedTitles);
  for (const meter of document.querySelectorAll('.doom-banner')) {
    const { watched, total, percent } = counters[meter.dataset.run];
    meter.querySelector('.doom-percent').textContent = percent + '%';
    const count = `${watched} of ${total} watched`;
    meter.querySelector('.doom-total').textContent = count;
    const bar = meter.querySelector('.doom-bar');
    bar.style.setProperty('--movies', total);
    bar.style.setProperty('--filled', watched);
    bar.setAttribute('aria-valuenow', percent);
    bar.setAttribute('aria-valuetext', `${percent}% · ${count}`);
    const reward = meter.querySelector('.doom-reward');
    if (reward) {
      const remaining = total - watched;
      reward.classList.toggle('unlocked', counters.unlocked);
      reward.innerHTML = counters.unlocked ? icon('unlocked') + doomReward
        : icon('lock') + `Locked · ${remaining} left`;
    }
  }
  return counters;
}

function toggleWatched(id) {
  if (watchedTitles.has(id)) watchedTitles.delete(id);
  else watchedTitles.add(id);
  if (doomRun(catalog, true).some(pick => pick.id === id)) {
    const { essential, full, unlocked } = updateMeters();
    const live = $('#doom-live').getBoundingClientRect();
    if (unlocked) {
      message(doomReward);
      return true;
    }
    if ($('#doom-live').hidden || live.bottom < 0 || live.top > innerHeight) {
      message(`Doomsday · Essential ${essential.percent}% · Pure Fan ${full.percent}%`);
    }
  }
  return false;
}

$('#mark-target').onclick = () => {
  toggleWatched(state.target);
  render();
};

function render() {
  state = checkedPlan(state);
  const plan = makePlan(catalog, state);
  const movie = catalog.titles[state.target];
  const image = backdrop(state.target);
  $('#backdrop').dataset.movie = image;
  $('#backdrop').src = imageURL(image + '-wide');
  $('#target').textContent = movie.title;
  const checked = watchedTitles.has(state.target);
  const type = movie.episode ? 'episode' : movie.series ? 'show' : 'movie';
  $('#mark-target').setAttribute('aria-pressed', checked);
  $('#mark-target span').textContent = checked ? 'Watched' : 'Mark ' + type + ' watched';
  $('#mark-target').setAttribute('aria-label', 'Watched ' + movie.title);
  const finished = completed(state.target, plan, watchedTitles);
  const badge = $('#completed-stamp');
  if (finished && !badge.firstChild) badge.innerHTML = stamp;
  if (!finished) badge.replaceChildren();
  $('#target').classList.toggle('long', movie.title.length > 25 || /Quantumania|Thunderbolts|Frankenstein/i.test(movie.title));
  if (movie.art) {
    $('#details').textContent = releaseLabel(movie) + '   ·   ' + countdown(movie);
    $('#score').href = movie.source;
    $('#score').textContent = 'Source ↗';
  } else {
    $('#details').textContent = titleDetails(movie).join('   ·   ');
    const score = ratings.scores[movie.imdb];
    $('#score').href = 'https://www.imdb.com/title/' + movie.imdb + '/';
    $('#score').innerHTML = score ? icon('star') + score.toFixed(1) + ' IMDb' : 'View on IMDb';
  }
  renderStart(movie, plan);
  if (movie.intro) $('#intro').textContent = movie.intro;
  $('#progress').textContent = plan.watched + ' of ' + plan.included.length + ' watched';
  $('#list').innerHTML = plan.included.map((p, i) => row(p, i, plan)).join('');
  $('#optional').hidden = !plan.options.length;
  $('#options').innerHTML = plan.options.map((p, i) => row(p, i, plan, true)).join('');
  $('#fan-picks').innerHTML = plan.believers.map((p, i) => row(p, i, plan, true)).join('');
  if (isSaga(state.target)) {
    const event = movie.title.slice('Avengers: '.length);
    $('#target').innerHTML = 'Avengers: <span>' + event + '</span>';
    $('#heading').textContent = 'Road to ' + event;
    $('#intro').textContent = movie.intro || (isPureFan(catalog, state)
      ? `Watch all ${catalog.plans.doom.length} movies and both seasons of Loki in release order.`
      : 'Watch the 14 essential movies and both seasons of Loki. Start Loki after Endgame.');
    $('#full-run').setAttribute('aria-pressed', state.target === 'doom' ? isPureFan(catalog, state) : !plan.options.length);
    $('#essentials').setAttribute('aria-pressed', !plan.included.some(p => p.extra && !p.believer));
    filterDoom();
  }

  const hours = +(state.budget / 60).toFixed(2);
  $('#hours').max = maxHours(state.target);
  $('#hours').value = hours;
  $('#hours').style.width = Math.max(1.2, String(hours).length * .65) + 'em';
  $('#unit').textContent = hours === 1 ? 'hour' : 'hours';
  $('#minus').disabled = !state.budget;
  $('#plus').disabled = hours >= maxHours(state.target);
  const over = plan.left < 0;
  const fraction = plan.minutes ? Math.min(100, 100 * plan.minutes / (state.budget || 1)) : 0;
  const showShortfalls = state.target === 'secretwars' && plan.shortfall && plan.minutes > plan.essentials;
  const status = isPureFan(catalog, state) && over ? 'Pure Fan needs ' + duration(-plan.left) + ' more'
    : showShortfalls ? 'Plan needs ' + duration(-plan.left) + ' more<br>Essentials need ' + duration(plan.shortfall) + ' more'
    : plan.shortfall ? 'Essentials need ' + duration(plan.shortfall) + ' more'
    : over ? 'Remove extras or add ' + duration(-plan.left)
    : !plan.included.length ? 'No prep needed'
    : !plan.minutes ? 'All caught up!'
    : !plan.left ? 'Fits your budget exactly' : duration(plan.left) + ' to spare';
  $('#summary').className = over ? 'over' : '';
  $('#summary').innerHTML = movie.start && !plan.included.length ? (movie.series ? movie.episodes + ' episodes' : duration(movie.minutes)) : `
    <div class="total">Remaining runtime <strong>${duration(plan.minutes)}</strong></div>
    <div class="track"><div style="width:${fraction}%"></div></div>
    <div class="status">${icon(over ? 'alert' : 'ok')}${status}</div>`;
  const saved = saves[state.target];
  const same = Boolean(saved) && JSON.stringify(checkedPlan(saved)) === JSON.stringify(state);
  const action = same ? 'View watchlist' : saved ? 'Update watchlist' : 'Save to watchlist';
  $('#save').innerHTML = icon(same ? 'ok' : 'bookmark') + '<span>' + action + '</span>';
  $('#save').classList.toggle('is-saved', same);
  $('#save').onclick = same ? () => { location.hash = 'watchlist'; } : saveWatchlist;
  $('#count').textContent = Object.keys(saves).length || '';
  persist();
}

function setBudget(minutes) {
  state.budget = Math.min(maxHours(state.target) * 60, Math.max(0, Math.round(minutes)));
  render();
}
$('#minus').onclick = () => setBudget(state.budget - 30);
$('#plus').onclick = () => setBudget(state.budget + 30);
$('#hours').onchange = event => {
  const hours = event.target.valueAsNumber;
  if (Number.isFinite(hours) && hours >= 0 && hours <= maxHours(state.target)) setBudget(hours * 60);
  else {
    message('Enter a budget between 0 and ' + maxHours(state.target) + ' hours.');
    render();
  }
};
$('#hours').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
$('#hours').onfocus = e => e.target.select();

$('.watchlist').onclick = event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { seen, extra } = button.dataset;
  if (!seen && !extra) return;
  const sameSection = button.closest('#fan-picks') ? '#fan-picks ' : '';
  const list = seen ? state.seen : state.extras;
  const id = seen || extra;
  const index = list.indexOf(id);
  const wasComplete = Boolean($('#completed-stamp').firstChild);
  let unlocked = false;
  if (seen && (state.target === 'doom' || !isShow(catalog.titles[id]))) unlocked = toggleWatched(id);
  else if (index < 0) list.push(id);
  else list.splice(index, 1);
  render();
  if (!unlocked && !wasComplete && $('#completed-stamp').firstChild) message('MARVELIZED · ' + catalog.titles[state.target].title + ' completed!');
  else if (extra) message(catalog.titles[id].title + (index < 0 ? ' added to watchlist' : ' removed'));
  const next = seen ? $('[data-seen="' + id + '"]') : $(sameSection + '[data-extra="' + id + '"]');
  if (event.detail === 0 || seen) next.focus({ preventScroll: event.detail !== 0 });
};

function modal(title, html) {
  $('#content').onclick = null;
  $('#dialog-title').textContent = title;
  $('#content').innerHTML = html;
  if (!dialog.open) dialog.showModal();
}
$('#close').onclick = () => dialog.close();
dialog.onclick = e => { if (e.target === dialog && !dialog.matches(':hover')) dialog.close(); };
$('#help').onclick = () => modal('How it works', `
  <h3>Choose your next watch</h3><p>Pick a poster to see what to watch first. The time below each poster covers the essentials only, excluding the movie or show you picked. For TV recommendations, check the season or episode listed beside the runtime.</p>
  <h3>Upcoming movies</h3><p>Choose Upcoming for U.S. release dates and spoiler-free prep guides. Follow the source link on a plan to check for schedule changes.</p>
  <h3>Doomsday and Secret Wars</h3><p>Search for a character or filter by team without changing your budget. Switching runs keeps your checkmarks.</p>
  <h3>Set your time budget</h3><p>Type hours or adjust by 30 minutes. The essentials stay visible even if you need more time.</p>
  <h3>Doomsday completion</h3><p>Essentials covers 14 films and both seasons of Loki. Pure Fan adds 40 more films. Check off all 56 to unlock the reward. Each Loki season counts toward both runs.</p>
  <h3>Get Marvelized</h3><p>Check off the picks in your plan and mark the main title watched to earn the stamp. Only extras you add count. The main title stays outside your time budget.</p>
  <h3>True Believers</h3><p>Look for character history, callbacks and alternate adaptations. These picks only count toward your budget when you add them.</p>
  <h3>My watchlist</h3><p>Choose Save to watchlist to keep a copy in this browser. After changing your picks, TV recommendations or budget, choose Update watchlist. Open My watchlist to check your progress, return to a saved title or remove a plan.</p>`);
$('#change').onclick = () => {
  const ids = Object.keys(catalog.plans);
  const choices = ids.map(id => {
    const movie = catalog.titles[id];
    const meta = movie.art ? releaseLabel(movie) : titleDetails(movie).join(' · ');
    return `<div class="choice">
      <button data-id="${id}"><img loading="lazy" width="46" height="69" alt="" src="${thumbnail(id)}">
      <span>${movie.title}<small>${meta}</small></span>${icon(state.target === id ? 'check' : 'right')}</button>
    </div>`;
  }).join('');
  const search = `<label class="search">${icon('search')}<input id="find" type="search" placeholder="Search titles" aria-label="Search titles"></label><p id="no-match" hidden>No titles found.</p>`;
  modal('Choose your next watch', search + choices);
  dialog.scrollTop = 0;
  $('#find').oninput = event => {
    let found = false;
    for (const button of dialog.querySelectorAll('[data-id]')) {
      const match = matches(catalog.titles[button.dataset.id], event.target.value);
      button.parentElement.hidden = !match;
      if (match) found = true;
    }
    $('#no-match').hidden = found;
  };
  $('#find').focus();
  $('#content').onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    const id = button.dataset.id;
    dialog.close();
    if (location.hash === '#plan/' + id) showPage();
    else location.hash = 'plan/' + id;
  };
};

function saveWatchlist() {
  const updating = Boolean(saves[state.target]);
  saves[state.target] = structuredClone(state);
  render();
  message(canStore ? (updating ? 'Watchlist updated' : 'Added to my watchlist') : 'Saved for this session only');
}

function savedPlan(id) {
  const movie = catalog.titles[id];
  const saved = saves[id];
  const plan = makePlan(catalog, checkedPlan(saved));
  const size = plan.included.length;
  const ready = plan.watched === size;
  const kind = isShow(movie) ? 'show' : 'movie';
  const title = movie.episode ? movie.title + ' · S1 E1' : movie.title;
  const progress = size
    ? `${plan.watched} of ${size} watched · ${ready ? 'Prep complete' : duration(plan.minutes) + ' left'}`
    : 'No prep needed';
  return `<li class="saved-plan" data-kind="${kind}">
    <a href="#plan/${id}${isPureFan(catalog, saved) ? '/full' : ''}" data-plan="${id}">
      <img class="saved-scene" loading="lazy" src="${imageURL(backdrop(id) + '-wide')}" alt="">
      <img class="saved-poster" loading="lazy" src="${thumbnail(id)}" alt="" width="124" height="186">
      ${completed(id, plan, watchedTitles) ? stamp : ''}
      <div class="saved-copy">
        <small>${icon(kind)} ${kind === 'show' ? 'TV show' : 'Movie'} · ${movie.year}
          ${size ? `<span>${icon('clock')}${duration(saved.budget)} budget</span>` : ''}
        </small>
        <h3>${title}</h3>
        <p class="saved-progress${ready ? ' ready' : ''}">${ready ? icon('ok') : ''}${progress}</p>
        ${size ? `<div class="track" aria-hidden="true"><div style="width:${100 * plan.watched / size}%"></div></div>` : ''}
        <span class="open-plan">Open plan ${icon('right')}</span>
      </div>
    </a>
    <button data-delete="${id}" aria-label="Remove ${title} from my watchlist" title="Remove from watchlist">${icon('trash')}</button>
  </li>`;
}

function filterWatchlist(kind) {
  for (const button of document.querySelectorAll('#saved-filters button')) {
    button.setAttribute('aria-pressed', button.dataset.kind === kind);
  }
  for (const row of document.querySelectorAll('#saved-plans li')) {
    row.hidden = kind !== 'all' && row.dataset.kind !== kind;
  }
}

function buildWatchlist(kind = 'all') {
  for (const img of document.querySelectorAll('.collection-art img:not([src])')) {
    img.src = imageURL(img.dataset.art + '-wide');
  }
  const ids = Object.keys(saves).reverse();
  const shows = ids.filter(id => isShow(catalog.titles[id])).length;
  const movies = ids.length - shows;
  const empty = !ids.length;
  const summary = $('#watchlist-summary');
  $('#collection-title').textContent = empty ? 'Pick your first title' : 'Saved plans';
  $('#starter-titles').hidden = !empty;
  $('#saved-plans').hidden = empty;
  $('#saved-filters').hidden = !shows || !movies;
  $('#saved-plans').innerHTML = ids.map(savedPlan).join('');
  if (empty) {
    summary.innerHTML = 'Pick a movie or TV show, then choose <strong>Save to watchlist</strong> to keep your plan here.';
    $('#starter-titles').innerHTML = ['dpw', 'loki', 'nwh', 'bornagain', 'endgame', 'x97']
      .map(id => poster(id)).join('');
    return;
  }
  summary.innerHTML = [
    movies && `<span>${icon('movie')}${movies} movie${movies === 1 ? '' : 's'}</span>`,
    shows && `<span>${icon('show')}${shows} TV show${shows === 1 ? '' : 's'}</span>`
  ].filter(Boolean).join('');
  filterWatchlist($('#saved-filters').hidden ? 'all' : kind);
}

$('#saved-filters').onclick = event => {
  const button = event.target.closest('button');
  if (button) filterWatchlist(button.dataset.kind);
};

$('#saved-plans').onclick = event => {
  const link = event.target.closest('[data-plan]');
  if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    // Reopen the saved copy even if this title also has unsaved edits.
    state = structuredClone(saves[link.dataset.plan]);
  }
  const button = event.target.closest('[data-delete]');
  if (!button) return;
  const id = button.dataset.delete;
  const title = catalog.titles[id].title;
  modal('Remove from watchlist?', `
    <p>This will remove your saved plan for <strong>${title}</strong> from this browser.</p>
    <div class="remove-actions">
      <button id="cancel-remove" autofocus>Cancel</button>
      <button id="confirm-remove">Remove plan</button>
    </div>`);
  $('#cancel-remove').onclick = () => dialog.close();
  $('#confirm-remove').onclick = () => {
    dialog.close();
    delete saves[id];
    persist();
    $('#count').textContent = Object.keys(saves).length || '';
    buildWatchlist($('#saved-filters [aria-pressed=true]').dataset.kind);
    $('#collection-title').focus();
    message(canStore ? title + ' removed' : 'Removed for this session only');
  };
};

async function loadData() {
  if (offline) return offline;
  const [response, snapshot] = await Promise.all([
    fetch('./catalog.json'),
    fetch('./ratings.local.json').then(r => r.ok ? r.json() : null).catch(() => null)
  ]);
  if (!response.ok) throw new Error('Catalog unavailable');
  return { catalog: await response.json(), snapshot };
}

async function start() {
  const data = await loadData();
  catalog = data.catalog;
  addReleases(catalog);
  const snapshot = data.snapshot;
  if (snapshot?.scores && snapshot.date) ratings = snapshot;
  let stored;
  try { stored = JSON.parse(localStorage.getItem(storageKey)); } catch {}
  loadProgress(stored);
  buildMeters();
  $('#reset').disabled = false;
  window.addEventListener('storage', event => {
    if (event.key === storageKey && event.newValue === null) {
      resetView();
      message('Planner reset in another tab.');
    }
  });
  window.addEventListener('hashchange', showPage);
  showPage();
  $('#loading').hidden = true;
}
start().catch(error => {
  console.error(error);
  $('#loading').textContent = 'Couldn’t load the planner. Reload the page or rebuild the offline copy with npm run offline.';
});
