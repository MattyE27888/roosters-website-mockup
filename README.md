# Singleton Roosters AFC website mock-up

A mock-up of a new club website, made for the Singleton Roosters committee in December 2026. It isn't the club's real website.

Club details, sponsors, history and news are real. Games, scores, ladders, players and shop items are made up to show how the site works in season, and they're labelled "Sample" on the page. The parents' FAQ, club values, code of conduct and player sponsorship details are drafts for the committee.

The site is plain HTML, CSS and JavaScript with no build step. Open `index.html` to view it.

- `js/data.js` has the words and numbers.
- `js/app.js` builds the pages.
- `tools/playhq-sync.mjs` pulls games and ladders from PlayHQ into `js/playhq-data.js`. It needs a PlayHQ API key, which is never stored here.
