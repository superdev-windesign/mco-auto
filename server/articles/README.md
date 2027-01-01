# Automatic article publishing

New articles go live without a build, a deploy or anyone's computer.

1. An article is pushed to the branch **`articles`** of this repository: `content/articles/<slug>.json` and its pictures in `public/articles/<slug>/`.
2. The container `motorcosmo-articles` on the server looks at that branch every 5 minutes. When there is a new commit it downloads the article files that changed, and only those.
3. Every article is checked (`lib.mjs`, `problems`). One that fails is skipped, and the version already on the site stays.
4. It writes the list, the text, the pictures, a ready page for search engines and link previews, and a sitemap into `html/live`. The web server (`server/nginx.conf`) shows those before the ones that came with the last build.

**A push to `articles` is public within minutes.** Only push finished articles there.

## What is safe about it

- It takes `content/articles/*.json` and `public/articles/<slug>/*.webp|jpg|png` from the branch and nothing else. Site code cannot get in this way.
- Every download is compared with Git's own checksum. Text is escaped, and links must be https.
- It needs no password or token, has no address of its own, and can write only to `html/live` and its cache.
- If more than half of the articles vanish from the branch at once, it changes nothing and reports it.

It also writes `/blog` and `/news` with a link to every article, `/feed.xml`, and tells Bing and the other [IndexNow](https://www.indexnow.org) engines about new and corrected articles. The IndexNow key is public by design: it is the file `public/<key>.txt`.

## Take an article down

Delete its files on the branch `articles`. It is gone from the site within 5 minutes.

## See what it did

`https://motorcosmo.in/articles/status.json`, or the "Blog & news" tab in the admin panel: last check, number of articles, and each skipped file with the reason.

## Set up on the server

1. Copy `lib.mjs`, `sync.mjs` and `compose.yml` to `/srv/sites/motorcosmo-articles`.
2. `mkdir -p cache /srv/sites/motorcosmo/html/live && chown 1000:1000 cache /srv/sites/motorcosmo/html/live`
3. `docker compose up -d`, then `docker logs motorcosmo-articles`.

A site deploy must not delete `html/live` (rsync without `--delete`). After a deploy the ready pages are rebuilt by themselves, because they contain the names of the site's script files.

## Tests

`node --test server/articles/test.mjs`
