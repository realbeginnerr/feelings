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
    // 문장을 골라 담는 묶음은 그 문장이 있을 때만 생긴다.
    expect(tags.map((t) => t.nameKo)).toEqual(
      categories.filter((c) => !c.quotes).map((c) => c.nameKo),
    );
    const ids = new Set(tags.map((t) => t.id));
    for (const quote of quotes.filter((q) => q.status === "published"))
      expect(quote.emotionTagIds.some((id) => ids.has(id))).toBe(true);
  });
  it("moves picked quotes into their own card and hides removed ones", () => {
    const cheer = categories.find((c) => c.id === "category-cheer")!,
      base = data.quotes[0];
    const { quotes, tags } = categorize({
      ...data,
      quotes: [
        { ...base, id: cheer.quotes![0] },
        { ...base, id: "af2f15d2-2c54-4f9c-96df-89aecd255745" },
      ],
    });
    expect(quotes.map((q) => q.emotionTagIds)).toEqual([["category-cheer"]]);
    expect(tags.find((t) => t.id === "category-cheer")?.quoteCount).toBe(1);
  });
  it("leaves the stored data untouched", () => {
    const before = JSON.stringify(data);
    categorize(data);
    expect(JSON.stringify(data)).toBe(before);
  });
});
