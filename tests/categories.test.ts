import { describe, expect, it } from "vitest";
import { categories, categorize } from "../src/categories";
import { preview } from "../src/preview";
import type { Quote, Tag } from "../src/domain";

const data = preview as unknown as { quotes: Quote[]; tags: Tag[] };

describe("emotion categories", () => {
  it("covers every seeded keyword and keeps every card reachable", () => {
    const known = new Set(categories.flatMap((c) => c.keywords));
    expect(data.tags.map((t) => t.nameKo).filter((n) => !known.has(n))).toEqual(
      [],
    );
    const { quotes, tags } = categorize(data);
    expect(tags.map((t) => t.nameKo)).toEqual(categories.map((c) => c.nameKo));
    const ids = new Set(tags.map((t) => t.id));
    for (const quote of quotes.filter((q) => q.status === "published"))
      expect(quote.emotionTagIds.some((id) => ids.has(id))).toBe(true);
  });
  it("leaves the stored data untouched", () => {
    const before = JSON.stringify(data);
    categorize(data);
    expect(JSON.stringify(data)).toBe(before);
  });
});
