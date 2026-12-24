import { useEffect, useState } from "react";
import { useText, type Language } from "./language";
import { CalmFace } from "./CalmFace";
import { SoundToggle, useMuted } from "./SoundToggle";
import { DoneActions } from "./DoneActions";
import { InstallButton } from "./InstallButton";
import { ProgressBar } from "./ProgressBar";
import { KeepNote } from "./KeepNote";
import { RestartButton } from "./RestartButton";
import { readProgress, useSaveProgress } from "./progress";
import { speak, stopSpeaking } from "./speech";

export const INHALE = 4;
export const EXHALE = 6;
export const ROUNDS = 12;
const CYCLE = INHALE + EXHALE;
const numbers = ["하나", "둘", "셋", "넷", "다섯", "여섯"];

export function Breathing({
  language,
  onNext,
}: {
  language: Language;
  onNext: () => void;
}) {
  // 하다가 다른 메뉴에 다녀오면 멈춘 상태로 이어 한다.
  const [saved] = useState(() => readProgress("breathing"));
  const t = useText(),
    [status, setStatus] = useState<"idle" | "running" | "paused" | "done">(
      saved === null ? "idle" : "paused",
    ),
    [second, setSecond] = useState(saved ?? 0),
    [muted, setMuted] = useMuted(),
    [stopped, setStopped] = useState(false);
  const inhaling = second % CYCLE < INHALE,
    // 들이쉬기와 내쉬기마다 1초부터 올라간다.
    count = (second % CYCLE) - (inhaling ? 0 : INHALE) + 1,
    round = Math.min(ROUNDS, Math.floor(second / CYCLE) + 1),
    active = status === "running" || status === "paused",
    paused = status === "paused";
  useSaveProgress("breathing", active ? second : null);
  const inhaleText = t("들이쉬어요", "Breathe in"),
    exhaleText = t("내쉬어요", "Breathe out");
  function say(text: string) {
    if (!muted) speak(text, language);
  }
  // 화면을 보지 않아도 단계를 알 수 있게, 첫 1초는 숫자 대신 단계 이름을 읽는다.
  function cue() {
    if (count === 1)
      return inhaling
        ? t("들이마시고", "Breathe in")
        : t("내쉬고", "Breathe out");
    return t(numbers[count - 1], String(count));
  }
  useEffect(() => {
    // 첫 '들이마시고'는 누른 순간 start()에서 읽는다.
    if (status === "running" && second > 0) say(cue());
  }, [status, second]);
  useEffect(() => {
    if (status !== "running") return;
    const timer = setTimeout(() => {
      const next = second + 1;
      if (next >= CYCLE * ROUNDS) {
        setStatus("done");
        say(
          t(
            "잘하셨어요. 조금 나아지셨나요? 아직이면 한 번 더 해도 좋아요.",
            "Well done. Are you feeling a little better? If not yet, it is fine to do it once more.",
          ),
        );
        return;
      }
      setSecond(next);
    }, 1000);
    return () => clearTimeout(timer);
  }, [status, second, muted, language]);
  // 음성을 따라 하는 동안 화면이 꺼지면 음성이 끊길 수 있어 켜 둔다.
  useEffect(() => {
    if (!active) return;
    const lock = navigator.wakeLock?.request("screen").catch(() => null);
    return () => void lock?.then((held) => held?.release());
  }, [active]);
  // 다른 메뉴로 옮기면 읽던 음성을 멈춘다.
  useEffect(() => stopSpeaking, []);
  // 누르자마자 센다. 첫 말은 누른 순간에 읽어야 아이폰에서 소리가 난다.
  function start() {
    setSecond(0);
    setStatus("running");
    say(t("들이마시고", "Breathe in"));
  }
  function pause() {
    stopSpeaking();
    setStatus("paused");
  }
  function stop() {
    stopSpeaking();
    setStopped(true);
    setStatus("idle");
    setSecond(0);
  }
  function pauseToAsk() {
    const wasRunning = status === "running";
    if (wasRunning) pause();
    return () => {
      if (wasRunning) setStatus("running");
    };
  }
  return (
    <main className="guide">
      <h1>{t("호흡에 집중하기", "Focus on your breath")}</h1>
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
        {status === "idle" && <CalmFace />}
        {/* 원이 커지고 작아져도 숫자 크기는 그대로다. */}
        {active && (
          <span className="breathing-number">
            {t(`${count}초`, `${count}s`)}
          </span>
        )}
        <SoundToggle
          hint={status === "idle"}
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
            : active
              ? inhaling
                ? inhaleText
                : exhaleText
              : stopped
                ? t("여기까지도 괜찮아요", "It is okay to stop here")
                : t("준비되면 시작해요", "Start when you are ready")}
      </p>
      {status === "done" && (
        <p className="guide-result">
          {t(
            `약 2분 동안 ${ROUNDS}번 호흡했어요.\n천천히 호흡하면 긴장을 푸는 데 도움이 될 수 있어요.`,
            `You took ${ROUNDS} breaths in about 2 minutes.\nSlow breathing may help ease tension.`,
          )}
        </p>
      )}
      <p className="guide-count">
        {active ? (
          <ProgressBar
            label={t(`${round}/${ROUNDS}번째`, `Breath ${round} of ${ROUNDS}`)}
            value={second + 1}
            max={CYCLE * ROUNDS}
          />
        ) : status === "done"
            ? t(
              "조금 나아지셨나요?\n아직이면 한 번 더 해도 좋아요.",
              "Are you feeling a little better?\nIf not yet, it is fine to do it once more.",
            )
            : (
                t("약 2분", "About 2 minutes")
              )}
      </p>
      <div className="guide-actions">
        {status === "idle" && (
          <button className="primary" onClick={start}>
            {t("시작", "Start")}
          </button>
        )}
        {status === "done" && (
          <DoneActions onRepeat={start} onNext={onNext} />
        )}
        {status === "running" && (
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
          <button className="primary" onClick={() => setStatus("running")}>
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
      {active && <KeepNote steps={false} />}
      {/* 주 버튼에 시선이 가도록 맨 아래의 글자 버튼으로 둔다. 자리는 늘 잡아 화면이 움직이지 않게 한다. */}
      <div className="guide-stop">
        {active && (
          <RestartButton onPause={pauseToAsk} onConfirm={stop} />
        )}
        <InstallButton />
      </div>
    </main>
  );
}
