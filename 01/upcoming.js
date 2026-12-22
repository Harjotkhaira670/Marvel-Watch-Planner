// U.S. theatrical dates. A missing date is deliberate, not a placeholder release.
const guide = 'https://www.gamesradar.com/marvel-phase-6-movies-shows/';
const comicCon = 'https://thewaltdisneycompany.com/news/marvel-studios-comic-con-2026/';
export const releases = {
  beyond: {
    title: 'Spider-Man: Beyond the Spider-Verse', date: '2027-06-18', art: 'across',
    source: 'https://www.sonypicturesanimation.com/projects/films/spider-man-beyond-spider-verse',
    intro: 'Follow Miles and Gwen through the first two Spider-Verse films in order.',
    picks: [
      {id:'into', why:'Meet Miles, his family and the Spider-People who teach him to trust his own instincts.'},
      {id:'across', why:'Meet the Spider Society and learn why Miles questions its rules about what has to happen.'},
      {id:'nwh', extra:true, why:'Compare how the live-action Spider-Men handle crossing into another universe.'}
    ],
    fans: [
      {id:'spider', why:'Look for familiar shots that the animated Peter plays for laughs in his introduction.'},
      {id:'amazing', why:'Compare Gwen Stacy’s life in this version of New York with the one Miles knows.'}
    ]
  },
  secretwars: {
    title: 'Avengers: Secret Wars', date: '2027-12-17', art: 'endgame', source: guide,
    intro: 'Follow the multiverse from Endgame to Doomsday in six films, or take the full journey with every team.'
  },
  newxmen: {
    title: 'X-Men', date: '2028-05-05', art: 'days',
    source: 'https://thewaltdisneycompany.com/news/d23-2026-disney-entertainment-showcase/',
    intro: 'Meet the mutants in earlier adaptations. The new team gets its own start, so every pick is optional.',
    picks: [
      {id:'xmen', extra:true, why:'Visit Xavier’s school through Rogue’s eyes and meet Scott, Jean and Storm.'},
      {id:'firstclass', extra:true, why:'Meet a younger Xavier and see how Emma Frost uses her telepathy.'},
      {id:'brandnew', extra:true, why:'Catch up with Peter Parker’s corner of the MCU for a connection to Jean Grey.'}
    ],
    fans: [
      {id:'days', why:'Compare two generations of Charles Xavier as Logan moves between eras.'},
      {id:'apocalypse', why:'See how another class of students brings Scott, Jean and Storm together.'}
    ]
  },
  newrider: {
    title: 'Ghost Rider', date: '2028-07-28', art: 'rider', source: guide,
    intro: 'The earlier Ghost Rider films are optional. Try them for a look at how the legend has changed on screen.',
    picks: [
      {id:'rider', extra:true, why:'Meet Johnny Blaze and see what the Spirit of Vengeance asks of its host.'},
      {id:'rider2', extra:true, why:'Compare the darker version of the Rider and the way Johnny handles the curse.'}
    ],
    fans: [
      {id:'blade', why:'Visit the vampire underworld for another Marvel hero with one foot in the darkness.'},
      {id:'wolf', why:'See how Marvel Studios uses old monster movies to tell a supernatural story.'}
    ]
  },
  panther3: {
    title: 'Black Panther 3', date: '2028-12-15', art: 'wakanda', source: comicCon,
    intro: 'Follow the people of Wakanda and the legacy of the Black Panther.',
    picks: [
      {id:'civil', extra:true, why:'Meet T’Challa as a prince facing a decision about justice.'},
      {id:'panther', why:'Learn how Wakanda chooses a leader and what the mantle means to its people.'},
      {id:'infinity', extra:true, why:'Watch Wakanda open its borders to allies in a moment of crisis.'},
      {id:'wakanda', why:'Follow Shuri and M’Baku as Wakanda encounters Namor’s undersea kingdom.'},
      {id:'doom', extra:true, why:'Catch up with Wakanda’s part in the wider Avengers story.'}
    ],
    fans: [
      {id:'ultron', why:'Trace an early mention of Wakandan vibranium and meet Ulysses Klaue.'},
      {id:'ultimate2', why:'Compare an animated take on T’Challa and the Avengers defending Wakanda.'}
    ]
  },
  shang2: {
    title: 'Shang-Chi 2', date: null, art: 'shang', source: guide,
    intro: 'Start with the story of Shang-Chi’s family and the Ten Rings. The sequel has no announced release date.',
    picks: [
      {id:'iron3', extra:true, why:'Meet Trevor Slattery and hear an earlier version of the Mandarin story.'},
      {id:'shang', why:'Meet Shang-Chi and Xialing, then stay for the discussion about the rings after the credits.'},
      {id:'doom', extra:true, why:'See where Shang-Chi fits among the Avengers and their allies.'}
    ],
    fans: [
      {id:'iron', why:'Spot the Ten Rings insignia at the very beginning of Tony Stark’s story.'},
      {id:'strange', why:'Meet Wong in the library of Kamar-Taj before his unusual night out in Macau.'}
    ]
  }
};

export function releaseLabel(movie) {
  if (!movie.date) return 'Date to be announced';
  return new Date(movie.date + 'T00:00:00').toLocaleDateString('en-US', {dateStyle:'long'});
}

export function countdown(movie, today = new Date()) {
  if (!movie.date) return 'In development';
  const start = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const days = (Date.parse(movie.date) - start) / 86400000;
  if (days < 0) return 'Release date passed';
  if (!days) return 'Opens today';
  return days === 1 ? 'Opens tomorrow' : days + ' days to go';
}

// Keep future targets out of runtime calculations. Only their prep films have runtimes.
export function addReleases(catalog) {
  for (const [id, {picks, fans, ...movie}] of Object.entries(releases)) {
    catalog.titles[id] = {...movie, year: movie.date?.slice(0,4) || 'TBA'};
    if (picks) {
      catalog.plans[id] = picks;
      catalog.trueBelievers[id] = fans;
    }
  }
  const core = new Set(['endgame','nwh','madness','dpw','firststeps']);
  catalog.plans.secretwars = catalog.plans.doom.map(pick => ({...pick, extra: !core.has(pick.id)}));
  catalog.plans.secretwars.push({
    id:'doom', teams:['Avengers','Fantastic Four','X-Men','Thunderbolts','Wakanda & Talokan','Multiverse'],
    characters:['Doctor Doom','Thor','Captain America','Sam Wilson','Bucky Barnes','Reed Richards','Sue Storm',
      'Ben Grimm','Johnny Storm','Shuri','M’Baku','Namor','Professor X','Magneto','Mystique','Cyclops',
      'Gambit','Nightcrawler','Beast','Loki','Ant-Man','Shang-Chi','Yelena Belova','Red Guardian','Ghost','John Walker','Bob'],
    why:'Finish with the confrontation that brings the Avengers, X-Men and Fantastic Four together against Doctor Doom.'
  });
  catalog.trueBelievers.secretwars = catalog.trueBelievers.doom;
}
