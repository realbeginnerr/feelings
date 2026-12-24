import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type TouchEvent,
} from "react";
import { useText, type Language } from "./language";
import { CalmFace } from "./CalmFace";
import { ScriptViewer } from "./ScriptViewer";
import { SoundToggle, useMuted } from "./SoundToggle";
import { DoneActions } from "./DoneActions";
import { speak, stopSpeaking } from "./speech";
import { ProgressBar } from "./ProgressBar";
import { readProgress, useSaveProgress } from "./progress";

export type Step = {
  // 원 안에 보여 주는 그림.
  circle?: ReactNode;
  count: string;
  // 진행 막대에 채울 칸과 전체 칸.
  progress: [number, number];
  label: ReactNode;
  // 짧은 제목 아래와 스크립트에 함께 보여 주는 전체 문장. 음성은 제목을 빼고 speech만 읽는다.
  detail?: string;
  // 다음 문단으로 화면과 스크립트에만 보여 주고 음성으로는 읽지 않는 안내.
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
  done: { speech: string; result: string; nextLabel: string };
}) {
  const t = useText(),
    // -1은 시작 전, steps.length는 마친 상태다.
    [index, setIndex] = useState(() => readProgress(id) ?? -1),
    [muted, setMuted] = useMuted();
  const finished = index === steps.length,
    active = index >= 0 && !finished,
    step = active ? steps[index] : undefined;
  useSaveProgress(id, active ? index : null);
  // 누른 순간에 읽어야 아이폰에서 소리가 난다.
  function go(next: number) {
    setIndex(next);
    if (!muted) speak(steps[next]?.speech ?? done.speech, language);
  }
  function stop() {
    stopSpeaking();
    setIndex(-1);
  }
  // 다른 메뉴로 옮기면 읽던 음성을 멈춘다.
  useEffect(() => stopSpeaking, []);
  // 휴대폰에서는 왼쪽으로 밀면 다음, 오른쪽으로 밀면 이전 단계로 간다. 시작 전과 마친 화면은 버튼만 쓴다.
  const touch = useRef<{ x: number; y: number } | null>(null);
  function swipeStart(e: TouchEvent) {
    // 두 손가락(확대)과 스크립트 팝업 안에서 민 것은 세지 않는다.
    const inDialog = (e.target as HTMLElement).closest(".modal-backdrop");
    touch.current =
      e.touches.length === 1 && !inDialog
        ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
        : null;
  }
  function swipeEnd(e: TouchEvent) {
    const from = touch.current;
    touch.current = null;
    if (!from || !active) return;
    const dx = e.changedTouches[0].clientX - from.x,
      dy = e.changedTouches[0].clientY - from.y;
    // 위아래로 화면을 내리다 비스듬히 민 것은 넘기지 않는다.
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0) go(index + 1);
    else if (index > 0) go(index - 1);
  }
  // 첫 단계에서도 자리를 지켜, 버튼 위치가 단계마다 바뀌지 않게 한다.
  const back = (
    <button
      className="secondary"
      disabled={index === 0}
      onClick={() => go(index - 1)}
    >
      <Chevron d="M15 5l-7 7 7 7" />
      {t("뒤로", "Back")}
    </button>
  );
  return (
    <main className="guide" onTouchStart={swipeStart} onTouchEnd={swipeEnd}>
      <h1>{title}</h1>
      <p className="guide-intro">{intro}</p>
      <div className="breathing-stage">
        <div className="breathing-circle" data-phase="out" aria-hidden="true" />
        {!step?.circle && <CalmFace happy={finished} />}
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
              title: item.detail ? item.label : undefined,
              text: item.speech,
              note: item.note,
            })),
            { heading: t("마침", "End"), text: done.speech },
          ]}
        />
      </div>
      <p className="guide-phase" role="status">
        {finished
          ? t("잘하셨어요", "Well done")
          : (step?.label ?? t("준비되면 시작해요", "Start when you are ready"))}
      </p>
      {step?.detail && <p className="guide-detail">{step.detail}</p>}
      {step?.note && <p className="guide-detail">{step.note}</p>}
      <p className="guide-count">
        {finished
          ? `${done.result}\n${t(
              "조금 나아지셨나요?\n아직이면 한 번 더 해도 좋아요.",
              "Are you feeling a little better?\nIf not yet, it is fine to do it once more.",
            )}`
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
            <button className="primary" onClick={() => go(index + 1)}>
              {index === steps.length - 1
                ? t("완료", "Done")
                : t("다음", "Next")}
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
      <div className="guide-stop">
        {active && (
          <button className="text-button" onClick={stop}>
            {t("처음으로", "Start over")}
          </button>
        )}
      </div>
    </main>
  );
}
