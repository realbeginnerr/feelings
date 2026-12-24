import { useText } from "./language";
import { Fireworks } from "./Fireworks";

// Step1~3을 마친 화면의 버튼. 왼쪽은 한 번 더(테두리 버튼), 오른쪽은 다음으로 가는 버튼(primary).
export function DoneActions({
  onRepeat,
  onNext,
  nextLabel,
}: {
  onRepeat: () => void;
  onNext: () => void;
  nextLabel?: string;
}) {
  const t = useText();
  return (
    <>
      <Fireworks />
      <button className="stop-button" onClick={onRepeat}>
        {t("한 번 더", "Once more")}
      </button>
      <button className="primary" onClick={onNext}>
        {nextLabel ?? t("다음 단계로", "Next step")}
      </button>
    </>
  );
}
