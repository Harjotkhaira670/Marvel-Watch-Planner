# Marvel Watch Planner

## [Launch the live website](https://harjotkhaira670.github.io/Marvel-Watch-Planner/)

Try the planner in your browser. No installation required.

**Work in progress.** Pick a Marvel title, set a time budget and get a spoiler-free watchlist. The planner saves checkmarks and time budgets in your browser. No sign-in or API key is needed.

## Quick start

With Node.js and npm installed, run these commands in the project folder after cloning.

```sh
npm test
npm run offline
```

Open **Marvel Watch Planner.html** in Safari or your preferred browser. The build includes the artwork and catalog. IMDb rankings are [optional](#imdb-ratings).

## Using the planner

Choose a poster to see what to watch first. The time below it covers the essentials only. You can search by title or year, browse movies and TV, or select **Rated (IMDb)** to see scored titles from highest to lowest.

The film catalog covers 108 movies and specials from Marvel Studios, Sony, Fox and earlier adaptations. It draws from the main feature-film lists in [films based on Marvel Comics](https://en.wikipedia.org/wiki/List_of_films_based_on_Marvel_Comics_publications).

Enter your available hours, check off titles you’ve seen and add extras. Choose **Save to watchlist** to keep a copy in this browser. Movie checkmarks sync automatically across plans. Choose **Update watchlist** to keep changes to your budget, extras or TV episode selections.

Use the watched button beside **Change title** for the main movie or show. Finish that title and all the picks in your plan to earn the **MARVELIZED** stamp. Unselected extras don’t count. The main title stays outside the prep budget.

Open **My watchlist** in the header to see your saved plans, progress, time left and budget. When you have both movies and TV shows, you can filter by type. Select **Open plan** to return to a saved copy. The trash button asks for confirmation before removing it. **Browse library** takes you back to the catalog, and the Marvel Watch Planner logo takes you home.

To start over, choose **Reset** between **How it works** and **My watchlist**. Review the warning and select **Confirm**. Only **Yes, reset** on the second screen clears this planner’s saved plans, checkmarks, extras, budgets, stamps and rewards in this browser. You’ll return to the homepage with a seven-hour budget and both Doomsday counters at 0%. Cancel or press Escape at either step to keep your progress.

**True Believers** gives each title two optional recommendations for spotting callbacks, exploring character history or comparing adaptations. Add a pick to include its runtime. Check it off or remove it to free up time.

## TV shows

The TV filter includes 34 live-action series, 49 animated series, 14 short-form series, six documentary series and the existing Loki premiere. Search by title, year or category. Each series opens a spoiler-free guide. When a recommendation covers a specific season or episode, only that selection counts toward the time budget.

The December 2026 snapshot follows the live-action and animated series in the [Marvel television list](https://en.wikipedia.org/wiki/List_of_television_series_based_on_Marvel_Comics_publications), plus selected documentaries and shorts. One-off specials remain in Movies. Unreleased projects, unaired pilots, separate publishing imprints and direct-to-video motion comics are outside this list. Episode totals can vary when services split paired segments. Most artwork and episode runtimes come from [TMDB](https://www.themoviedb.org/). Additional listings and artwork come from [TVmaze](https://www.tvmaze.com/) under [CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/). Some shorts share artwork with their parent franchise.

## Upcoming movies

Open **Upcoming** for a U.S. release calendar and a watchlist for each film. **Secret Wars** has a six-film shortcut and a 55-film marathon ending with Doomsday. These are fan recommendations. The artwork comes from earlier films in the same franchises. Only the prep titles contribute to the runtime.

The countdown uses your local calendar date when you open the page. The release schedule is a snapshot checked December 18, 2026. Update the dates and source links in [upcoming.js](upcoming.js) and rebuild the offline file if the schedule changes. The guides draw on [Sony Pictures Animation](https://www.sonypicturesanimation.com/projects/films/spider-man-beyond-spider-verse), Disney’s [Comic-Con](https://thewaltdisneycompany.com/news/marvel-studios-comic-con-2026/) and [D23](https://thewaltdisneycompany.com/news/d23-2026-disney-entertainment-showcase/) announcements, and the [GamesRadar Marvel release guide](https://www.gamesradar.com/marvel-phase-6-movies-shows/).

## Road to Doomsday

**Doomsday** and its movie poster open **Essentials** (`#plan/doom`). This list has 14 movies plus two separate Loki season checkmarks after Avengers: Endgame. The total is 41h 25m. The [TVmaze episode guide](https://www.tvmaze.com/shows/41007/loki/episodeguide) gives 4h 45m for season 1 and 5h 9m for season 2. Checking the Loki pilot elsewhere leaves the season checkmarks alone.

**Pure Fan Doomsday** (`#plan/doom/full`) includes all 54 movies and both seasons of Loki, totaling 124h 19m. Season 1 comes before Black Widow and season 2 before The Marvels. Each season counts toward both guides. Finish all 56 to unlock the reward beneath the white banner. The God Emperor Doom comic panel is from [Marvel Comics via Liberty Entertainment](https://libertyentertain.com/god-emperor-doom-secret-wars-storyline/).

My watchlist displays both counters. Each guide displays its own counter. Switching runs and filtering by team preserve your checks. Removing a saved plan keeps your viewing history. Unchecking any movie or either Loki season relocks the Pure Fan reward.

The 14 core films come from the [Disney+ countdown](https://www.disneyplus.com/explore/articles/countdown-to-avengers-doomsday), using the standard Endgame runtime. The full movie marathon covers 38 MCU films through Spider-Man: Brand New Day, 13 Fox mutant films and three earlier Fantastic Four films. Search by character, alias, title or year, or narrow the list by team. The budget goes up to 200 hours for this guide.

## Run locally

For everyday use, double-click **Marvel Watch Planner.html** in Finder. This file includes the catalog, artwork, font, app code and any local scores. It works offline. Saved plans belong to the browser and location where you saved them. Keep the file in the same place to keep using those plans.

For development, run `npm start` from this folder and open [the local server](http://127.0.0.1:4173/). This uses Python 3’s HTTP server. Stop it with Control+C. Plans saved at this address stay separate from the offline file.

Run `npm run offline` after editing the source or cloning the project to build the personal HTML file. Opening `index.html` directly redirects to that file. Keep it local because it contains your personal ratings snapshot.

## Saving updates to GitHub

Edit the source files, run `npm test` and rebuild with `npm run offline`. Review your changes with `git status` and `git diff`. For example, after editing the homepage and its styles, save that change with the following commands.

```sh
git add index.html style.css
git commit -m "Update the homepage layout"
git push
```

Choose the files and commit message for each update. The generated HTML, local IMDb data and compiled C++ practice program stay on your computer.

## IMDb ratings

Run `npm run ratings` to create or refresh the personal snapshot from [IMDb’s non-commercial dataset](https://developer.imdb.com/non-commercial-datasets/). The script uses Python 3 and curl, downloads the ratings file temporarily and keeps only scores for matching IMDb IDs. Reload the page after refreshing. The displayed date is the dataset’s last modification date.

Information courtesy of [IMDb](https://www.imdb.com/). Used with permission. Keep `ratings.local.json` local for personal use. It is excluded from Git. Review [IMDb’s usage terms](https://help.imdb.com/article/imdb/general-information/can-i-use-imdb-data-in-my-software/G5JTRESSHJBBHTGX) before any public deployment. The catalog and planner work without this file.

## Practice C++ with the watchlist

Start with [Lesson 1](practice/01-lesson.md), then try [the exercise](practice/01-runtime.cpp). Run `npm run practice` from the project folder to compile and check your C++ with Clang. You can also run it directly with the commands in the lesson.

The website runs independently. Use `npm test` to test the JavaScript planner.

## How the planner works

- [catalog.json](catalog.json) holds runtimes in minutes. Each plan lists picks in viewing order. An `extra` flag makes a pick optional.
- [library.js](library.js) filters by format and search terms. Rated titles sort by score, then alphabetically for ties. Unrated titles stay available under All and their format.
- [planner.js](planner.js) counts unwatched essentials and selected extras. The budget excludes the target itself. A shortfall keeps the essentials visible so you can decide what to do. Extras show whether they fit before you add them.
- [app.js](app.js) handles clicks, updates the page and stores the active plan plus one saved copy per target in localStorage. Save changes before switching targets. Clearing browser data clears the plans.
- [index.html](index.html) and [style.css](style.css) define the layout.

## Credits

Unofficial fan learning project. Recommendations are editorial picks. Posters, backdrops and runtime references come from [TMDB](https://www.themoviedb.org/), with the theatrical [Deadpool 2 runtime from IMDb](https://www.imdb.com/title/tt5463162/technical/). Running times vary by edition and credits. The [Marvel wordmark](https://commons.wikimedia.org/wiki/File:Marvel_Logo.svg) and artwork belong to their respective owners. [Barlow Condensed](https://github.com/jpt/barlow) is included under the [SIL Open Font License](assets/OFL.txt).

## Early previews

![The homepage and title picker](homepage.png)

![The default watchlist and time budget](preview.png)
