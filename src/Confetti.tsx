import type { CSSProperties } from "react";

// 마친 화면을 축하하는 색종이. 양쪽 아래에서 솟아올라 팔랑이며 떨어진다.
// 소리 없이 보이기만 하고, 누름을 가로막지 않는다.
const COUNT = 80;
// 매번 같은 모양이 나오도록 번호로 흩어진 0~1 값을 만든다. 규칙적이면 줄지어 난다.
const spread = (i: number, seed: number) =>
  Math.abs(Math.sin((i + 1) * seed) * 43758.5453) % 1;

export function Confetti() {
  return (
    <span className="confetti" aria-hidden="true">
      {Array.from({ length: COUNT }, (_, i) => {
        const side = i % 2 ? -1 : 1;
        return (
          <i
            key={i}
            style={
              {
                left: side > 0 ? "0%" : "100%",
                "--x": `${side * (8 + spread(i, 12.9898) * 80)}vw`,
                "--up": `${-(35 + spread(i, 78.233) * 55)}vh`,
                "--turn": `${side * (360 + spread(i, 39.425) * 720)}deg`,
                animationDelay: `${spread(i, 93.989) * 0.35}s`,
              } as CSSProperties
            }
          />
        );
      })}
    </span>
  );
}
