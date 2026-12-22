// @vitest-environment happy-dom
import React from "react";
import { beforeEach, afterEach, it, expect, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
  within,
} from "@testing-library/react";
import { emptyQuote, createRound, type Quote, type Tag } from "../src/domain";
const service = vi.hoisted(() => ({
  loadData: vi.fn(),
  saveQuote: vi.fn(),
  saveTag: vi.fn(),
  importRows: vi.fn(),
}));
vi.mock("../src/firebase", () => ({
  ...service,
  auth: null,
  configured: false,
  ADMIN_EMAIL: "hijmjo@gmail.com",
  login: vi.fn(),
  logout: vi.fn(),
}));
import { App, Admin } from "../src/main";
import { LanguageContext } from "../src/language";
const tags: Tag[] = [
  {
    id: "a",
    nameKo: "불안",
    nameEn: "Anxiety",
    isActive: true,
    big3Ids: ["Balance"],
    quoteCount: 2,
  },
  {
    id: "b",
    nameKo: "조급함",
    nameEn: "",
    isActive: true,
    big3Ids: ["Dominance"],
    quoteCount: 2,
  },
];
const quote = (
  id: string,
  ids = ["a"],
  status: Quote["status"] = "published",
): Quote => ({
  ...emptyQuote(),
  id,
  originalText: "원문 " + id,
  translationEn: "Translation " + id,
  emotionTagIds: ids,
  status,
  copyrightStatus: "approved",
});
const quotes = [
  quote("first", ["a", "b"]),
  quote("second"),
  quote("third", ["b"]),
  quote("private", ["a"], "draft"),
];
const writeText = vi.fn();
beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  localStorage.setItem("counsel.language", "ko");
  window.history.replaceState(null, "", "/#/sentences");
  service.loadData.mockResolvedValue({ quotes, tags });
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
  writeText.mockResolvedValue(undefined);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
async function start() {
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: "불안" }));
  fireEvent.click(screen.getByRole("button", { name: /나에게 맞는 문장/ }));
}
const order = () =>
  Array.from(document.querySelectorAll<HTMLElement>("[data-quote-id]")).map(
    (el) => el.dataset.quoteId,
  );
