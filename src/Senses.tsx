import { useEffect, useState } from "react";
import { useText, type Language } from "./language";
import { SoundToggle } from "./SoundToggle";
import { speak, stopSpeaking } from "./speech";

export const senseSteps = [
  {
    amount: 3,
    ko: "보이는 것 3개를 말해 보세요.",
    en: "Name three things you can see.",
  },
  {
    amount: 3,
    ko: "들리는 것 3개를 말해 보세요.",
    en: "Name three things you can hear.",
  },
  {
    amount: 3,
    ko: "몸에 닿는 것 3개를 말해 보세요.",
    en: "Name three things you can feel.",
  },
  {
    amount: 1,
    ko: "맡아지는 냄새 1개를 말해 보세요.",
    en: "Name one thing you can smell.",
  },
  {
    amount: 1,
    ko: "느껴지는 맛 1개를 말해 보세요.",
    en: "Name one thing you can taste.",
  },
];

export function Senses({
  language,
  onMenu,
}: {
  language: Language;
  onMenu: (page: "home" | "sentences") => void;
}) {
  const t = useText(),
    // -1은 시작 전, senseSteps.length는 마친 상태다.
    [step, setStep] = useState(-1),
    [muted, setMuted] = useState(false);
  const done = step === senseSteps.length,
    active = step >= 0 && !done;
  const doneText = t("잘하셨어요. 지금 여기에 있어요.", "Well done. You are here, now.");
  function textOf(index: number) {
    const item = senseSteps[index];
    return item ? t(item.ko, item.en) : doneText;
  }
  // 누른 순간에 읽어야 아이폰에서 소리가 난다.
  function go(next: number) {
    setStep(next);
    if (!muted) speak(textOf(next), language);
  }
  function stop() {
    stopSpeaking();
    setStep(-1);
  }
  // 다른 메뉴로 옮기면 읽던 음성을 멈춘다.
  useEffect(() => stopSpeaking, []);
  // 화면 구조와 버튼 위치는 호흡 화면(Breathing)과 똑같이 둔다.
  return (
    <main className="guide">
      <h1>{t("오감 느끼기", "Five senses")}</h1>
      <p className="guide-intro">
        {t(
          "감각에 하나씩 집중합니다. 소리 내어 말해도 괜찮고, 속으로 말해도 괜찮아요.",
          "Focus on one sense at a time. You may say it aloud or in your head.",
        )}
      </p>
      <div className="breathing-stage">
        <div
          className="breathing-circle"
          data-phase="out"
          aria-hidden="true"
        />
        {active && (
          <span className="breathing-number">
            {t(
              `${senseSteps[step].amount}개`,
              String(senseSteps[step].amount),
            )}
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
        {done
          ? t("잘하셨어요", "Well done")
          : active
            ? textOf(step)
            : t("준비되면 시작해요", "Start when you are ready")}
      </p>
      <p className="guide-count">
        {active
          ? t(
              `${step + 1}/${senseSteps.length}번째`,
              `Step ${step + 1} of ${senseSteps.length}`,
            )
          : t("5단계", "5 steps")}
      </p>
      <div className="guide-actions">
        {active ? (
          <>
            <button className="stop-button" onClick={stop}>
              {t("그만하기", "Stop")}
            </button>
            <button className="primary" onClick={() => go(step + 1)}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M5 5v14l10-7zM16 5h3v14h-3z" />
              </svg>
              {t("다음", "Next")}
            </button>
          </>
        ) : (
          <button className="primary" onClick={() => go(0)}>
            {done ? t("한 번 더", "Once more") : t("시작", "Start")}
          </button>
        )}
      </div>
      {done && (
        <div className="guide-next">
          <button className="text-button" onClick={() => onMenu("home")}>
            {t("Step1로 가기", "Go to Step1")}
          </button>
          <button className="text-button" onClick={() => onMenu("sentences")}>
            {t("기타로 가기", "Go to More")}
          </button>
        </div>
      )}
      <p className="muted">
        {t(
          "찾기 어려우면 그냥 넘어가도 괜찮아요.",
          "If one is hard to find, it is fine to move on.",
        )}
      </p>
    </main>
  );
}
