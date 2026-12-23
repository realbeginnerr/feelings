import { describe, expect, it } from "vitest";
import { splitSource } from "../src/sources";

describe("quote sources", () => {
  it.each([
    ["애쓴 것들은 사라지지 않는다 - 최인아", "애쓴 것들은 사라지지 않는다", "최인아"],
    ["애쓴 것들은 사라지지 않는다. 최인아", "애쓴 것들은 사라지지 않는다.", "최인아"],
    ["윈스턴 처칠: 계속 나아가라.", "계속 나아가라.", "윈스턴 처칠"],
    ["덜 불안해하는 능력이다 - 알랭 드 보통", "덜 불안해하는 능력이다", "알랭 드 보통"],
  ])("moves the source out of %s", (original, text, source) => {
    expect(splitSource(original)).toEqual({ text, source, url: "" });
  });
  it("keeps headings and ordinary sentences as they are", () => {
    for (const original of [
      "불안 다스리는 법: 재미로 하세요.",
      "자신에게 다정",
      "Healing is expensive. Avoiding people is free.",
    ])
      expect(splitSource(original)).toEqual({
        text: original,
        source: "",
        url: "",
      });
  });
  it("separates a link written in front of the sentence", () => {
    expect(
      splitSource("https://example.com/a?b=c==것에 진심이면 알아본다. 유퀴즈"),
    ).toEqual({
      text: "것에 진심이면 알아본다.",
      source: "유퀴즈",
      url: "https://example.com/a?b=c==",
    });
  });
});
