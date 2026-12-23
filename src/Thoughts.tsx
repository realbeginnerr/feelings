import { useText, type Language } from "./language";
import { TapGuide } from "./TapGuide";

// Step3(CBT) 대본. 검토 기록과 말하기 원칙은 docs/step3-script.md에 있다.
// 시작 안내는 따로 넘기지 않고 1번 질문과 이어서 읽는다.
export const thoughtIntro = {
  ko:"눈을 감아도 괜찮아요. 다섯 가지를 천천히 물어볼게요. 대답은 속으로 해도 돼요. 떠오르지 않으면 그대로 두세요.",
  en: "You may close your eyes. I will ask five things, slowly. Answer in your head. If nothing comes to mind, that is fine.",
};
// question은 화면에 보이는 질문 번호다. 1번은 답할 시간을 주려고 세 화면으로 나눈다.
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
    ko: "몸에는 어떤 느낌이 있나요?",
    en: "What do you notice in your body?",
  },
  {
    question: 1,
    label: ["알아차리기", "Just notice"],
    ko: "‘지금 나는 이러이러한 감정을 느끼고 있구나’ 하고 일단 그 감정을 알아차리기만 하면 돼요.",
    en: "Simply notice: ‘This is what I am feeling.’",
  },
  {
    question: 2,
    label:["무엇이 두려운가요?", "What scares you?"],
    ko: "지금 가장 두려운 것은 무엇인가요? 머릿속에 떠오른 생각을 한 문장으로 만들어 보세요.",
    en: "What are you most afraid of right now? Put the thought into one sentence.",
  },
  {
    question: 3,
    label: ["사실은 무엇인가요?", "What are the facts?"],
    ko: "지금 실제로 일어난 일과 앞으로 일어날 것이라고 예상하는 일을 구분해 보세요. 지금 확인할 수 있는 사실은 무엇인가요?",
    en: "Separate what is happening now from what you expect to happen. What facts can you check right now?",
  },
  {
    question: 4,
    label: ["다른 가능성은요?", "What else could happen?"],
    ko: "생각한 것과 다른 결과도 있을 수 있을까요? 지금의 긴장감이 반드시 두려워하는 결과로 이어지는 것은 아니에요. 만약 힘들어지는 순간이 오더라도, 그때 상황에 맞게 대응할 수 있어요.",
    en: "Could things turn out differently? This tension does not have to lead to what you fear. If a hard moment comes, you can respond to it then.",
  },
  {
    question: 5,
    label: ["작은 행동 하나", "One small action"],
    ko: "지금 할 수 있는 작은 행동이 있을까요? 떠오르는 것이 있다면 하나 선택해 보세요. 물 한 모금 마시기, 자세 바꾸기, 하던 일 조금 이어 하기도 좋아요.",
    en: "Is there a small thing you can do now? If something comes to mind, choose one. A sip of water, a change of posture, or a little more of what you were doing.",
  },
];
export const thoughtDone = {
  ko: "그 감정이 조금 남아 있어도 괜찮아요. 다 없어지지 않아도, 다음 행동을 할 수 있어요. 준비되면 천천히 눈을 뜨세요.",
  en: "It is fine if some of the feeling stays. You can take the next step without it all going away. When you are ready, slowly open your eyes.",
};

export function Thoughts({ language }: { language: Language }) {
  const t = useText(),
    length = thoughtSteps[thoughtSteps.length - 1].question,
    done = t(thoughtDone.ko, thoughtDone.en);
  return (
    <TapGuide
      language={language}
      title={t("생각 살펴보기", "Look at your thoughts")}
      intro={t("대답은 속으로 해도 괜찮아요.", "You can answer in your head.")}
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
          label: t(item.label[0], item.label[1]),
          speech,
          caption: speech,
        };
      })}
      done={{ speech: done, caption: done }}
      note={t(
        "시간 제한은 없어요. 준비되면 넘어가세요.",
        "There is no time limit. Move on when you are ready.",
      )}
    />
  );
}
