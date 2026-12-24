// 진행 중인 화면의 막대. 숫자 대신 막대를 보여 주고, label은 화면 읽기 기능용으로 남긴다.
// segments를 주면 단계 수만큼 칸을 나눈다.
export function ProgressBar({
  label,
  value,
  max,
  segments = false,
}: {
  label: string;
  value: number;
  max: number;
  segments?: boolean;
}) {
  return (
    <span
      className="progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={label}
    >
      <span className="sr-only">{label}</span>
      {segments ? (
        Array.from({ length: max }, (_, i) => (
          <span key={i} className="progress-track" data-on={i < value} />
        ))
      ) : (
        <span className="progress-track">
          <span
            className="progress-fill"
            style={{ width: `${(value / max) * 100}%` }}
          />
        </span>
      )}
    </span>
  );
}
