import { useText, type Language } from "./language";
import { TapGuide } from "./TapGuide";

// Step3(CBT) 대본. 검토 기록과 말하기 원칙은 docs/step3-script.md에 있다.
// 화면 하나가 한 번에 읽는 분량이다. question은 진행 막대의 질문 번호다.
// label은 화면의 짧은 제목이고, 그 아래에 전체 문장(ko·en)을 보여 준다. 음성은 전체 문장만 읽는다.
export const thoughtSteps = [
  {
    question: 1,
    label: ["어떤 감정인가요?", "What do you feel?"],
    ko: "지금의 감정을 알아차리는 단계예요. 지금 어떤 감정이 느껴지나요?",
    en: "This step is about noticing what you feel now. What are you feeling right now?",
  },
  {
    question: 1,
    label: ["몸의 느낌은요?", "What about your body?"],
    ko: "몸에는 어떤 느낌이 있나요?",
    en: "What do you notice in your body?",
  },
  {
    question: 2,
    label: ["두려운 것이 있나요?", "Is something scaring you?"],
    ko: "지금 두려움이 느껴진다면, 어떤 두려움인지 한 문장으로 말해 주세요.",
    en: "If you feel fear right now, say in one sentence what kind of fear it is.",
  },
  {
    question: 3,
    label: ["사실일까요, 상상일까요?", "Happening, or imagined?"],
    ko: "그 두려운 일은 지금 실제로 일어나고 있는 일인가요, 아니면 일어날까 봐 걱정되는 내가 상상하는 일인가요?",
    en: "Is that fearful thing really happening now, or is it something I imagine and worry might happen?",
    // 화면과 스크립트에 다음 문단으로 보여 주고, 음성으로는 읽지 않는다.
    note: [
      "지금 위험하거나 몸이 많이 힘들면 119나 1577-0199에 도움을 청하세요.",
      "If you are in danger or feel very unwell right now, call 119 or 1577-0199.",
    ],
  },
  {
    question: 4,
    label: ["다른 가능성은요?", "What else could happen?"],
    ko: "이번에는 반대로 상상해 볼게요. 걱정과는 반대로 중립적이거나 긍정적인 일이 일어날 수도 있다면, 어떤 일이 일어날 수 있을까요?",
    en: "Now let us imagine the opposite. If something neutral or positive could happen instead of what you worry about, what might it be?",
  },
  {
    question: 5,
    label: ["작은 행동 하나", "One small action"],
    ko: "긴장된다고 꼭 두려워하는 일이 생기는 것은 아니에요. 힘든 순간이 와도 그때 맞춰 대응할 수 있어요. 지금 할 수 있는 작은 행동 하나를 골라 보세요. 물 한 모금 마시기, 자세 바꾸기, 하던 일 조금 이어 하기도 좋아요.",
    en: "Feeling tense does not mean what you fear will happen. If a hard moment comes, you can respond then. Choose one small thing to do now. A sip of water, a new posture, or a little more of what you were doing.",
  },
];
export const thoughtDone = {
  ko: "불편한 감정이 조금 남아 있어도 괜찮아요. 다 없어지지 않아도, 일상 행동을 할 수 있어요. 조금 나아지셨나요? 아직이면 한 번 더 해도 좋아요.",
  en: "It is fine if some uncomfortable feeling stays.You can return to daily life without it all going away. Are you feeling a little better? If not yet, it is fine to do it once more.",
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
    result = t(
      "사실과 상상을 구분하고 기울어진 생각의 균형을 잡아 주는 질문 5개에 답해 봤어요.",
      "You answered five questions that separate fact from imagination and balance one-sided thoughts.",
    );
  return (
    <TapGuide
      id="cbt"
      language={language}
      onNext={onNext}
      title={t("Step3. 사실 vs. 상상 구분하기", "Step3. Fact vs. imagination")}
      intro={t(
        "편향된 생각의 균형을 잡아주는 연습이에요.",
        "A practice that balances one-sided thoughts.",
      )}
      total={t("질문 5개", "5 questions")}
      steps={thoughtSteps.map((item) => ({
        count: t(
          `${item.question}/${length}번째`,
          `Question ${item.question} of ${length}`,
        ),
        progress: [item.question, length],
        label: t(item.label[0], item.label[1]),
        detail: t(item.ko, item.en),
        note: item.note && t(item.note[0], item.note[1]),
        speech: t(item.ko, item.en),
      }))}
      done={{
        // 화면에만 있는 문장 없이, 방금 한 일도 읽는다.
        speech: `${result} ${done}`,
        result,
        nextLabel: t("응원 문구 보러 가기", "See words of support"),
      }}
    />
  );
}
