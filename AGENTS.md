# Agents

Shoturo is a Next.js App Router product: an AI car-listing photo editor, moving toward a simple mobile-first car-management app for hosts. Environment and services: `SETUP.md`.

- `npm run lint` currently reports unused-var / `<img>` issues; do not treat those as regressions from unrelated work.
- Production ships by pushing `main` (`npm run deploy`). Do not run `vercel --prod` after a git push (Vercel would deploy twice).
