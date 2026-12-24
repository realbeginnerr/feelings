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
// '처음으로'는 묻지 않고 바로 돌아간다.
const startOver = () =>
  fireEvent.click(screen.getByRole("button", { name: "처음으로" }));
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
  // 소리는 기본이 꺼짐이라, 읽는 내용을 확인하는 시험은 켠 상태로 시작한다.
  sessionStorage.setItem("counsel.soundOn", "1");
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
    expect(spoken()[0]).toBe(
      "지금의 감정을 알아차리는 단계예요. 지금 어떤 감정이 느껴지나요?",
    );
    fireEvent.click(screen.getByRole("button", { name: "다음" }));
    expect(spoken()[1]).toBe("몸에는 어떤 느낌이 있나요?");
    screen.getByText("1/5번째");
    // 짧은 제목 아래에 전체 문장이 보이고, 음성은 제목을 읽지 않는다.
    screen.getByText("몸의 느낌은요?");
    screen.getByText("몸에는 어떤 느낌이 있나요?");
    expect(spoken().join(" ")).not.toContain("몸의 느낌은요?");
    for (let i = 0; i < 4; i++)
      fireEvent.click(screen.getByRole("button", { name: "다음" }));
    // 마지막 단계의 버튼은 '완료'다.
    fireEvent.click(screen.getByRole("button", { name: "완료" }));
    expect(spoken()).toHaveLength(7);
    expect(spoken()[2]).toMatch(/^지금 두려움이 느껴진다면/);
    // 도움 요청 안내는 화면·스크립트에만 있고 읽지 않는다.
    expect(spoken().join(" ")).not.toContain("119");
    screen.getByRole("button", { name: "한 번 더" });
  });
});

describe("senses guide", () => {
  it("reads each of the five steps and stops", () => {
    location.hash = "#/senses";
    render(<App />);
    expect(document.title).toBe("Step2");
    fireEvent.click(screen.getByRole("button", { name: "시작" }));
    for (let i = 0; i < 4; i++)
      fireEvent.click(screen.getByRole("button", { name: "다음" }));
    fireEvent.click(screen.getByRole("button", { name: "완료" }));
    expect(spoken()).toEqual([
      "지금 눈에 보이는 것 하나를 자세히 묘사해 주세요.",
      "지금 들리는 소리 하나를 자세히 묘사해 주세요.",
      "지금 느껴지는 촉감 하나를 자세히 묘사해 주세요.",
      "지금 맡을 수 있는 향 하나를 자세히 묘사해 주세요.",
      "지금 느낄 수 있는 맛 하나를 자세히 묘사해 주세요.",
      "잘하셨어요. 다섯 가지 감각을 모두 살펴봤어요. 조금 나아지셨나요? 아직이면 한 번 더 해도 좋아요.",
    ]);
    fireEvent.click(screen.getByRole("button", { name: "한 번 더" }));
    startOver();
    screen.getByRole("button", { name: "시작" });
  });
  it("moves between steps with a sideways swipe", () => {
    location.hash = "#/senses";
    render(<App />);
    const swipe = (dx: number, dy = 0) => {
      const main = screen.getByRole("main");
      fireEvent.touchStart(main, { touches: [{ clientX: 200, clientY: 300 }] });
      fireEvent.touchEnd(main, {
        changedTouches: [{ clientX: 200 + dx, clientY: 300 + dy }],
      });
    };
    // 시작 전에는 밀어도 시작하지 않는다.
    swipe(-100);
    screen.getByRole("button", { name: "시작" });
    fireEvent.click(screen.getByRole("button", { name: "시작" }));
    swipe(-100);
    screen.getByText("두 번째 감각");
    swipe(-100, 120);
    swipe(-20);
    screen.getByText("두 번째 감각");
    swipe(100);
    swipe(100);
    screen.getByText("첫 번째 감각");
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
  it("starts with sound off and remembers turning it on", () => {
    sessionStorage.clear();
    location.hash = "#/senses";
    render(<App />);
    screen.getByText("소리로 들으려면 켜 주세요.");
    fireEvent.click(screen.getByRole("button", { name: "소리 켜기" }));
    expect(screen.queryByText("소리로 들으려면 켜 주세요.")).toBeNull();
    cleanup();
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "시작" }));
    expect(spoken()).toEqual(["지금 눈에 보이는 것 하나를 자세히 묘사해 주세요."]);
  });
  it("shows the whole script without speaking", () => {
    location.hash = "#/senses";
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "스크립트 보기" }));
    screen.getByRole("dialog", { name: "스크립트" });
    screen.getByText(/지금 느낄 수 있는 맛 하나/);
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
      "지금 눈에 보이는 것 하나를 자세히 묘사해 주세요.",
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
      "잘하셨어요. 약 2분 동안 12번 호흡했어요. 천천히 호흡하면 긴장을 푸는 데 도움이 될 수 있어요. 조금 나아지셨나요? 아직이면 한 번 더 해도 좋아요.",
    );
    screen.getByText(/조금 나아지셨나요/);
    // 메뉴에도 같은 이름이 있어 완료 화면의 버튼을 고른다.
    fireEvent.click(screen.getByRole("button", { name: "Step2" }));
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
      ["응원 문구", "#/sentences"],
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