it("supports random exploration without a selected emotion and excludes private quotes", async () => {
  render(<App />);
  fireEvent.click(
    await screen.findByRole("button", { name: /랜덤 문장 보기/ }),
  );
  expect(document.querySelectorAll("[data-quote-id]")).toHaveLength(3);
  expect(screen.queryByText("원문 private")).toBeNull();
  expect(screen.getByText("랜덤 탐색")).toBeTruthy();
});
it("preserves recommendation order when switching between list and viewer", async () => {
  await start();
  const before = order();
  fireEvent.click(screen.getByRole("button", { name: "전체 목록" }));
  expect(location.hash).toBe("#/list");
  const listed = Array.from(
    document.querySelectorAll(".result-item .quote-text"),
  ).map((el) => el.textContent);
  expect(listed).toEqual(before.map((id) => "원문 " + id));
  fireEvent.click(screen.getByRole("button", { name: "문장 뷰어로 돌아가기" }));
  expect(order()).toEqual(before);
});
it("restores the exact reader scroll position when returning from the list", async () => {
  await start();
  vi.spyOn(window, "scrollY", "get").mockReturnValue(1250);
  fireEvent.click(screen.getByRole("button", { name: "전체 목록" }));
  fireEvent.click(screen.getByRole("button", { name: "문장 뷰어로 돌아가기" }));
  expect(window.scrollTo).toHaveBeenLastCalledWith({
    top: 1250,
    left: 0,
    behavior: "instant",
  });
});
it("cancels emotion changes without changing order or scrolling", async () => {
  await start();
  const before = order();
  vi.mocked(window.scrollTo).mockClear();
  fireEvent.click(screen.getByRole("button", { name: "감정 변경" }));
  const dialog = screen.getByRole("dialog");
  fireEvent.click(within(dialog).getByRole("button", { name: "조급함" }));
  fireEvent.click(within(dialog).getByRole("button", { name: "취소" }));
  expect(order()).toEqual(before);
  expect(window.scrollTo).not.toHaveBeenCalled();
});
it("requires at least one emotion and applies new choices at the start", async () => {
  await start();
  fireEvent.click(screen.getByRole("button", { name: "감정 변경" }));
  const dialog = screen.getByRole("dialog");
  fireEvent.click(within(dialog).getByRole("button", { name: /불안/ }));
  expect(
    (within(dialog).getByRole("button", { name: "적용" }) as HTMLButtonElement)
      .disabled,
  ).toBe(true);
  fireEvent.click(within(dialog).getByRole("button", { name: "조급함" }));
  fireEvent.click(within(dialog).getByRole("button", { name: "적용" }));
  expect(order()).toContain("third");
  expect(order()).not.toContain("second");
  expect(screen.queryByRole("dialog")).toBeNull();
});
it("copies a stable URL that opens the exact public quote on a fresh visit", async () => {
  await start();
  const id = order()[0];
  fireEvent.click(
    screen.getAllByRole("button", { name: "이 문장의 링크 복사" })[0],
  );
  await waitFor(() => expect(writeText).toHaveBeenCalled());
  const url = writeText.mock.calls[0][0] as string;
  expect(new URL(url).hash).toBe("#/quotes/" + id);
  cleanup();
  window.history.replaceState(
    null,
    "",
    new URL(url).pathname + new URL(url).hash,
  );
  render(<App />);
  expect(await screen.findByText("원문 " + id)).toBeTruthy();
  expect(document.querySelectorAll("article")).toHaveLength(1);
});
it("provides a manual link when clipboard access fails", async () => {
  writeText.mockRejectedValue(new Error("denied"));
  await start();
  fireEvent.click(
    screen.getAllByRole("button", { name: "이 문장의 링크 복사" })[0],
  );
  const dialog = await screen.findByRole("dialog", {
    name: "링크를 직접 복사해 주세요.",
  });
  expect(
    (within(dialog).getByLabelText("문장 링크") as HTMLInputElement).value,
  ).toContain("#/quotes/");
});
it.each(["private", "missing"])(
  "does not display unavailable shared quote %s",
  async (id) => {
    location.hash = "#/quotes/" + id;
    render(<App />);
    expect(await screen.findByText("문장을 찾을 수 없어요.")).toBeTruthy();
    expect(screen.queryByText("원문 private")).toBeNull();
  },
);
it("switches language without changing the reading order, and keeps originals with registered translations", async () => {
  await start();
  const before = order();
  fireEvent.click(screen.getByRole("button", { name: "EN" }));
  expect(order()).toEqual(before);
  expect(screen.getByText("Translation first")).toBeTruthy();
  expect(screen.getByText("원문 first")).toBeTruthy();
  expect(document.documentElement.lang).toBe("en");
  expect(localStorage.getItem("counsel.language")).toBe("en");
  cleanup();
  window.history.replaceState(null, "", "/#/sentences");
  render(<App />);
  expect(
    await screen.findByRole("button", { name: "Find words for me ↗" }),
  ).toBeTruthy();
});
it("uses the Korean tag name when no English name is registered", async () => {
  render(<App />);
  await screen.findByRole("button", { name: "EN" });
  fireEvent.click(screen.getByRole("button", { name: "EN" }));
  expect(await screen.findByRole("button", { name: "Anxiety" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "조급함" })).toBeTruthy();
});
it("paginates the recommendation list without changing priority or losing quotes", async () => {
  service.loadData.mockResolvedValue({
    quotes: Array.from({ length: 45 }, (_, i) => quote("item" + i)),
    tags,
  });
  await start();
  const before = order();
  fireEvent.click(screen.getByRole("button", { name: "전체 목록" }));
  expect(document.querySelectorAll(".result-item")).toHaveLength(20);
  fireEvent.click(screen.getByRole("button", { name: "다음" }));
  expect(document.querySelector(".result-item .quote-text")?.textContent).toBe(
    "원문 " + before[20],
  );
  fireEvent.click(screen.getByRole("button", { name: "다음" }));
  expect(document.querySelectorAll(".result-item")).toHaveLength(5);
  expect(
    (screen.getByRole("button", { name: "다음" }) as HTMLButtonElement)
      .disabled,
  ).toBe(true);
});
it("starts a new round, keeping score priority and avoiding adjacent duplicate when possible", () => {
  for (let run = 0; run < 20; run++) {
    const prior = createRound(quotes, tags, ["a", "b"]);
    const next = createRound(
      quotes,
      tags,
      ["a", "b"],
      false,
      prior.quotes.at(-1)?.id,
    );
    expect(next.quotes[0].id).toBe("first");
    expect(next.quotes[0].id).not.toBe(prior.quotes.at(-1)?.id);
    const random = createRound(quotes, tags, [], true, "first", () => 0.99);
    expect(random.quotes[0].id).not.toBe("first");
    expect(random.quotes).toHaveLength(3);
  }
});
it("continues a single-quote session safely", async () => {
  service.loadData.mockResolvedValue({ quotes: [quotes[0]], tags });
  await start();
  fireEvent.click(screen.getByRole("button", { name: /새 순서로 계속 읽기/ }));
  expect(order()).toEqual(["first"]);
  expect(screen.getByText("새로운 순서 2")).toBeTruthy();
});
it("renders administrator controls in English without translating stored quote text", () => {
  render(
    <LanguageContext.Provider value="en">
      <Admin
        quotes={quotes}
        tags={tags}
        busy={false}
        action={async (f) => {
          await f();
        }}
        refresh={async () => {}}
        notify={() => {}}
      />
    </LanguageContext.Provider>,
  );
  expect(screen.getByRole("heading", { name: "Manage quotes" })).toBeTruthy();
  expect(screen.getByText("원문 first")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Add quote +" })).toBeTruthy();
});
it("recovers from a direct reader URL without a session", async () => {
  location.hash = "#/read";
  render(<App />);
  expect(
    await screen.findByText("새로운 문장 탐색을 시작해 보세요."),
  ).toBeTruthy();
});
