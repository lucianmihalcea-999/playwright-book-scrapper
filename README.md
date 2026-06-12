# Playwright Book Scraper

A typed **Playwright + TypeScript** scraper that paginates a catalog, extracts
structured records, and exports them to **CSV and JSON** — with a proof-of-run
screenshot.

> Demo target: [books.toscrape.com](https://books.toscrape.com/), a public
> sandbox built specifically for practicing web scraping. No real site is hit.

![screenshot](screenshot.png)

## What it does

- Walks all listing pages by following the "next" link (no hard-coded page count)
- Extracts each book's **title, price, currency, rating (1–5), stock status, and URL**
- Exports `output/books.json` and `output/books.csv`
- Saves a screenshot of the final page as proof the run completed
- Last full run: **1,000 books across 50 pages**

## Run it

```bash
npm install
npx playwright install chromium

npm run scrape            # all pages
npm run scrape:limit      # first 3 pages (quick test)
npm run scrape -- --headed --max-pages 5 --out ./data
npm run typecheck         # strict TypeScript, no errors
```

### Flags

| Flag | Meaning |
|------|---------|
| `--max-pages N` | Stop after N pages (0 = all) |
| `--headed`      | Show the browser window |
| `--out DIR`     | Output directory (default `./output`) |

## How it's built

- **Strict TypeScript** (`strict`, `noUncheckedIndexedAccess`) — fully type-checked
- `page.$$eval` to extract all cards in one pass per page
- Robust pagination: resolves relative `next` hrefs against the current URL
- CSV writer that quotes fields only when needed (commas, quotes, newlines)
- Clean separation: `scrape.ts` (crawl), `export.ts` (serialize), `types.ts` (model)

## Sample output

```csv
title,price,currency,rating,inStock,url
A Light in the Attic,51.77,£,3,true,https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html
Tipping the Velvet,53.74,£,1,true,https://books.toscrape.com/catalogue/tipping-the-velvet_999/index.html
```

## Note on ethical scraping

This project targets a site that explicitly permits scraping. For real projects I
respect `robots.txt`, rate limits, and each site's terms of service.

MIT licensed.
