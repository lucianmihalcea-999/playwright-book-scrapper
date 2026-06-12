import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { Book } from "./types.ts";

// Quote a CSV field only when it contains a delimiter, quote, or newline.
function csvField(value: string | number | boolean): string {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(books: Book[]): string {
  const headers = ["title", "price", "currency", "rating", "inStock", "url"];
  const rows = books.map((b) =>
    [b.title, b.price, b.currency, b.rating, b.inStock, b.url]
      .map(csvField)
      .join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}

export async function writeOutputs(books: Book[], outDir: string): Promise<void> {
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, "books.json"), JSON.stringify(books, null, 2), "utf8");
  await writeFile(join(outDir, "books.csv"), toCsv(books), "utf8");
}
