// @vitest-environment happy-dom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  act,
  cleanup,
  within,
} from "@testing-library/react";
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
  ADMIN_EMAIL: "admin@example.com",
  login: vi.fn(),
  logout: vi.fn(),
}));
import { App } from "../src/main";

const speak = vi.fn(),
  cancel = vi.fn();
const spoken = () => speak.mock.calls.map((call) => call[0].text);
const tick = async (seconds: number) => {
  for (let i = 0; i < seconds; i++)
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
};
// '처음으로'를 누르고 팝업에서 한 번 더 확인한다.
const startOver = () => {
  fireEvent.click(screen.getByRole("button", { name: "처음으로" }));
  fireEvent.click(
    within(screen.getByRole("dialog")).getByRole("button", {
      name: "처음으로",
    }),
  );
};
beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  vi.stubGlobal(
    "SpeechSynthesisUtterance",
    class {
      constructor(public text: string) {}
    },
  );
  Object.defineProperty(window, "speechSynthesis", {
    configurable: true,
    value: { speak, cancel, getVoices: () => [] },
  });
  // 음소거 설정은 기억되므로 시험마다 비운다.
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem("counsel.language", "ko");
  location.hash = "";
  // 문장 데이터가 끝내 오지 않아도 호흡은 쓸 수 있어야 한다.
  service.loadData.mockReturnValue(new Promise(() => {}));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("thought guide", () => {
  it("waits for a tap on every step, with no time limit", async () => {
    location.hash = "#/cbt";
    render(<App />);
    expect(document.title).toBe("Step3");
    fireEvent.click(screen.getByRole("button", { name: "시작" }));
    await tick(120);
    expect(spoken()).toHaveLength(1);
    expect(spoken()[0]).toContain("다섯 가지를 천천히 물어볼게요");
    expect(spoken()[0]).toMatch(/지금 어떤 감정이 느껴지나요\?$/);
    fireEvent.click(screen.getByRole("button", { name: "다음" }));
    expect(spoken()[1]).toContain("알아차리기만 하면 돼요. 몸에는 어떤 느낌이 있나요?");
    screen.getByText("1/5번째");
    for (let i = 0; i < 5; i++)
      fireEvent.click(screen.getByRole("button", { name: "다음" }));
    expect(spoken()).toHaveLength(7);
    expect(spoken()[2]).toMatch(/^지금 가장 두려운 것은/);
    screen.getByRole("button", { name: "한 번 더" });
  });
});

describe("senses guide", () => {
  it("reads each of the five steps and stops", () => {
    location.hash = "#/senses";
    render(<App />);
    expect(document.title).toBe("Step2");
    fireEvent.click(screen.getByRole("button", { name: "시작" }));
    for (let i = 0; i < 5; i++)
      fireEvent.click(screen.getByRole("button", { name: "다음" }));
    expect(spoken()).toEqual([
      "지금 눈에 보이는 것 3개를 말해 보세요. 그 생김새를 자세히 묘사해 주세요.",
      "지금 들리는 소리 3개를 말해 보세요. 그 소리의 크기와 높낮이를 자세히 묘사해 주세요. 들리는 소리가 없다면 예전에 들었던 소리를 떠올려 말해 보세요.",
      "지금 몸에 닿아 있는 감촉 3개를 말해 보세요. 그 온도와 질감을 자세히 묘사해 주세요.",
      "지금 맡을 수 있는 냄새나 향 1개를 말해 보세요. 그 냄새가 어떤 느낌인지 자세히 묘사해 주세요. 만약 아무런 냄새가 없다면 예전에 맡았던 냄새나 향을 떠올려 말해 보세요.",
      "지금 맛을 느낄 수 있는 것 1개를 말해 보세요. 그 맛이 어떤지 자세히 묘사해 주세요. 만약 맛볼 것이 없다면 예전에 맛봤던 맛을 떠올려 말해 보세요.",
      "잘하셨어요. 조금 나아지셨나요? 아직이면 한 번 더 해도 좋아요.",
    ]);
    fireEvent.click(screen.getByRole("button", { name: "한 번 더" }));
    startOver();
    screen.getByRole("button", { name: "시작" });
  });
  it("stays silent when muted", () => {
    location.hash = "#/senses";
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "소리 끄기" }));
    fireEvent.click(screen.getByRole("button", { name: "시작" }));
    fireEvent.click(screen.getByRole("button", { name: "다음" }));
    screen.getByText("두 번째 감각");
    expect(spoken()).toEqual([]);
  });
  it("shows the whole script without speaking", () => {
    location.hash = "#/senses";
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "스크립트 보기" }));
    screen.getByRole("dialog", { name: "스크립트" });
    screen.getByText(/지금 맛을 느낄 수 있는 것 1개를 말해 보세요/);
    fireEvent.click(screen.getByRole("button", { name: "닫기" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(spoken()).toEqual([]);
  });
  it("goes back one step, but not before the first", () => {
    location.hash = "#/senses";
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "시작" }));
    const back = () => screen.getByRole("button", { name: "뒤로" });
    expect((back() as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "다음" }));
    fireEvent.click(back());
    screen.getByText("첫 번째 감각");
    expect(spoken().at(-1)).toBe(
      "지금 눈에 보이는 것 3개를 말해 보세요. 그 생김새를 자세히 묘사해 주세요.",
    );
  });
});

