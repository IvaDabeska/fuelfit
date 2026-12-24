# Development log

## 24 December 2026: food diary (written by Claude)

Claude, an AI agent, wrote this part from Iva's proposal in one session. It was split into commits by topic afterwards so that it can be reviewed in pieces.

**Decisions**

- Search runs on submit, not while typing as the proposal planned. The Open Food Facts documentation allows 10 searches a minute and warns that search-as-you-type gets blocked. Results are also cached until the page is reloaded.
- Missing nutrition values stay missing. Using 0 was rejected because it looks like a real value and makes the totals wrong. The app asks the user for them instead.
- An entry stores its values per 100 g together with the grams, not the scaled numbers, so changing the amount needs no new request.
- Days are local `YYYY-MM-DD` strings. `toISOString()` was rejected because it uses UTC, so a meal logged at 00:30 in Skopje would land on the previous day.
- One form handles search results, custom foods and editing, because only the starting values differ.
- Diary and settings got their own services, which the proposal did not list. `StorageService` only loads and saves.
- Netlify was chosen over GitHub Pages because it can serve deep links with status 200. The GitHub Pages workaround with `404.html` returns status 404.

**Problems found by testing in a browser**

- The day navigation was wider than a 360 px phone screen. The link text is now shorter.
- After Delete, keyboard focus was lost because the button no longer existed. It now moves to Undo.
- Settings showed an error after the first typed digit. Errors now wait until the field is left or saved.

**Not checked yet**

- The live Open Food Facts API. It could not be reached from the environment Claude worked in, so tests use made-up responses in the format the code expects. Real responses and CORS must be checked in a browser.
