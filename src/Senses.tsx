import { useText, type Language } from "./language";
import { TapGuide } from "./TapGuide";
import sight from "./assets/senses/sight.webp";
import hearing from "./assets/senses/hearing.webp";
import touch from "./assets/senses/touch.webp";
import smell from "./assets/senses/smell.webp";
import taste from "./assets/senses/taste.webp";

// senseSteps와 같은 순서의 원 안 그림.
const images = [sight, hearing, touch, smell, taste];

// 화면에 크게 보여 주고 음성으로도 읽는 질문.
export const senseSteps = [
  {
    sense: ["시각", "Sight"],
    ko: "지금 눈에 보이는 것 하나를 자세히 묘사해 주세요.",
    en: "Describe one thing you can see right now in detail.",
    mark: ["눈에 보이는 것", "you can see"],
  },
  {
    sense: ["청각", "Hearing"],
    ko: "지금 들리는 소리 하나를 자세히 묘사해 주세요.",
    en: "Describe one sound you can hear right now in detail.",
    mark: ["들리는 소리", "you can hear"],
  },
  {
    sense: ["촉각", "Touch"],
    ko: "지금 느껴지는 촉감 하나를 자세히 묘사해 주세요.",
    en: "Describe one thing you can feel touching you right now in detail.",
    mark: ["느껴지는 촉감", "you can feel touching you"],
  },
  {
    sense: ["후각", "Smell"],
    ko: "지금 맡을 수 있는 향이나 기억 속 향 하나를 자세히 묘사해 주세요.",
    en: "Describe in detail one scent you can smell now or remember.",
    mark: ["맡을 수 있는 향이나 기억 속 향", "scent you can smell now or remember"],
  },
  {
    sense: ["미각", "Taste"],
    ko: "지금 느낄 수 있는 맛이나 기억 속 맛 하나를 자세히 묘사해 주세요.",
    en: "Describe in detail one taste you notice now or remember.",
    mark: ["느낄 수 있는 맛이나 기억 속 맛", "taste you notice now or remember"],
  },
];

// 질문에서 감각을 가리키는 말만 굵게 강조한다.
function emphasize(text: string, mark: string) {
  const [before, after] = text.split(mark);
  return (
    <>
      {before}
      <strong className="sense-mark">“{mark}”</strong>
      {after}
    </>
  );
}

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
      total={t("5단계 · 약 1분", "5 steps · about 1 minute")}
      steps={senseSteps.map((item, i) => ({
        circle: (
          <img
            className="sense-image"
            src={images[i]}
            alt={t(item.sense[0], item.sense[1])}
          />
        ),
        count: t(
          `${["첫", "두", "세", "네", "다섯"][i]} 번째 감각`,
          `${["First", "Second", "Third", "Fourth", "Fifth"][i]} sense`,
        ),
        progress: [i + 1, senseSteps.length],
        label: emphasize(t(item.ko, item.en), t(item.mark[0], item.mark[1])),
        speech: t(item.ko, item.en),
      }))}
      done={{
        speech: t(
          "잘하셨어요. 다섯 가지 감각을 모두 살펴봤어요. 조금 나아지셨나요? 아직이면 한 번 더 해도 좋아요.",
          "Well done. You noticed all five senses. Are you feeling a little better? If not yet, it is fine to do it once more.",
        ),
        result: t(
          "다섯 가지 감각을 모두 살펴봤어요.",
          "You noticed all five senses.",
        ),
        nextLabel: "Step3",
      }}
    />
  );
}
