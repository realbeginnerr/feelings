import { useEffect, useState } from "react";
import { useText, type Language } from "./language";
import { SoundToggle } from "./SoundToggle";
import { speak, stopSpeaking } from "./speech";

export const senseSteps = [
  {
    ko: "보이는 것 3개를 말해 보세요.",
    en: "Name three things you can see.",
  },
  {
    ko: "들리는 것 3개를 말해 보세요.",
    en: "Name three things you can hear.",
  },
  {
    ko: "몸에 닿는 것 3개를 말해 보세요.",
    en: "Name three things you can feel.",
  },
  {
    ko: "맡아지는 냄새 1개를 말해 보세요.",
    en: "Name one thing you can smell.",
  },
  {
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
  // 다른 메뉴로 옮기면 읽던 음성을 멈춘다.
  useEffect(() => stopSpeaking, []);
  return (
    <main className="guide">
      <h1>{t("오감 느끼기", "Five senses")}</h1>
      <p className="guide-intro">
        {t(
          "주변을 하나씩 느껴 봐요. 소리 내어도, 속으로 말해도 괜찮아요.",
          "Notice what is around you. Say it aloud or in your head.",
        )}
      </p>
      <div className="sense-sound">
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
          ? doneText
          : active
            ? textOf(step)
            : t("준비되면 시작해요", "Start when you are ready")}
      </p>
      <p className="guide-count">
        {active
          ? `${step + 1} / ${senseSteps.length}`
          : t("5단계", "5 steps")}
      </p>
      <div className="guide-actions">
        {active ? (
          <>
            <button className="primary" onClick={() => go(step + 1)}>
              {t("다음", "Next")}
            </button>
            <button
              className="secondary"
              onClick={() => {
                if (!muted) speak(textOf(step), language);
              }}
              disabled={muted}
            >
              {t("다시 듣기", "Hear again")}
            </button>
            <button
              className="secondary"
              onClick={() => {
                stopSpeaking();
                setStep(-1);
              }}
            >
              {t("그만하기", "Stop")}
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
            {t("호흡으로 가기", "Go to breathing")}
          </button>
          <button className="text-button" onClick={() => onMenu("sentences")}>
            {t("문장 읽기", "Read quotes")}
          </button>
        </div>
      )}
      {active && (
        <p className="muted">
          {t(
            "찾기 어려우면 ‘다음’을 눌러 넘어가도 괜찮아요.",
            "If one is hard to find, it is fine to tap Next.",
          )}
        </p>
      )}
    </main>
  );
}
