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
    remaining = inhaling
      ? INHALE - (second % CYCLE)
      : CYCLE - (second % CYCLE),
    round = Math.min(ROUNDS, Math.floor(second / CYCLE) + 1),
    active = status === "running" || status === "paused";
  const inhaleText = t("들이쉬세요", "Breathe in"),
    exhaleText = t("내쉬세요", "Breathe out");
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
    <main className="breathing">
      <h1>{t("4-6 호흡", "4-6 breathing")}</h1>
      <p className="breathing-intro">
        {t(
          "4초 동안 들이쉬고 6초 동안 내쉬어요. 숨을 참지 않아요.",
          "Breathe in for 4 seconds and out for 6. No breath holding.",
        )}
      </p>
      <div
        className="breathing-circle"
        data-phase={active && inhaling ? "in" : "out"}
        style={{ transitionDuration: `${inhaling ? INHALE : EXHALE}s` }}
        aria-hidden="true"
      />
      <p className="breathing-phase" role="status">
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
      <p className="breathing-count">
        {active
          ? t(
              `${remaining}초 · ${round}/${ROUNDS}번째`,
              `${remaining}s · breath ${round} of ${ROUNDS}`,
            )
          : t("약 2분", "About 2 minutes")}
      </p>
      <div className="breathing-actions">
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
        <button
          className="secondary"
          onClick={() => {
            if (!muted) stopSpeaking();
            setMuted(!muted);
          }}
        >
          {muted ? t("소리 켜기", "Sound on") : t("소리 끄기", "Sound off")}
        </button>
      </div>
      {status === "done" && (
        <div className="breathing-next">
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
