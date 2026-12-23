import { useEffect, useRef, useState } from "react";
import { useText, type Language } from "./language";
import { SoundToggle } from "./SoundToggle";
import { speak, stopSpeaking } from "./speech";

export const INHALE = 4;
export const EXHALE = 6;
export const ROUNDS = 12;
const CYCLE = INHALE + EXHALE;
// 안내 음성이 끝났다는 신호가 오지 않아도 이 시간이 지나면 세기 시작한다.
export const INTRO_LIMIT = 12;
const numbers = ["하나", "둘", "셋", "넷", "다섯", "여섯"];

export function Breathing({
  language,
  onMenu,
}: {
  language: Language;
  onMenu: (page: "senses" | "sentences") => void;
}) {
  const t = useText(),
    [status, setStatus] = useState<
      "idle" | "intro" | "introPaused" | "running" | "paused" | "done"
    >("idle"),
    [second, setSecond] = useState(0),
    [muted, setMuted] = useState(false),
    // 그만하고 다시 시작했을 때 이전 안내의 끝 신호를 무시한다.
    introId = useRef(0);
  const inhaling = second % CYCLE < INHALE,
    // 들이쉬기와 내쉬기마다 1초부터 올라간다.
    count = (second % CYCLE) - (inhaling ? 0 : INHALE) + 1,
    round = Math.min(ROUNDS, Math.floor(second / CYCLE) + 1),
    active = status === "running" || status === "paused",
    paused = status === "paused" || status === "introPaused",
    busy = active || status === "intro" || status === "introPaused";
  const inhaleText = t("들이쉬세요", "Breathe in"),
    exhaleText = t("내쉬세요", "Breathe out");
  function say(text: string) {
    if (!muted) speak(text, language);
  }
  // 눈을 감아도 단계를 알 수 있게, 첫 1초는 숫자 대신 단계 이름을 읽는다.
  function cue() {
    if (count === 1)
      return inhaling
        ? t("들이마시고", "Breathe in")
        : t("내쉬고", "Breathe out");
    return t(numbers[count - 1], String(count));
  }
  function countFromStart(id: number) {
    if (id === introId.current)
      setStatus((now) => (now === "intro" ? "running" : now));
  }
  useEffect(() => {
    if (status === "running") say(cue());
  }, [status, second]);
  useEffect(() => {
    if (status === "intro") {
      const limit = setTimeout(
        () => countFromStart(introId.current),
        INTRO_LIMIT * 1000,
      );
      return () => clearTimeout(limit);
    }
    if (status !== "running") return;
    const timer = setTimeout(() => {
      const next = second + 1;
      if (next >= CYCLE * ROUNDS) {
        setStatus("done");
        say(
          t(
            "잘하셨어요. 천천히 눈을 뜨세요.",
            "Well done. Slowly open your eyes.",
          ),
        );
        return;
      }
      setSecond(next);
    }, 1000);
    return () => clearTimeout(timer);
  }, [status, second, muted, language]);
  // 눈을 감고 있는 동안 화면이 꺼지면 음성이 끊길 수 있어 켜 둔다.
  useEffect(() => {
    if (!busy) return;
    const lock = navigator.wakeLock?.request("screen").catch(() => null);
    return () => void lock?.then((held) => held?.release());
  }, [busy]);
  // 다른 메뉴로 옮기면 읽던 음성을 멈춘다.
  useEffect(() => stopSpeaking, []);
  // 첫 안내는 누른 순간에 읽어야 아이폰에서 소리가 난다.
  function start() {
    setSecond(0);
    const id = ++introId.current;
    const reading =
      !muted &&
      speak(
        t(
          "눈을 감고 호흡에 집중합니다. 4초 동안 숨을 들이마시고, 6초 동안 내쉽니다.",
          "Close your eyes and focus on your breath. Breathe in for 4 seconds and out for 6.",
        ),
        language,
        () => countFromStart(id),
      );
    setStatus(reading ? "intro" : "running");
  }
  function pause() {
    // 안내를 끊을 때 오는 끝 신호로 세기가 시작되지 않게 한다.
    introId.current++;
    stopSpeaking();
    setStatus(status === "intro" ? "introPaused" : "paused");
  }
  function stop() {
    introId.current++;
    stopSpeaking();
    setStatus("idle");
    setSecond(0);
  }
  return (
    <main className="guide">
      <h1>{t("4-6 호흡", "4-6 breathing")}</h1>
      <p className="guide-intro">
        {t(
          "4초 동안 들이쉬고 6초 동안 내쉬어요. 숨을 참지 않아요.",
          "Breathe in for 4 seconds and out for 6. No breath holding.",
        )}
      </p>
      <div className="breathing-stage">
        <div
          className="breathing-circle"
          data-phase={active && inhaling ? "in" : "out"}
          style={{ transitionDuration: `${inhaling ? INHALE : EXHALE}s` }}
          aria-hidden="true"
        />
        {/* 원이 커지고 작아져도 숫자 크기는 그대로다. */}
        {active && (
          <span className="breathing-number">
            {t(`${count}초`, `${count}s`)}
          </span>
        )}
        <SoundToggle
          muted={muted}
          onToggle={() => {
            if (!muted) stopSpeaking();
            setMuted(!muted);
          }}
        />
      </div>
      <p className="guide-phase" role="status">
        {status === "done"
          ? t("잘하셨어요", "Well done")
          : paused
            ? t("잠시 멈췄어요", "Paused")
            : status === "intro"
              ? t("눈을 감아 주세요", "Close your eyes")
              : active
              ? inhaling
                ? inhaleText
                : exhaleText
              : t("준비되면 시작해요", "Start when you are ready")}
      </p>
      <p className="guide-count">
        {active
          ? t(`${round}/${ROUNDS}번째`, `Breath ${round} of ${ROUNDS}`)
          : t("약 2분", "About 2 minutes")}
      </p>
      <div className="guide-actions">
        {busy && (
          // 주 버튼에 시선이 가도록 작은 고스트 버튼으로 둔다.
          <button
            className="stop-button"
            aria-label={t("그만하기", "Stop")}
            title={t("그만하기", "Stop")}
            onClick={stop}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M6 6h12v12H6z" />
            </svg>
          </button>
        )}
        {!busy && (
          <button className="primary" onClick={start}>
            {status === "done"
              ? t("한 번 더", "Once more")
              : t("시작", "Start")}
          </button>
        )}
        {(status === "running" || status === "intro") && (
          <button className="primary" onClick={pause}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
            </svg>
            {t("일시정지", "Pause")}
          </button>
        )}
        {paused && (
          <button
            className="primary"
            // 안내 중에 멈췄으면 안내를 처음부터 다시 읽는다.
            onClick={() =>
              status === "paused" ? setStatus("running") : start()
            }
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
            {t("계속", "Resume")}
          </button>
        )}
      </div>
      {status === "done" && (
        <div className="guide-next">
          <button className="text-button" onClick={() => onMenu("senses")}>
            {t("Step2로 가기", "Go to Step2")}
          </button>
          <button className="text-button" onClick={() => onMenu("sentences")}>
            {t("기타로 가기", "Go to More")}
          </button>
        </div>
      )}
      <p className="muted">
        {t(
          "어지럽거나 답답하면 멈추고 평소처럼 숨 쉬세요.",
          "If you feel dizzy or uncomfortable, stop and breathe normally.",
        )}
      </p>
    </main>
  );
}
