import { useText } from "./language";

// 다른 메뉴에 가도 진행 위치가 남는다는 것을 진행 중에 미리 알린다.
// 호흡(Step1)에는 단계가 없어 '멈춘 곳'이라고 말한다.
export function KeepNote({ steps = true }: { steps?: boolean }) {
  const t = useText();
  return (
    <p className="guide-keep">
      {t(
        `다른 페이지에 갔다 와도 ${steps ? "이 단계" : "멈춘 곳"}부터 이어져요.`,
        "You can visit other pages and continue from here.",
      )}
    </p>
  );
}
