import { useText } from "./language";

// 다른 메뉴에 가도 진행 위치가 남는다는 것을 진행 중에 미리 알린다.
export function KeepNote() {
  const t = useText();
  return (
    <p className="guide-keep">
      {t(
        "다른 페이지에 갔다 와도 이 단계부터 이어져요.",
        "You can visit other pages and continue from here.",
      )}
    </p>
  );
}
