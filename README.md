# FuelFit

A food diary that suggests a workout to fit your day. Frontend Development project by Iva Dabeska (6326).

**Live site:** https://fuelfit-iva.netlify.app

## Status

| Part | State |
| --- | --- |
| Home page with today at a glance | Done |
| Food search, custom foods, diary by day, totals and targets | Done |
| Exercises from wger, workout suggestion, workout session | Done |
| Weekly history with charts, export and import | Done |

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
| `logic` | Pure functions with no Angular: nutrition, dates, cleaning food and exercise data, checking and upgrading saved data, backups, the workout generator |
| `services` | `StorageService` (the only code that uses localStorage), `DiaryService`, `WorkoutService`, `SettingsService`, `FoodService`, `ExerciseService` |
| `components` | Reusable parts, such as the food search, set tracker, week chart and status message |
| `views` | One folder per page |

State is held in signals. All saved data is one signal in `StorageService`, and everything on screen is computed from it. There is one source of truth, so a store library such as NgRx is not needed.

## Data

- Food: [Open Food Facts](https://world.openfoodfacts.org), under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). Volunteers enter the values, so some are missing or wrong.
- Exercises: [wger](https://wger.de), under Creative Commons licenses that differ per exercise. The app shows the author and license with each one. The list is kept in the browser for 30 days.
- Your diary, workouts and settings stay in this browser's localStorage. Settings has an export to a JSON file and an import that checks the file first.

## AI tools used

- **Claude (Anthropic)** reviewed the proposal against the course guidelines, then wrote the Day 1 code, styling, tests, configuration and the first versions of this README and the DEVLOG. It also wrote the workout generator, the home, workout and history pages, and export and import, with their tests. Its commits have Claude as the author.
