import { useEffect, useState } from "react";
import { useText, type Language } from "./language";
import { CalmFace } from "./CalmFace";
import { ScriptViewer } from "./ScriptViewer";
import { SoundToggle, useMuted } from "./SoundToggle";
import { DoneActions } from "./DoneActions";
import { InstallButton } from "./InstallButton";
import { speak, stopSpeaking } from "./speech";
import { ProgressBar } from "./ProgressBar";
import { KeepNote } from "./KeepNote";
import { RestartButton } from "./RestartButton";
import { readProgress, useSaveProgress } from "./progress";

export type Step = {
  circle?: string;
  count: string;
  // 진행 막대에 채울 칸과 전체 칸.
  progress: [number, number];
  label: string;
  /* 화면에서 작은 글씨로 덧붙이는 말. speech에는 함께 넣는다. */
  note?: string;
  speech: string;
};

const Chevron = ({ d }: { d: string }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

// 사용자가 눌러 넘기는 음성 안내(감각·CBT). 화면 구조와 버튼 위치는 호흡 화면(Breathing)과 똑같이 둔다.
export function TapGuide({
  id,
  language,
  title,
  intro,
  total,
  steps,
  done,
  onNext,
}: {
  onNext: () => void;
  // 진행 위치를 저장할 이름.
  id: string;
  language: Language;
  title: string;
  intro: string;
  total: string;
  steps: Step[];
  // result는 끝난 화면에 보여 주는 '방금 한 일' 한 줄이다.
  done: { speech: string; result: string; nextLabel?: string };
}) {
  const t = useText(),
    // -1은 시작 전, steps.length는 마친 상태다.
    [index, setIndex] = useState(() => readProgress(id) ?? -1),
    [muted, setMuted] = useMuted(),
    [stopped, setStopped] = useState(false),
    [paused, setPaused] = useState(false);
  const finished = index === steps.length,
    active = index >= 0 && !finished,
    step = active ? steps[index] : undefined;
  useSaveProgress(id, active ? index : null);
  // 누른 순간에 읽어야 아이폰에서 소리가 난다.
  function go(next: number) {
    setPaused(false);
    setIndex(next);
    if (!muted) speak(steps[next]?.speech ?? done.speech, language);
  }
  // 일시정지는 읽던 음성을 멈추고, 계속은 지금 단계를 처음부터 다시 읽는다.
  function togglePause() {
    if (paused) return go(index);
    stopSpeaking();
    setPaused(true);
  }
  function stop() {
    stopSpeaking();
    setPaused(false);
    setStopped(true);
    setIndex(-1);
  }
  function pauseToAsk() {
    const wasPaused = paused;
    if (!wasPaused) togglePause();
    return () => {
      if (!wasPaused) go(index);
    };
  }
  // 다른 메뉴로 옮기면 읽던 음성을 멈춘다.
  useEffect(() => stopSpeaking, []);
  // 첫 단계에서도 자리를 지켜, 버튼 위치가 단계마다 바뀌지 않게 한다.
  const back = (
    <button
      className="stop-button"
      disabled={index === 0}
      onClick={() => go(index - 1)}
    >
      <Chevron d="M15 5l-7 7 7 7" />
      {t("뒤로", "Back")}
    </button>
  );
  return (
    <main className="guide">
      <h1>{title}</h1>
      <p className="guide-intro">{intro}</p>
      <div className="breathing-stage">
        <div className="breathing-circle" data-phase="out" aria-hidden="true" />
        {index === -1 && <CalmFace />}
        {step?.circle && (
          <span className="breathing-number">{step.circle}</span>
        )}
        <SoundToggle
          hint={index === -1}
          muted={muted}
          onToggle={() => {
            if (!muted) stopSpeaking();
            setMuted(!muted);
          }}
        />
        <ScriptViewer
          current={index}
          lines={[
            ...steps.map((item) => ({
              heading: item.count,
              text: item.speech,
            })),
            { heading: t("마침", "End"), text: done.speech },
          ]}
        />
      </div>
      <p className="guide-phase" role="status">
        {finished
          ? t("잘하셨어요", "Well done")
          : active && paused
            ? t("잠시 멈췄어요", "Paused")
            : (step?.label ??
              (stopped
                ? t("여기까지도 괜찮아요", "It is okay to stop here")
                : t("준비되면 시작해요", "Start when you are ready")))}
      </p>
      {/* 진행 중에는 안내가 없는 단계에도 자리를 지켜 버튼 위치가 바뀌지 않게 한다.
          시작 전과 마친 뒤에는 자리를 잡지 않아 다른 단계 화면과 배치가 같다. */}
      {active && steps.some((item) => item.note) && (
        <p className="guide-note">{step?.note}</p>
      )}
      {finished && <p className="guide-result">{done.result}</p>}
      <p className="guide-count">
        {finished
          ? t(
              "조금 나아지셨나요?\n아직이면 한 번 더 해도 좋아요.",
              "Are you feeling a little better?\nIf not yet, it is fine to do it once more.",
            )
          : step ? (
              <ProgressBar
                label={step.count}
                value={step.progress[0]}
                max={step.progress[1]}
                segments
              />
            ) : (
              total
            )}
      </p>
      <div className="guide-actions">
        {active ? (
          <>
            {back}
            <button className="stop-button" onClick={togglePause}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  d={paused ? "M8 5v14l11-7z" : "M6 5h4v14H6zM14 5h4v14h-4z"}
                />
              </svg>
              {paused ? t("계속", "Resume") : t("일시정지", "Pause")}
            </button>
            <button className="primary" onClick={() => go(index + 1)}>
              {t("다음", "Next")}
              <Chevron d="M9 5l7 7-7 7" />

            </button>
          </>
        ) : finished ? (
          <DoneActions
            onRepeat={() => go(0)}
            onNext={onNext}
            nextLabel={done.nextLabel}
          />
        ) : (
          <button className="primary" onClick={() => go(0)}>
            {t("시작", "Start")}
          </button>
        )}
      </div>
      {active && <KeepNote />}
      <div className="guide-stop">
        {active && (
          <RestartButton onPause={pauseToAsk} onConfirm={stop} />
        )}
        <InstallButton />
      </div>
    </main>
  );
}
