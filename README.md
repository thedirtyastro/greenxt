# GreenXT Solution

A website for GreenXT Solution, which installs solar for homes, farms and industry across Tamil Nadu. Visitors can estimate system size, savings and payback, then send an enquiry.

## Features

- Scroll-driven home page with a 3D solar scene
- Calculators for system size, savings, subsidy and payback, including solar pump sizing
- Separate landing pages for homes, farms and industry
- English and Tamil
- Enquiry forms with Indian mobile number checks, a spam trap and rate limiting
- Each lead is scored as hot, warm or standard

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS v4, Three.js, GSAP and Lenis, with an Express server.

## Run it

You need [Bun](https://bun.sh) and Node.js. Use Bun to install, because `npm install` currently stops on a dependency conflict.

```bash
git clone https://github.com/thedirtyastro/greenxt.git
cd greenxt
bun install
bun run dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `bun run dev` | Starts the Express server with Vite |
| `bun run build` | Builds the site into `dist/` |
| `bun run lint` | Type-checks the project |
| `bunx tsx --test src/lib/calc.test.ts src/lib/leads.test.ts` | Runs the calculator and lead tests |

To serve the production build, run `bun run build`, then:

```bash
NODE_ENV=production bunx tsx server.ts
```

The `start` script uses plain Node.js, which can't run `server.ts`. Set `PORT` to change the port. The other values in `.env.example` come from the AI Studio template and aren't used.

## Before launch

- Replace the placeholder phone, WhatsApp, email and address in `src/config/site.ts`.
- Check prices, tariffs and subsidy schemes in `src/config/`. Results depend on them.
- Move lead storage to a database. Leads are saved to `.data/leads.json` on the server, and that file shouldn't be committed.

## Project structure

```
server.ts          Express server, lead API, robots.txt and sitemap
src/chapters/      Home page sections
src/pages/         Landing, privacy and thank-you pages
src/components/    Header, forms, enquiry drawer and shared parts
src/config/        Company details, prices, tariffs, schemes and pump sizes
src/i18n/          English and Tamil text
src/lib/           Calculators, lead scoring and helpers
src/scene/         3D solar scene
```
