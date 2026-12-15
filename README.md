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
