## 24 December 2026: setup and deployment (Iva, drafted with Claude)

**What I worked on**

- Ran the project on my Mac and pushed it to GitHub.
- Deployed it to Netlify, which now updates the site on every push to `main`.
- I started late and missed the 14 December checkpoint, so I do not have my change request yet.

**Decisions**

- Supabase waits until I know the change request. The diary works with localStorage, and adding accounts now could be wasted work.
- I kept `"analytics": false` in `angular.json`, so Angular stops asking about it.
- Netlify's setup added AI instruction files in `.agents`. The app does not use them, so I kept them out of the repo.

**Problems**

- In the Netlify setup I first chose to connect to an existing project, but I did not have one. I cancelled and created a new one.
- The live site was private, because Netlify now does this by default. I had not noticed. Claude opened the link and got a "This site is private" page, so I changed the visibility to public.

**Checked**

- The live Open Food Facts search works on localhost and on the deployed site, which was still open in the entry above. A search for "yoghurt" returned 20 foods.
- Opening `/day/2026-12-24` directly on the live site does not give a 404.

## 31 December 2026: workout generator (written by Claude)

Claude wrote the generator and its tests at Iva's request, from the approach in the proposal.

**Decisions**

- Time is estimated from reps (4 seconds each), rest between sets and one minute to change exercise. The loop adds exercises until nothing more fits.
- Groups trained in the last two days are left out completely. Only giving them fewer points was rejected, because a long workout would still reach them.
- A low-energy day removes one set per exercise after the exercises are chosen. With fewer sets from the start, the loop would fill the saved time with extra exercises and the workout would not be lighter.
- Energy is compared with what the target suggests by that hour, not with the whole target. Otherwise every morning would count as low. No target or an empty diary counts as unknown and changes nothing.
- All points are whole numbers and the seeded variation is below 1, so it only decides between equal exercises.

**What went wrong**

- A test failed because matching the goal could count for more than an extra day of rest: back, trained yesterday, was chosen before core, trained two days ago. A day of rest is now worth more than all goal points together.
- Each rule was broken on purpose to see if the tests notice. Ignoring workouts dated in the future was not noticed, so that test was added.

**Known limits**

- Each exercise counts for one main muscle group, so a bench press does not mark the arms as trained.
- A long workout covers all six groups, so on the next two days everything counts as recently trained.

## 31 December 2026: workout pages, history and backup (written by Claude)

Claude wrote this part at Iva's request.

**Decisions**

- An exercise with an empty equipment list is left out. It was tempting to read it as bodyweight, but the real wger data has a hip adduction machine with an empty list. Bodyweight exercises have their own code (7).
- The muscle group comes from the main muscle, not from wger's category. wger lists the kettlebell swing under "Abs", but its main muscles are the hamstrings and glutes.
- Held exercises such as planks are left out, because the generator plans reps.
- The exercise list has several large pages, so the cleaned list is kept in the browser for 30 days. An old copy is used when wger is down.
- Saved data is now version 2. Version 1 diaries are upgraded when they load, and a test covers this.
- An import is accepted whole or not at all, and replaces the data only after a confirmation. Merging was rejected, because it is unclear which copy should win.
- Calories and protein have separate charts. One chart with two axes would suggest a relation that is not in the data.
- Days without food are shown as empty, not as 0 kcal.
- Iva noticed that the front page only redirected to the diary. It is now a home page with today's totals, the workout, the week, and a guide that disappears when its three steps are done.
- Only exercises with at least one ticked set count as trained for the next suggestion.

**Not checked yet**

- The complete wger list in the running app. Two real exercises were checked, and the tests use shortened copies of that format. Look for odd exercises in the suggestions.
