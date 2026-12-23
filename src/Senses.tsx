import { useText, type Language } from "./language";
import { TapGuide } from "./TapGuide";

export const senseSteps = [
  {
    amount: 3,
    ko: "지금 눈에 보이는 것 3개를 말해 보세요.",
    en: "Name three things you can see right now.",
  },
  {
    amount: 3,
    ko: "지금 들리는 소리 3개를 말해 보세요.",
    en: "Name three sounds you can hear right now.",
    noteKo: "들리는 소리가 없다면 예전에 들었던 소리를 떠올려 말해 보세요.",
    noteEn: "If you hear nothing, recall sounds you have heard before and name them.",
  },
  {
    amount: 3,
    ko: "지금 몸에 닿아 있는 감촉 3개를 말해 보세요.",
    en: "Name three things touching your body right now.",
  },
  {
    amount: 1,
    ko: "지금 맡을 수 있는 냄새나 향 1개를 말해 보세요.",
    en: "Name one smell or scent you can notice right now.",
    noteKo: "만약 아무런 냄새가 없다면 예전에 맡았던 냄새나 향을 떠올려 말해 보세요.",
    noteEn: "If you smell nothing, recall a smell or scent you have known before.",
  },
  {
    amount: 1,
    ko: "지금 맛을 느낄 수 있는 것 1개를 말해 보세요.",
    en: "Name one thing you can taste right now.",
    noteKo: "만약 맛볼 것이 없다면 예전에 맛봤던 맛을 떠올려 말해 보세요.",
    noteEn: "If there is nothing to taste, recall a taste you have had before.",
  },
];

export function Senses({
  language,
  onNext,
}: {
  language: Language;
  onNext: () => void;
}) {
  const t = useText();
  return (
    <TapGuide
      language={language}
      onNext={onNext}
      title={t("감각에 집중하기", "Focus on your senses")}
      intro={t(
        "소리 내어 말해도 좋고, 속으로 말해도 좋아요.",
        "You may say it aloud or in your head.",
      )}
      total={t("5단계", "5 steps")}
      steps={senseSteps.map((item, i) => ({
        circle: t(`${item.amount}개`, String(item.amount)),
        count: t(
          `${["첫", "두", "세", "네", "다섯"][i]} 번째 감각`,
          `${["First", "Second", "Third", "Fourth", "Fifth"][i]} sense`,
        ),
        label: t(item.ko, item.en),
        note: item.noteKo && t(item.noteKo, item.noteEn!),
        speech: [t(item.ko, item.en), item.noteKo && t(item.noteKo, item.noteEn!)]
          .filter(Boolean)
          .join(" "),
      }))}
      done={{
        speech: t(
          "잘하셨어요. 좀 괜찮아지셨나요?",
          "Well done. Are you feeling a bit better?",
        ),
      }}
    />
  );
}
