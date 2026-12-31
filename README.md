# FuelFit

A food diary that suggests a workout to fit your day. Frontend Development project by Iva Dabeska (6326).

**Live site:** https://fuelfit-iva.netlify.app

## Status

| Part | State |
| --- | --- |
| Food search, custom foods, diary by day, totals and targets | Done |
| Workout generator rules and tests (`logic/build-workout.ts`) | Done, not connected to a page yet |
| Exercise data, suggestion page, workout session | Not started |
| History chart, export and import | Not started |

## Run it

Needs the Node version in `.nvmrc`.

```bash
npm ci
npm start                      # http://localhost:4200
npm test -- --watch=false
npm run build
```

`netlify.toml` holds the build settings and the SPA fallback. GitHub Actions runs the tests and the build on every push.

## Structure

| Folder in `src/app` | Holds |
| --- | --- |
| `models` | Types shared by the whole app |
| `logic` | Pure functions with no Angular: nutrition, dates, cleaning food data, checking saved data, the workout generator |
| `services` | `StorageService` (the only code that uses localStorage), `DiaryService`, `SettingsService`, `FoodService` |
| `components` | Reusable parts: search, food form, entry row, totals, status message |
| `views` | One folder per page |

State is held in signals. All saved data is one signal in `StorageService`, and everything on screen is computed from it. There is one source of truth, so a store library such as NgRx is not needed.

## Data

- Food: [Open Food Facts](https://world.openfoodfacts.org), under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). Volunteers enter the values, so some are missing or wrong.
- Your diary and targets stay in this browser's localStorage.

## AI tools used

- **Claude (Anthropic)** reviewed the proposal against the course guidelines, then wrote the Day 1 code, styling, tests, configuration and the first versions of this README and the DEVLOG. It also wrote the workout generator and its tests. Its commits have Claude as the author.
