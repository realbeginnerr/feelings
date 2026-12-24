import { useText, type Language } from "./language";
import { TapGuide } from "./TapGuide";

// Step3(CBT) 대본. 검토 기록과 말하기 원칙은 docs/step3-script.md에 있다.
// 시작 안내는 따로 넘기지 않고 1번 질문과 이어서 읽는다.
export const thoughtIntro = {
  ko: "다섯 가지를 천천히 물어볼게요. 대답은 속으로 해도 돼요. 떠오르지 않으면 그대로 두세요.",
  en: "I will ask five things, slowly. Answer in your head. If nothing comes to mind, that is fine.",
};
// 화면 하나가 한 번에 읽는 분량이다. question은 화면에 보이는 질문 번호다.
// 누르는 횟수를 줄이려고, 앞 질문의 마무리 말은 다음 질문과 이어서 읽는다.
export const thoughtSteps = [
  {
    question: 1,
    label: ["어떤 감정인가요?", "What do you feel?"],
    ko: "지금 어떤 감정이 느껴지나요?",
    en: "What are you feeling right now?",
  },
  {
    question: 1,
    label: ["몸의 느낌은요?", "What about your body?"],
    ko: "‘지금 나는 이러이러한 감정을 느끼고 있구나’ 하고 일단 그 감정을 알아차리기만 하면 돼요. 몸에는 어떤 느낌이 있나요?",
    en: "Simply notice: ‘This is what I am feeling.’ What do you notice in your body?",
  },
  {
    question: 2,
    label: ["무엇이 두려운가요?", "What scares you?"],
    ko: "지금 가장 두려운 것은 무엇인가요? 머릿속에 떠오른 생각을 한 문장으로 만들어 보세요.",
    en: "What are you most afraid of right now? Put the thought into one sentence.",
  },
  {
    question: 3,
    label: ["사실일까요, 상상일까요?", "Happening, or imagined?"],
    ko: "그 일은 지금 실제로 일어나고 있는 일인가요, 앞으로 일어날지도 모른다고 내가 상상하는 일인가요?",
    en: "Is it really happening now, or is it something I imagine might happen?",
  },
  {
    question: 4,
    label: ["다른 가능성은요?", "What else could happen?"],
    ko: "그 일이 내 두려운 예상과는 다른 중립적 또는 긍정적 결과로 이어질 수 있다면, 어떤 결과가 있을 수 있을까요?",
    en: "If it could lead to a neutral or positive outcome, unlike what I fear, what might that outcome be?",
  },
  {
    question: 5,
    label: ["작은 행동 하나", "One small action"],
    ko: "지금의 긴장감이 꼭 내가 두려워하는 그 결과로 이어지는 것은 아니에요. 만약 힘들어지는 순간이 오더라도, 그때 상황에 맞게 대응할 수 있어요. 지금 할 수 있는 작은 행동이 있을까요? 떠오르는 것이 있다면 하나 선택해 보세요. 물 한 모금 마시기, 자세 바꾸기, 하던 일 조금 이어 하기도 좋아요.",
    en: "This tension does not have to lead to what you fear. If a hard moment comes, you can respond to it then. Is there a small thing you can do now? If something comes to mind, choose one. A sip of water, a change of posture, or a little more of what you were doing.",
  },
];
export const thoughtDone = {
  ko: "그 감정이 조금 남아 있어도 괜찮아요. 다 없어지지 않아도, 일상 행동을 할 수 있어요. 조금 나아지셨나요? 아직이면 한 번 더 해도 좋아요.",
  en: "It is fine if some of the feeling stays. You can return to daily life without it all going away. Are you feeling a little better? If not yet, it is fine to do it once more.",
};

export function Thoughts({
  language,
  onNext,
}: {
  language: Language;
  onNext: () => void;
}) {
  const t = useText(),
    length = thoughtSteps[thoughtSteps.length - 1].question,
    done = t(thoughtDone.ko, thoughtDone.en),
    result = t("질문 5개에 답해 봤어요.", "You answered five questions.");
  return (
    <TapGuide
      id="cbt"
      language={language}
      onNext={onNext}
      title={t("사실 vs. 상상 구분하기", "Fact vs. imagination")}
      intro={t(
        "소리 내어 말해도 좋고, 속으로 말해도 좋아요.",
        "You may say it aloud or in your head.",
      )}
      total={t("질문 5개", "5 questions")}
      steps={thoughtSteps.map((item, i) => {
        const text = t(item.ko, item.en),
          speech = i ? text : `${t(thoughtIntro.ko, thoughtIntro.en)} ${text}`;
        return {
          circle: String(item.question),
          count: t(
            `${item.question}/${length}번째`,
            `Question ${item.question} of ${length}`,
          ),
          progress: [item.question, length],
          label: t(item.label[0], item.label[1]),
          speech,
        };
      })}
      done={{
        // 화면에만 있는 문장 없이, 방금 한 일도 읽는다.
        speech: `${result} ${done}`,
        result,
        nextLabel: t("문장 보러 가기", "See quotes"),
      }}
    />
  );
}