// 시작을 누르면 바로 센다.
const startCounting = () =>
  fireEvent.click(screen.getByRole("button", { name: "시작" }));

describe("breathing home", () => {
  it("counts aloud as soon as start is pressed", async () => {
    render(<App />);
    expect(document.title).toBe("Step1");
    expect(spoken()).toEqual([]);
    startCounting();
    expect(spoken()).toEqual(["들이마시고"]);
    await tick(10);
    expect(spoken().join(" ")).toBe(
      "들이마시고 둘 셋 넷 내쉬고 둘 셋 넷 다섯 여섯 들이마시고",
    );
    screen.getByText("2/12번째");
  });
  it("counts up inside the circle, restarting at each phase", async () => {
    render(<App />);
    startCounting();
    const counts = [];
    for (let i = 0; i < 11; i++) {
      counts.push(document.querySelector(".breathing-number")!.textContent);
      await tick(1);
    }
    expect(counts.join(" ")).toBe(
      "1초 2초 3초 4초 1초 2초 3초 4초 5초 6초 1초",
    );
  });
  it("finishes after twelve breaths", async () => {
    render(<App />);
    startCounting();
    await tick(120);
    screen.getByRole("button", { name: "한 번 더" });
    expect(spoken().filter((text) => text === "내쉬고")).toHaveLength(12);
    expect(spoken().at(-1)).toBe(
      "잘하셨어요. 조금 나아지셨나요? 아직이면 한 번 더 해도 좋아요.",
    );
    screen.getByText(/조금 나아지셨나요/);
    fireEvent.click(screen.getByRole("button", { name: "다음 단계로" }));
    expect(location.hash).toBe("#/senses");
  });
  it("pauses, mutes and stops", async () => {
    render(<App />);
    startCounting();
    await tick(2);
    fireEvent.click(screen.getByRole("button", { name: "일시정지" }));
    await tick(10);
    fireEvent.click(screen.getByRole("button", { name: "소리 끄기" }));
    fireEvent.click(screen.getByRole("button", { name: "계속" }));
    screen.getByText("3초");
    await tick(2);
    expect(spoken()).toEqual(["들이마시고", "둘", "셋"]);
    startOver();
    screen.getByRole("button", { name: "시작" });
  });
  it("keeps the progress of each step while visiting other menus", async () => {
    render(<App />);
    const go = (name: string) =>
      fireEvent.click(
        within(
          screen.getByRole("navigation", { name: "서비스 메뉴" }),
        ).getByRole("link", { name }),
      );
    startCounting();
    await tick(2);
    go("Step2");
    fireEvent.click(screen.getByRole("button", { name: "시작" }));
    fireEvent.click(screen.getByRole("button", { name: "다음" }));
    go("Step1");
    screen.getByText("3초");
    screen.getByRole("button", { name: "계속" });
    go("Step2");
    screen.getByText("두 번째 감각");
    startOver();
    go("Step3");
    go("Step2");
    screen.getByRole("button", { name: "시작" });
  });
  it("moves between the four menus and keeps tab titles equal to them", async () => {
    render(<App />);
    for (const [name, hash] of [
      ["Step2", "#/senses"],
      ["Step3", "#/cbt"],
      ["평상시", "#/sentences"],
      ["Step1", ""],
    ]) {
      // 모바일 더보기 메뉴에도 같은 이름의 링크가 있어 상단 메뉴에서 고른다.
      const bar = screen.getByRole("navigation", { name: "서비스 메뉴" });
      fireEvent.click(within(bar).getByRole("link", { name }));
      expect(location.hash).toBe(hash);
      expect(document.title).toBe(name);
    }
    expect(cancel).toHaveBeenCalled();
  });
});
