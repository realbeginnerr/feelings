import type { Quote } from "./domain";

// 같은 문장이 두 번 저장된 경우, 방문자 화면에는 남길 문장 하나만 보여 준다. 저장된 데이터는 그대로 둔다.
// 왼쪽은 숨길 문장, 오른쪽은 남길 문장이다. 남길 문장이 없으면 숨기지 않는다.
const duplicates: [hide: string, keep: string][] = [
  ["애쓴 것들은 사라지지 않는다 - 최인아", "애쓴 것들은 사라지지 않는다. 최인아"],
  [
    "넌 네 자신에게 너무 가혹하다. 기준이 높은 게 아니라 완벽주의인 경우가 많다. 20, 30년 걸려 이루고 싶은 건 과소평가한다. 당신 안에 세상에 줄 수 있는 것이 얼마나 많은지.",
    "넌 네 자신에게 너무 가혹하다. 기준이 높은 게 아니라 완벽주의인 경우가 많다. 1년 걸릴 일은 엄청 크게느끼면서, 20, 30년 걸려 이루고 싶은 건 과소평가한다. 당신 안에 세상에 줄 수 있는 것이 상상 이상으로 많다.",
  ],
  [
    "https://www.instagram.com/reel/DMMySk4RL21/?igsh=MW02MzR0M2I2d3NxNQ==것에 진심이고 최선을 다하면 세상이 반드시 알아봅니다. -18세까지 수박농사 짓다가 52세에 러시아에서 우주공학 박사를 취즉하신 공근식박사님. 유퀴즈",
    "유퀴즈: 18세까지 수박농사 짓다가 52세에 러시아에서 우주공학 박사를 취득. 좋아하는 것에 진심이고 최선을 다하면 세상이 반드시 알아본다.",
  ],
];

export function withoutDuplicates(quotes: Quote[]) {
  const stored = new Set(quotes.map((q) => q.originalText.trim()));
  const hidden = new Set(
    duplicates.filter(([, keep]) => stored.has(keep)).map(([hide]) => hide),
  );
  return quotes.filter((q) => !hidden.has(q.originalText.trim()));
}
