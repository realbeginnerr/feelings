import { useText, type Language } from "./language";
import { TapGuide } from "./TapGuide";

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

export function Senses({ language }: { language: Language }) {
  const t = useText(),
    length = senseSteps.length;
  return (
    <TapGuide
      language={language}
      title={t("감각에 집중하기", "Focus on your senses")}
      intro={t(
        "소리 내어 말해도 괜찮고, 속으로 말해도 괜찮아요.",
        "You may say it aloud or in your head.",
      )}
      total={t("5단계", "5 steps")}
      steps={senseSteps.map((item, i) => ({
        circle: t(`${item.amount}개`, String(item.amount)),
        count: t(`${i + 1}/${length}번째`, `Step ${i + 1} of ${length}`),
        label: t(item.ko, item.en),
        speech: t(item.ko, item.en),
      }))}
      done={{
        speech: t(
          "잘하셨어요. 지금 여기에 있어요.",
          "Well done. You are here, now.",
        ),
      }}
      note={t(
        "찾기 어려우면 그냥 넘어가도 괜찮아요.",
        "If one is hard to find, it is fine to move on.",
      )}
    />
  );
}
