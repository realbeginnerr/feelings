// @vitest-environment happy-dom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  act,
  cleanup,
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

describe("senses guide", () => {
  it("reads each of the five steps and stops", () => {
    location.hash = "#/senses";
    render(<App />);
    expect(document.title).toBe("Step2");
    fireEvent.click(screen.getByRole("button", { name: "시작" }));
    for (let i = 0; i < 5; i++)
      fireEvent.click(screen.getByRole("button", { name: "다음" }));
    expect(spoken()).toEqual([
      "보이는 것 3개를 말해 보세요.",
      "들리는 것 3개를 말해 보세요.",
      "몸에 닿는 것 3개를 말해 보세요.",
      "맡아지는 냄새 1개를 말해 보세요.",
      "느껴지는 맛 1개를 말해 보세요.",
      "잘하셨어요. 지금 여기에 있어요.",
    ]);
    fireEvent.click(screen.getByRole("button", { name: "한 번 더" }));
    fireEvent.click(screen.getByRole("button", { name: "그만하기" }));
    screen.getByRole("button", { name: "시작" });
  });
  it("stays silent when muted", () => {
    location.hash = "#/senses";
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "소리 끄기" }));
    fireEvent.click(screen.getByRole("button", { name: "시작" }));
    fireEvent.click(screen.getByRole("button", { name: "다음" }));
    screen.getByText("2 / 5");
    expect(spoken()).toEqual([]);
  });
});

describe("breathing home", () => {
  it("guides 4 seconds in and 6 seconds out by voice without quote data", async () => {
    render(<App />);
    expect(document.title).toBe("Step1");
    expect(spoken()).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "시작" }));
    expect(spoken()).toEqual(["들이쉬세요"]);
    await tick(3);
    expect(spoken()).toHaveLength(1);
    await tick(1);
    expect(spoken()).toEqual(["들이쉬세요", "내쉬세요"]);
    await tick(6);
    expect(spoken().at(-1)).toBe("들이쉬세요");
    screen.getByText("1초");
    screen.getByText("2/12번째");
  });
  it("counts up inside the circle, restarting at each phase", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "시작" }));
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
    fireEvent.click(screen.getByRole("button", { name: "시작" }));
    await tick(120);
    screen.getByRole("button", { name: "한 번 더" });
    expect(spoken().filter((text) => text === "내쉬세요")).toHaveLength(12);
  });
  it("pauses, mutes and stops", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "시작" }));
    await tick(2);
    fireEvent.click(screen.getByRole("button", { name: "일시정지" }));
    await tick(10);
    fireEvent.click(screen.getByRole("button", { name: "소리 끄기" }));
    fireEvent.click(screen.getByRole("button", { name: "계속" }));
    screen.getByText("3초");
    await tick(2);
    expect(spoken()).toEqual(["들이쉬세요"]);
    fireEvent.click(screen.getByRole("button", { name: "그만하기" }));
    screen.getByRole("button", { name: "시작" });
  });
  it("moves between the four menus and keeps tab titles equal to them", async () => {
    render(<App />);
    for (const [name, hash] of [
      ["Step2", "#/senses"],
      ["Step3", "#/cbt"],
      ["기타", "#/sentences"],
      ["Step1", ""],
    ]) {
      fireEvent.click(screen.getByRole("link", { name }));
      expect(location.hash).toBe(hash);
      expect(document.title).toBe(name);
    }
    expect(cancel).toHaveBeenCalled();
  });
});
