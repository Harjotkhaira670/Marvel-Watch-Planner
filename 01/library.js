// Ignore punctuation so "spiderman" also finds "Spider-Man".
const normalize = text => text.toLowerCase().replaceAll('&', 'and').replace(/[^a-z0-9]/g, '');

export const isShow = movie => Boolean(movie.episode || movie.series);

export function matches(movie, query) {
  const searchText = normalize([movie.title, movie.year, movie.episode || '', movie.series || ''].join(' '));
  return query.trim().split(/\s+/).every(term => searchText.includes(normalize(term)));
}

export function libraryIds(catalog, scores, filter, query) {
  const titles = catalog.titles;
  const ids = Object.keys(catalog.plans).filter(id => {
    const movie = titles[id];
    if (filter === 'rated' && !Number.isFinite(scores[movie.imdb])) return false;
    if (filter === 'movie' && isShow(movie)) return false;
    if (filter === 'show' && !isShow(movie)) return false;
    return matches(movie, query);
  });
  if (filter === 'rated') {
    ids.sort((a, b) => scores[titles[b].imdb] - scores[titles[a].imdb]
      || titles[a].title.localeCompare(titles[b].title));
  }
  return ids;
}
