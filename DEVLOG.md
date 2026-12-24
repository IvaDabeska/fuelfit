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


