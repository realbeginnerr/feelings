import { useEffect, useState } from "react";
import { useText, type Language } from "./language";
import { speak, stopSpeaking } from "./speech";

export const INHALE = 4;
export const EXHALE = 6;
export const ROUNDS = 12;
const CYCLE = INHALE + EXHALE;

export function Breathing({
  language,
  onMenu,
}: {
  language: Language;
  onMenu: (page: "senses" | "sentences") => void;
}) {
  const t = useText(),
    [status, setStatus] = useState<"idle" | "running" | "paused" | "done">(
      "idle",
    ),
    [second, setSecond] = useState(0),
    [muted, setMuted] = useState(false);
  const inhaling = second % CYCLE < INHALE,
    // 들이쉬기와 내쉬기마다 1초부터 올라간다.
    count = (second % CYCLE) - (inhaling ? 0 : INHALE) + 1,
    round = Math.min(ROUNDS, Math.floor(second / CYCLE) + 1),
    active = status === "running" || status === "paused";
  const inhaleText = t("들이쉬세요", "Breathe in"),
    exhaleText = t("내쉬세요", "Breathe out");
  // 아이콘은 지금 상태를, 이름은 누르면 할 일을 알려 준다.
  const soundLabel = muted
    ? t("소리 켜기", "Sound on")
    : t("소리 끄기", "Sound off");
  function say(text: string, silent = muted) {
    if (!silent) speak(text, language);
  }
  useEffect(() => {
    if (status !== "running") return;
    const timer = setTimeout(() => {
      const next = second + 1;
      if (next >= CYCLE * ROUNDS) {
        setStatus("done");
        say(t("잘하셨어요. 편하게 숨 쉬세요.", "Well done. Breathe easily."));
        return;
      }
      setSecond(next);
      if (next % CYCLE === 0) say(inhaleText);
      else if (next % CYCLE === INHALE) say(exhaleText);
    }, 1000);
    return () => clearTimeout(timer);
  }, [status, second, muted, language]);
  // 다른 메뉴로 옮기면 읽던 음성을 멈춘다.
  useEffect(() => stopSpeaking, []);
  // 첫 안내는 누른 순간에 읽어야 아이폰에서 소리가 난다.
  function start() {
    setSecond(0);
    setStatus("running");
    say(inhaleText);
  }
  function stop() {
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
        <button
          className="sound-toggle"
          aria-label={soundLabel}
          title={soundLabel}
          onClick={() => {
            if (!muted) stopSpeaking();
            setMuted(!muted);
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 5 6 9H3v6h3l5 4z" />
            <path
              d={
                muted
                  ? "m16 9 6 6m0-6-6 6"
                  : "M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"
              }
            />
          </svg>
        </button>
      </div>
      <p className="guide-phase" role="status">
        {status === "done"
          ? t("잘하셨어요", "Well done")
          : status === "paused"
            ? t("잠시 멈췄어요", "Paused")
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
        {!active && (
          <button className="primary" onClick={start}>
            {status === "done"
              ? t("한 번 더", "Once more")
              : t("시작", "Start")}
          </button>
        )}
        {status === "running" && (
          <button
            className="primary"
            onClick={() => {
              stopSpeaking();
              setStatus("paused");
            }}
          >
            {t("일시정지", "Pause")}
          </button>
        )}
        {status === "paused" && (
          <button
            className="primary"
            onClick={() => {
              setStatus("running");
              say(inhaling ? inhaleText : exhaleText);
            }}
          >
            {t("계속", "Resume")}
          </button>
        )}
        {active && (
          <button className="secondary" onClick={stop}>
            {t("그만하기", "Stop")}
          </button>
        )}
      </div>
      {status === "done" && (
        <div className="guide-next">
          <button className="text-button" onClick={() => onMenu("senses")}>
            {t("감각으로 가기", "Go to Senses")}
          </button>
          <button className="text-button" onClick={() => onMenu("sentences")}>
            {t("문장 읽기", "Read quotes")}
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
