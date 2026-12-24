import { useText, type Language } from "./language";
import { TapGuide } from "./TapGuide";

// 화면에는 ko를 크게, note를 작게 보여 주고 음성은 둘을 이어 읽는다.
export const senseSteps = [
  {
    sense: ["시각", "Sight"],
    ko: "지금 눈에 보이는 것 3개를 말해 보세요.",
    en: "Name three things you can see right now.",
    noteKo: "그 생김새를 자세히 묘사해 주세요.",
    noteEn: "Describe how each one looks in detail.",
  },
  {
    sense: ["청각", "Hearing"],
    ko: "지금 들리는 소리 3개를 말해 보세요.",
    en: "Name three sounds you can hear right now.",
    noteKo: "그 소리의 크기와 높낮이를 자세히 묘사해 주세요. 들리는 소리가 없다면 예전에 들었던 소리를 떠올려 말해 보세요.",
    noteEn: "Describe how loud and how high each one is. If you hear nothing, recall sounds you have heard before and name them.",
  },
  {
    sense: ["촉각", "Touch"],
    ko: "지금 몸에 닿아 있는 감촉 3개를 말해 보세요.",
    en: "Name three things touching your body right now.",
    noteKo: "그 온도와 질감을 자세히 묘사해 주세요.",
    noteEn: "Describe the temperature and texture of each in detail.",
  },
  {
    sense: ["후각", "Smell"],
    ko: "지금 맡을 수 있는 냄새나 향 1개를 말해 보세요.",
    en: "Name one smell or scent you can notice right now.",
    noteKo: "그 냄새가 어떤 느낌인지 자세히 묘사해 주세요. 만약 아무런 냄새가 없다면 예전에 맡았던 냄새나 향을 떠올려 말해 보세요.",
    noteEn: "Describe in detail what the smell is like. If you smell nothing, recall a smell or scent you have known before.",
  },
  {
    sense: ["미각", "Taste"],
    ko: "지금 맛을 느낄 수 있는 것 1개를 말해 보세요.",
    en: "Name one thing you can taste right now.",
    noteKo: "그 맛이 어떤지 자세히 묘사해 주세요. 만약 맛볼 것이 없다면 예전에 맛봤던 맛을 떠올려 말해 보세요.",
    noteEn: "Describe the taste in detail. If there is nothing to taste, recall a taste you have had before.",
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
      id="senses"
      language={language}
      onNext={onNext}
      title={t("감각에 집중하기", "Focus on your senses")}
      intro={t(
        "소리 내어 말해도 좋고, 속으로 말해도 좋아요.",
        "You may say it aloud or in your head.",
      )}
      total={t("5단계", "5 steps")}
      steps={senseSteps.map((item, i) => ({
        circle: t(item.sense[0], item.sense[1]),
        count: t(
          `${["첫", "두", "세", "네", "다섯"][i]} 번째 감각`,
          `${["First", "Second", "Third", "Fourth", "Fifth"][i]} sense`,
        ),
        progress: [i + 1, senseSteps.length],
        label: t(item.ko, item.en),
        note: t(item.noteKo, item.noteEn),
        speech: `${t(item.ko, item.en)} ${t(item.noteKo, item.noteEn)}`,
      }))}
      done={{
        speech: t(
          "잘하셨어요. 조금 나아지셨나요? 아직이면 한 번 더 해도 좋아요.",
          "Well done. Are you feeling a little better? If not yet, it is fine to do it once more.",
        ),
        result: t(
          "다섯 가지 감각을 모두 살펴봤어요.",
          "You noticed all five senses.",
        ),
      }}
    />
  );
}
