import { expect, it } from "vitest";
import { parseCsv } from "../src/domain";

it("reads the source from its own CSV columns, and works without them", () => {
  const [row] = parseCsv(
    "문장,해소 대상 감정,출처,출처 URL\n계속 나아가라.,불안,윈스턴 처칠,https://example.com/a",
    [],
    [],
  );
  expect(row).toMatchObject({
    text: "계속 나아가라.",
    source: "윈스턴 처칠",
    sourceUrl: "https://example.com/a",
  });
  const [old] = parseCsv("문장,해소 대상 감정\n계속 나아가라.,불안", [], []);
  expect(old).toMatchObject({ source: "", sourceUrl: "" });
});
