// 마친 화면에서 한 번 터지는 폭죽. 소리 없이 보이기만 하고, 누름을 가로막지 않는다.
const BURSTS = [
  { left: "50%", top: "30%", delay: 0 },
  { left: "22%", top: "45%", delay: 0.25 },
  { left: "78%", top: "40%", delay: 0.5 },
];
const PIECES = Array.from({ length: 16 }, (_, i) => (i / 16) * 2 * Math.PI);

export function Fireworks() {
  return (
    <span className="fireworks" aria-hidden="true">
      {BURSTS.map(({ left, top, delay }) =>
        PIECES.map((angle, i) => (
          <i
            key={`${left}-${i}`}
            style={{
              left,
              top,
              animationDelay: `${delay}s`,
              // 안팎 두 겹으로 퍼지게 거리를 번갈아 준다.
              translate: `${Math.cos(angle) * (i % 2 ? 60 : 96)}px ${Math.sin(angle) * (i % 2 ? 60 : 96)}px`,
            }}
          />
        )),
      )}
    </span>
  );
}
