export interface Book {
  title: string;
  price: number;
  currency: string;
  rating: number; // 1–5, 0 if unknown
  inStock: boolean;
  url: string;
}

export interface ScrapeOptions {
  maxPages: number; // 0 = no limit
  headless: boolean;
  outDir: string;
}
