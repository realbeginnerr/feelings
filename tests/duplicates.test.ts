import { expect, it } from "vitest";
import type { Quote } from "../src/domain";
import { withoutDuplicates } from "../src/duplicates";

const quote = (originalText: string) => ({ originalText }) as Quote;
const texts = (...values: string[]) =>
  withoutDuplicates(values.map(quote)).map((q) => q.originalText);

it("shows one of two saved copies, and keeps a lone copy", () => {
  const dash = "애쓴 것들은 사라지지 않는다 - 최인아",
    dot = "애쓴 것들은 사라지지 않는다. 최인아";
  expect(texts(dash, dot, "다른 문장")).toEqual([dot, "다른 문장"]);
  expect(texts(dash)).toEqual([dash]);
});
