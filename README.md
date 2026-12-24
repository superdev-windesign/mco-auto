# Motor Cosmo cars

A complete car research and buying website for Indian buyers: new-car prices, state-wise on-road prices, compare, EMI, claimed and estimated city mileage, news, sales reports and buying guides, plus user accounts and an admin panel.

Built with React 19, Vite 6, Tailwind CSS 4 and React Router 7. It runs fully in the browser (no server needed), so it can be hosted on any static host.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the build locally
```

Sign-in, enquiries and the admin panel need the API: `GOOGLE_CLIENT_ID=... ADMIN_EMAILS=... node server/index.mjs`, then open the site through a proxy that sends `/api` to it (see `server/README.md`). Without it the rest of the site works.

## Feature list

### Everything the reference site does (redesigned)

| Area | What the site has |
|---|---|
| Home | Hero with car finder (budget presets + slider, fuel, brand, body type) and live matching results, latest-news carousel, sales-report banner, all-brands grid with starting prices, Just launched, Upcoming, best-cars lists, body-type browse, popular comparisons, on-road price CTA, PDI checklist CTA |
| Language | English / Hindi switch for navigation and key labels |
| Brands | All-brands page grouped by tier; brand page with model cards (body, fuel, gearbox, mileage, starting price, NEW / UPCOMING badges), fuel filter, sort, price-list table and FAQs |
| Car page | Colour swatches that recolour the car, tags, ex-showroom and state on-road price, Cosmo score, state/UT selector (all 36), variant selector, variant tables grouped by fuel + gearbox with compare tick-boxes, on-road breakdown (ex-showroom, road tax, registration/HSRP, insurance, TCS, FASTag, local charges), EMI calculator, specs and features accordion per variant, colours, mileage, verdict with pros/cons, 5-year ownership cost, FAQs, related news, rivals, city price links |
| City price pages | `/car/<model>/price-in/<city>` for 12 cities with every variant's on-road price, method note, other cities, FAQs |
| Compare | 2 to 4 cars or variants, brand > model > variant picker, state selector, hide common rows, highlight differences, price/EMI/score/sales, mileage (claimed + owners), 5-year ownership cost, all spec groups, quick take, copy link, 36 popular head-to-heads at `/compare/<a>-vs-<b>` |
| On-road price tool | State, brand, car, variant; full breakdown; EMI; road-tax table for every state with this car's on-road price in each; city links |
| Blog and News | Two sections with their own topics, search and pages. Each article has its own address (`/blog/...`, `/news/...`), the cars it covers, a matching tool and what to read next. Articles also show on the home, car, brand, compare and tool pages and in the site search. Price-changes archive grouped by month with launch / price / facelift / discontinued tags |
| Sales report | Month switcher, total + YoY, No. 1 car and brand, 11 sections (top 25, brands, EVs, EV brands, SUVs, compact SUVs, mid-size SUVs, hatchbacks, sedans, MPVs, least selling) with units, last year, YoY and share, quick-answer FAQs |
| Guides | 10 auto-updating best-cars lists, interactive 40-point PDI checklist (saves progress), on-road price explainer, loan tips, CNG vs petrol, EV vs petrol, claimed vs real mileage, owner-mileage cards, request-a-topic |
| Site pages | About, Contact (form), Privacy, 404, footer with all links and disclaimers |

### 5 extra features (not on the reference site)

1. **Car Match quiz**: 6 questions (budget, people, daily running, roads, fuel/gearbox, priorities) score every car and return the top 5 with match %, reasons and a suggested variant, plus one-tap compare.
2. **Ownership cost calculator**: compare up to 3 cars or fuel types over 3/5/7 years (fuel/charging, service, insurance, tyres, depreciation, resale), with editable mileage and fuel price and a break-even answer.
3. **My Garage accounts with price-drop alerts**: sign up / sign in, shortlist cars, save searches, bell notifications when a shortlisted car or saved search gets cheaper, enquiry tracking, mileage report status, profile and password.
4. **Test drive booking, best-price quote, loan enquiry and WhatsApp enquiry**: lead forms on every car page and tool, with validation and pre-filled WhatsApp messages.
5. **Admin panel**: dashboard, add/edit/delete cars, one-click price updates (logged to price changes and triggering alerts), live status of the article publisher, leads pipeline with status and CSV copy, mileage-report moderation, comparison reports people downloaded, users. Car edits are a preview in the admin's own browser; the data files are the source.

Bonus: global search with suggestions, recently viewed cars, compare tray, EMI affordability check with year-by-year repayment, owner mileage submissions.

## Project structure

```
src/
  data/        brands, cars, catalogue.json (every car on sale), images, reels, states (road tax), article types and topics, sales, guides
  lib/         calc (variants, on-road, EMI, ownership), specs, score, store, i18n, hooks
  components/  Layout (header/footer/search/alerts/compare tray), HeroStage, Finder (quiz), CarPic, Gallery, form, ui, widgets
  pages/       Home, Cars, Brands, CarDetail, CityPrice, Compare, OnRoadPrice, Articles, PriceChanges,
               SalesReport, Guides, tools/, account/, admin/, Static, NotFound
