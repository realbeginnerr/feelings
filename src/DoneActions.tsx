import { useText } from "./language";

// Step1~3을 마친 화면의 버튼. 왼쪽은 한 번 더(테두리 버튼), 오른쪽은 다음 단계(primary).
export function DoneActions({
  onRepeat,
  onNext,
}: {
  onRepeat: () => void;
  onNext: () => void;
}) {
  const t = useText();
  return (
    <>
      <button className="stop-button" onClick={onRepeat}>
        {t("한 번 더", "Once more")}
      </button>
      <button className="primary" onClick={onNext}>
        {t("다음 단계", "Next step")}
      </button>
    </>
  );
}
