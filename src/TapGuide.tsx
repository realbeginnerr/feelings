import { useEffect, useState } from "react";
import { useText, type Language } from "./language";
import { ScriptViewer } from "./ScriptViewer";
import { SoundToggle } from "./SoundToggle";
import { speak, stopSpeaking } from "./speech";

export type Step = {
  circle?: string;
  count: string;
  label: string;
  speech: string;
  caption?: string;
};

// 사용자가 눌러 넘기는 음성 안내(감각·CBT). 화면 구조와 버튼 위치는 호흡 화면(Breathing)과 똑같이 둔다.
export function TapGuide({
  language,
  title,
  intro,
  total,
  steps,
  done,
  note,
}: {
  language: Language;
  title: string;
  intro: string;
  total: string;
  steps: Step[];
  done: { speech: string; caption?: string };
  note: string;
}) {
  const t = useText(),
    // -1은 시작 전, steps.length는 마친 상태다.
    [index, setIndex] = useState(-1),
    [muted, setMuted] = useState(false);
  const finished = index === steps.length,
    active = index >= 0 && !finished,
    step = active ? steps[index] : undefined;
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
  // 첫 단계에서도 자리를 지켜, 버튼 위치가 단계마다 바뀌지 않게 한다.
  const back = (
    <button
      className="stop-button"
      disabled={index === 0}
      onClick={() => go(index - 1)}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M19 5v14L9 12zM5 5h3v14H5z" />
      </svg>
      {t("뒤로", "Back")}
    </button>
  );
  return (
    <main className="guide">
      <h1>{title}</h1>
      <p className="guide-intro">{intro}</p>
      <div className="breathing-stage">
        <div className="breathing-circle" data-phase="out" aria-hidden="true" />
        {step?.circle && (
          <span className="breathing-number">{step.circle}</span>
        )}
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
        <SoundToggle
          muted={muted}
          onToggle={() => {
            if (!muted) stopSpeaking();
            setMuted(!muted);
          }}
        />
      </div>
      <p className="guide-phase" role="status">
        {finished
          ? t("잘하셨어요", "Well done")
          : (step?.label ?? t("준비되면 시작해요", "Start when you are ready"))}
      </p>
      <p className="guide-count">{step?.count ?? total}</p>
      <div className="guide-actions">
        {active ? (
          <>
            <button className="stop-button" onClick={stop}>
              {t("그만하기", "Stop")}
            </button>
            {back}
            <button className="primary" onClick={() => go(index + 1)}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M5 5v14l10-7zM16 5h3v14h-3z" />
              </svg>
              {t("앞으로", "Forward")}
            </button>
          </>
        ) : (
          <>
            {finished && back}
            <button className="primary" onClick={() => go(0)}>
              {finished ? t("한 번 더", "Once more") : t("시작", "Start")}
            </button>
          </>
        )}
      </div>
      {/* 평소에는 한 줄 안내만 두어 호흡 화면과 높이를 맞추고, 소리를 끄면 읽을 문장을 보여 준다. */}
      <p className="muted">
        {(muted && (finished ? done.caption : step?.caption)) || note}
      </p>
    </main>
  );
}
