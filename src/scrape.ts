import { chromium, type Page } from "playwright";
import { join } from "node:path";
import { writeOutputs } from "./export.ts";
import type { Book, ScrapeOptions } from "./types.ts";

const BASE = "https://books.toscrape.com/";
const RATING_WORDS: Record<string, number> = {
  One: 1,
  Two: 2,
  Three: 3,
  Four: 4,
  Five: 5,
};

function parseArgs(argv: string[]): ScrapeOptions {
  const get = (flag: string) => {
    const i = argv.indexOf(flag);
    return i !== -1 ? argv[i + 1] : undefined;
  };
  return {
    maxPages: Number(get("--max-pages") ?? 0),
    headless: !argv.includes("--headed"),
    outDir: get("--out") ?? join(process.cwd(), "output"),
  };
}

// Extract every book card on the current listing page.
async function extractPage(page: Page): Promise<Book[]> {
  return page.$$eval(
    "article.product_pod",
    (cards, ratingWords) =>
      cards.map((card) => {
        const linkEl = card.querySelector("h3 a") as HTMLAnchorElement | null;
        const priceText =
          card.querySelector(".price_color")?.textContent?.trim() ?? "";
        const ratingClass =
          [...(card.querySelector(".star-rating")?.classList ?? [])].find(
            (c) => c !== "star-rating"
          ) ?? "";
        const inStock = !!card
          .querySelector(".availability")
          ?.textContent?.includes("In stock");
        return {
          title: linkEl?.getAttribute("title")?.trim() ?? "",
          price: Number(priceText.replace(/[^0-9.]/g, "")) || 0,
          currency: priceText.replace(/[0-9.,\s]/g, "") || "£",
          rating: (ratingWords as Record<string, number>)[ratingClass] ?? 0,
          inStock,
          url: new URL(
            linkEl?.getAttribute("href") ?? "",
            location.href
          ).toString(),
        };
      }),
    RATING_WORDS
  );
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const started = Date.now();
  const browser = await chromium.launch({ headless: opts.headless });
  const page = await browser.newPage();

  const all: Book[] = [];
  let url: string | null = new URL("catalogue/page-1.html", BASE).toString();
  let pageNum = 0;

  try {
    while (url) {
      pageNum++;
      await page.goto(url, { waitUntil: "domcontentloaded" });
      const books = await extractPage(page);
      all.push(...books);
      console.log(`page ${pageNum}: +${books.length} books (total ${all.length})`);

      if (opts.maxPages && pageNum >= opts.maxPages) break;

      // Follow the "next" link if present; resolve it against the current URL.
      const nextHref = await page
        .$eval("li.next a", (a) => a.getAttribute("href"))
        .catch(() => null);
      url = nextHref ? new URL(nextHref, page.url()).toString() : null;
    }

    // Capture a screenshot of the last page as proof-of-run.
    await page.screenshot({
      path: join(opts.outDir, "..", "screenshot.png"),
      fullPage: false,
    });

    await writeOutputs(all, opts.outDir);
    const secs = ((Date.now() - started) / 1000).toFixed(1);
    console.log(
      `\nDone: ${all.length} books from ${pageNum} pages in ${secs}s`
    );
    console.log(`Output: ${opts.outDir}/books.json and books.csv`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
