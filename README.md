# Cartwise Picks (placeholder name): Amazon affiliate storefront

A static site: HTML, CSS and a little JavaScript. No build step, no paid services, no inventory.
Nothing here has been published, deployed or pushed.

## Files
- index.html, styles.css, app.js: the page
- config.js: the one place to set AFFILIATE_TAG (Amazon Associates tracking ID, like "yourname-20"), brand name and the disclosure text
- products.json: all product data (33 products, 6 categories). Edit this to add, remove or update products
- video/: hero product, HeyGen prompt and 25-second script
- research/: the raw Amazon pages and parsed data the products came from (read on 2026-12-14). Safe to delete before publishing
- screenshot.png, screenshot-mobile.png: previews

## Preview locally
```
cd /workspace/amazon-store && python3 -m http.server 8765
# open http://127.0.0.1:8765
```
(Opening index.html directly from disk won't load products.json in most browsers.)

## Before going live
1. Join Amazon Associates and get your tracking ID. Put it in config.js as AFFILIATE_TAG. The red "Preview mode" banner disappears once it's set.
2. Pick hosting. Free option: GitHub Pages from a repo on the gameofpower16 account.
3. Associates rules to keep in mind: keep the disclosure visible (it is in the bar under the header and the footer); don't use Amazon logos or copy Amazon product images (this site uses emoji placeholders); show prices only as "as of" a date, or link to Amazon for the current price; Amazon may require approval/qualifying sales within the first 180 days; follow Amazon's current Operating Agreement.
4. Images: add them later through the Amazon Product Advertising API or SiteStripe image links, after your account is approved.
5. Refresh prices and rankings: re-check products.json from Amazon's best-seller pages (the numbers are a snapshot from 2026-12-14).

## Data notes
- Prices are the price shown on Amazon.com (US) on 2026-12-14 for the default option of each listing.
- "#N in category" is the position on that category's Best Sellers page when read.
- The "bought in past week/month" line is shown only where Amazon displayed it on that product's own page. It is blank otherwise.

## Visit and click stats (anonymous counters)
- `analytics.js` counts page views and "Buy on Amazon" clicks with the free, no-account Abacus counter API (namespace `gameofpower16-cartwise-picks`). It sends only a counter key: no cookies, no IDs, no personal data. Pings use `fetch` with `keepalive` and never block or change the Amazon links (they keep exactly one `tag=cartwisepic02-20`, and no UTM parameters are added).
- Traffic source: `utm_source` from the landing URL (for example `?utm_source=tiktok&utm_medium=social&utm_campaign=p01-owala#owala`). If there is no UTM, it uses the referring site's domain (dots become dashes, e.g. `l.instagram.com` -> `l-instagram-com`), or `direct`. Campaign = `utm_campaign`, or `none`. The values are saved in sessionStorage on landing, so they still apply when the visitor clicks Buy later.
- Counter keys: `pv-total`, `pv-src-<source>`, `pv-camp-<campaign>`, `ck-total`, `ck-prod-<slug>`, `ck-src-<source>`, `ck-camp-<campaign>`, `ck-prod-<slug>-src-<source>`.
- View the stats: https://gameofpower16.github.io/cartwise-picks/stats.html (it lists the known platforms, campaigns p01-p04, and every product; use the lookup boxes for other sources or campaigns, or to show a per-product column for one source).
- Raw JSON for one counter: `https://abacus.jasoncameron.dev/get/gameofpower16-cartwise-picks/<key>`, e.g. https://abacus.jasoncameron.dev/get/gameofpower16-cartwise-picks/ck-prod-owala (404 means 0).
- Limits: lifetime totals only, with no per-day breakdown. Anyone who knows a key can read it, and anyone could inflate it. A counter expires after 6 months with no reads or writes. Abacus rate-limits each IP to 30 requests per 10 s, so heavy bursts can drop a count. Counts include the setup test visit and click (source/campaign `cwtest`).
