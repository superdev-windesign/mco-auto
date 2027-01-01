# Blog and News playbook

Two engines, one set of rules. **News** covers launches, prices, sales and upcoming cars. **Blog** holds guides that stay useful for months. Motor Cosmo writes every article itself.

## News run (Tuesday to Saturday morning)

1. **Scan** the last two days on the news sites below. Check every date.
2. **Pick 1 or 2 stories**, or none if there is no solid news. Prefer stories that help someone choose, buy or wait. Update an existing article (set `updated`) instead of writing a second one on the same news.
3. **Write, draw, check and publish** as described below.

## Blog run (Monday morning)

1. **Scan** what the sites covered in the last 7 days, and what people are asking about cars.
2. **Plan.** Write `_plans/<date>.md`: topics suggested with a reason, and the ones picked. Pick from the categories with the fewest articles first. Skip topics already covered here or in `src/data/guides.ts`.
3. **Write 3 articles.**
4. **Refresh.** Correct old articles whose prices, offers or dates have changed. Offers expire at month end, and most brands raise prices in January. Check Delhi fuel prices too. The site's calculators use petrol ₹102.12, diesel ₹95.20 and CNG ₹86.98 (28 December 2026). If one moves by more than ₹1, tell the website thread. Do the same when a state changes its road tax on electric cars. Due next: Odisha (31 December 2026), Himachal Pradesh (January 2027), Punjab (20 February 2027), Gujarat (31 March 2027). Then update `ev-road-tax-by-state-2027` and never change its address, because the on-road price page links to it.
5. **Report** to Jitu in simple Hinglish: links to the new articles, corrections and topic ideas.

## Where facts come from

- News: Autocar India, CarDekho, MotorOctane, CarToq, RushLane, V3Cars, Auto Punditz, Business Today.
- Guides: Team-BHP, Spinny, Cars24, ACKO Drive, Times Drive, Smartprix.
- Money and rules: PIB, state transport pages, ClearTax, Outlook Money, Digit, Zurich Kotak, Bajaj General, Policybazaar.
- Car makers: Hyundai, Kia, Tata.ev, Mahindra and the other brand sites.
- Prices and specifications: `src/data/catalogue.json`. If a source disagrees with it, show the newer figure and tell the website thread.

Direct requests to many of these sites are blocked, so use web search and web fetch. MotorOctane's stored copy can be old.

## Writing rules

- Simple Indian English, short paragraphs, ₹ and lakh. End with a clear verdict: who should buy, wait or skip.
- Write original text. Take facts from the sources, never their sentences, structure or headlines.
- At least 2 independent sources for every article. If they disagree, show both figures.
- Separate confirmed facts from estimates. Never present an expected price or date as final.
- Never invent test results, owner reports, quotes or sales numbers. Motor Cosmo has not driven a car unless Jitu says so.
- The site name is Motor Cosmo, never "MCO Auto". Use author "Motor Cosmo Desk" and hero credit "Graphic: Motor Cosmo".
- Prices are ex-showroom unless stated otherwise.
- If a published article turns out wrong, fix it at once, set `updated`, and tell Jitu.

## Image rules

- **Every article gets a real picture as its hero.** An article about specific cars gets a `cars` hero (up to 3 of the site's own cut-out cars under a short headline, or 2 with `vs` for a Comparison). If the picture shows the present model in place of a new or special one, say "Current models shown" in the sub line. Any other article gets a Freepik photo.
- Add one picture in the body too: a chart of the article's main numbers, or a second Freepik photo.
- Freepik: `_tools/freepik.py` searches and downloads. Look at every photo before using it. Reject AI-made pictures (also those with a small star mark in a corner), foreign-language signs, and anything that shows what the article warns against. Prefer Indian roads and people. Credit is "Photo: <author> / Freepik". Add each photo to `_plans/photo-licences.md`.
- If Freepik answers 401, the key is missing. Use a `poster` graphic for that run and tell Jitu.
- New or teased cars: do not copy the maker's teaser pictures without permission. Put the maker's official YouTube video in `video`; it plays right after the summary. Check that the owner allows embedding.
- Not allowed: photos from the news sites, brand press photos, and AI-generated images of real cars.
- API keys never go into this repo. It is public.

## Publishing

The server reads the branch `articles` every 10 minutes and publishes by itself. **A push there is public**, so push only finished articles.

1. `git fetch origin articles && git checkout articles && git merge --ff-only origin/articles`
2. Add the article and its images. Run `node content/articles/_tools/validate.mjs`. Read each article once more against its sources.
3. Commit only `content/articles/**` and `public/articles/**`, then push to `articles`. Never force-push.
4. After about 10 minutes, open https://motorcosmo.in/articles/status.json. It lists the count and any skipped file with the reason. Then open one new article. Report it as live only after that.

Never change a slug after publishing. The rules the server applies are in `server/articles/lib.mjs`.

## Format

`content/articles/<slug>.json`, with images in `public/articles/<slug>/`. The hero is `hero.webp`, 1600x900 and under 250 KB. Other images are under 400 KB. Keep the top and bottom 100 px of a hero free of text, because list cards crop it.

| Field | Meaning |
| --- | --- |
| `slug`, `title`, `author` | The slug is unique across both sections |
| `section` | `news` or `blog` |
| `cat` | News: Launch, Price update, Facelift, Sales, EV, Spy shots, Upcoming, Tips. Blog: Buying guide, Comparison, EV guide, Ownership, Finance & insurance, Safety, Maintenance, Rules & documents, Technology |
| `date`, `updated` | ISO dates. `updated` is optional |
| `summary` | Up to 160 characters. It is also the Google description |
| `cars` | Slugs from the catalogue. In a Comparison, the two main cars come first |
| `hero` | {src, alt, credit, kind}. `kind` is `photo` or `graphic` |
| `sources` | [{name, url}], https only |
| `body` | The blocks below |
| `tags`, `video` | Optional. `video` is {url, title} |

Body blocks: `p`, `h2` and `verdict` {text}, `list` {items}, `table` {head, rows, no empty cells}, `image` {src, alt, caption}, `faq` {items: [{q, a}]}.

For a drawn image, add an entry to `_tools/heroes.json` and run `python3 content/articles/_tools/hero.py <slug>` for the hero, or `<slug>/chart` for a chart in the body. Kinds: `cars` {cars, title, sub, tone, vs}, `bars` for comparing up to 7 numbers, `timeline` for 3 dates, and `poster` (an icon and a few large words). Icons are in `_tools/icons`, from Lucide.
