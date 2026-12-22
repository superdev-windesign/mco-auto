# Weekly articles playbook

Each week: see what MotorOctane, CarDekho and Autocar India published, pick topics, write Motor Cosmo's own articles and publish them.

## Weekly run

1. **Scan.** Read the last 7 days of news. Direct requests to these sites may be blocked, so use web fetch and web search.
   - https://www.autocarindia.com/car-news
   - https://www.cardekho.com/india-car-news.htm
   - https://motoroctane.com/ (the stored copy can be old: check every date, and use a site search for recent posts)
2. **Plan.** Write `_plans/<date>.md`: what each site covered, topics suggested with a reason, and the ones picked. Prefer topics that two or more sites covered, and topics that help someone choose a car. Check existing articles first. Update an old article instead of writing a second one on the same news.
3. **Write 3 articles**, or fewer if there is not enough solid news. Save each as `<slug>.json`.
4. **Images.** Add a hero for each article (see below).
5. **Check.** Run `node content/articles/_tools/validate.mjs`, then read each article once more against its sources.
6. **Publish.** Open a pull request with only `content/articles/**` and `public/articles/**`. Merge it when the build check passes. Merging to `main` deploys the site.
7. **Report** to Jitu in simple Hinglish: the articles published with links, and next week's topic ideas.

## Writing rules

- Simple Indian English, short paragraphs, ₹ and lakh. End with a clear verdict: who should buy, wait or skip.
- Write original text. Take facts from the sources, never their sentences, structure or headlines.
- At least 2 independent sources for every article. If they disagree, show both figures.
- Separate confirmed facts from estimates. Never present an expected price or date as final.
- Never invent test results, owner reports, quotes or sales numbers. Motor Cosmo has not driven a car unless Jitu says so.
- The site name is Motor Cosmo, never "MCO Auto". Use author "Motor Cosmo Desk" and hero credit "Graphic: Motor Cosmo".
- Prices are ex-showroom unless stated otherwise.
- If a published article turns out wrong, fix it in the next run at the latest and tell Jitu.

## Image rules

- Allowed: our own graphics (`_tools/hero.py`), Motor Cosmo's cleaned car images, and licensed stock such as Freepik. Record the credit in `hero.credit`, and the licence in the week's plan.
- Not allowed: photos from the three sites, brand press photos, and AI-generated images of real cars.
- API keys never go into this repo. It is public.

## Format

`content/articles/<slug>.json`, with images in `public/articles/<slug>/`. `hero.webp` is 1600x900 and under 250 KB. Keep the top and bottom 100 px free of text, because list cards crop the image.

Fields: `slug`, `title`, `date`, `cat`, `author`, `summary`, `cars` (slugs from `src/data/cars.ts`), `hero` {src, alt, credit}, `sources` [{name, url}], `body`, and optional `tags` and `video` {url, title}.

Body blocks: `p`, `h2` and `verdict` {text}, `list` {items}, `table` {head, rows}, `image` {src, alt, caption}, `faq` {items: [{q, a}]}.

For a graphic hero, add an entry to `_tools/heroes.json` and run `python3 content/articles/_tools/hero.py <slug>`.
