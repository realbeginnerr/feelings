import { useText } from "./language";

export function About({ onStart }: { onStart: () => void }) {
  const t = useText();
  const steps = [
    [
      "Step1",
      t(
        "호흡: 4초 들이쉬고 6초 내쉬기 (약 2분)",
        "Breathing: in for 4 seconds, out for 6 (about 2 minutes)",
      ),
    ],
    [
      "Step2",
      t(
        "감각: 보이고 들리는 것에 집중하기 (5단계)",
        "Senses: notice what you see and hear (5 steps)",
      ),
    ],
    [
      "Step3",
      t(
        "생각: 사실과 상상 구분하기 (질문 5개)",
        "Thoughts: tell facts from imagination (5 questions)",
      ),
    ],
    [
      t("응원 문구", "Encouragement"),
      t("마음에 두고 싶은 문장 읽기", "Read sentences worth keeping"),
    ],
  ];
  return (
    <main className="guide about">
      <h1>{t("서비스 소개", "About")}</h1>
      <p className="guide-intro">
        {t(
          "갑자기 불안하거나 숨이 가쁠 때, 잠시 진정할 수 있게 도와주는 곳이에요.",
          "A place to help you settle for a moment when you feel suddenly anxious or short of breath.",
        )}
      </p>
      <h2>{t("이렇게 써요", "How to use it")}</h2>
      <dl>
        {steps.map(([name, text]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <h2>{t("알아 두세요", "Good to know")}</h2>
      <ul>
        <li>
          {t(
            "로그인 없이 누구나 쓸 수 있어요.",
            "Anyone can use it without signing in.",
          )}
        </li>
        <li>
          {t(
            "치료나 진단을 대신하지 않아요. 힘든 상태가 계속되면 전문가의 도움을 받으시길 권해드려요.",
            "It does not replace treatment or diagnosis. If you keep struggling, we recommend getting professional help.",
          )}
        </li>
      </ul>
      <div className="guide-actions">
        <button className="primary" onClick={onStart}>
          {t("호흡부터 시작하기", "Start with breathing")}
        </button>
      </div>
    </main>
  );
}