```

## Before going live

- **Data**: `data/catalogue/<brand>.json` holds the research for every car on sale in India (variants, ex-showroom prices, equipment, sources), collected in December 2026. `npm run catalogue` turns it into `src/data/catalogue.json` and prints what is still unconfirmed; the site shows such gaps as "not confirmed". Prices change often, so check them before a real launch. Sales figures are demo content. Articles are files in `content/articles`; the server publishes new ones by itself, see `server/articles/README.md`. Edit through the Admin panel or in these files.
- **Backend**: `server/index.mjs` keeps accounts, shortlists, enquiries, mileage reports and comparison reports in SQLite. `src/lib/store.ts` and `src/lib/api.ts` talk to it. Setup and safety notes are in `server/README.md`.
- **Comparison report**: `src/report/ComparisonReport.tsx` makes the PDF in the visitor's browser after they sign in with Google. It uses the same numbers as the Compare page (`src/lib/compare.ts`).
- **WhatsApp**: the buttons show once `WA_NUMBER` in `src/components/widgets.tsx` holds the business number.
- **Contact details**: set the real WhatsApp number in `src/components/widgets.tsx` (`WA_NUMBER`) and the email in the footer and contact page.
- **Images**: car pictures in `public/cars` come from each carmaker's own website or press site, with the background and floor shadow removed. They stay the property of the carmaker, who is credited next to each picture. `src/data/colours.json` lists the colours of a car (`colour-<name>.webp`, the first one stands for the car across the site); cars with one picture use `cutout.webp` in `src/data/images.ts`. `public/cars/manifest.csv` has the source of every file. A few cars still use a free-licence photo, and cars without any picture show the brand logo.
- **Routing**: uses hash URLs so it works on any static host. Switch to `BrowserRouter` in `src/main.tsx` if your host supports SPA rewrites and you want clean URLs for SEO.

## Hosting

Every page has a real address (`/car/tata-nexon`), so the web server must answer an unknown address with `index.html`. `server/nginx.conf` is the config of the live site. Old `/#/...` links are sent to the new address in the browser.

## Search engines and AI assistants

Most AI crawlers (ChatGPT, Claude, Perplexity) do not run scripts, so every public page is also written as ready HTML.

- `npm run build` builds the app and then `src/prerender.tsx`, which writes `dist/pages/<path>.html`, the sitemaps and `llms.txt`. `npx vite build` alone is not enough.
- `dist/index.html` stays the empty app. The article publisher and the private pages need it that way.
- `src/lib/seo.ts` is the one place for titles, descriptions, canonical addresses, schema.org data, and which pages belong in search. A new route needs an entry there.
- `server/nginx.conf` serves those pages, answers unknown addresses with a real 404, and keeps the test copy out of search.
- After a deploy that changes many pages: `npm run indexnow`.
- Never put sample figures, ratings or reviews in schema.org data.
