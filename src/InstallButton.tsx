import { useState, useSyncExternalStore } from "react";
import { Dialog } from "./Dialog";
import { useText } from "./language";

// 안드로이드·PC 크롬이 주는 설치 요청. 화면이 뜨기 전에 오므로 바로 받아 둔다.
type InstallPrompt = Event & { prompt: () => void };
let installPrompt: InstallPrompt | null = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e as InstallPrompt;
});

const narrowQuery = "(max-width: 767px)";
function watchWidth(onChange: () => void) {
  const media = window.matchMedia?.(narrowQuery);
  media?.addEventListener("change", onChange);
  return () => media?.removeEventListener("change", onChange);
}
// 휴대폰 너비에서는 홈 화면에 추가, 넓은 화면에서는 즐겨찾기를 안내한다.
export function useNarrow() {
  return useSyncExternalStore(
    watchWidth,
    () => !!window.matchMedia?.(narrowQuery).matches,
  );
}

export function InstallButton() {
  const t = useText(),
    narrow = useNarrow(),
    [help, setHelp] = useState(false);
  const name = narrow
    ? t("홈 화면에 추가", "Add to home screen")
    : t("즐겨찾기에 추가", "Add to bookmarks");
  // 이미 홈 화면 아이콘으로 연 경우에는 보이지 않는다.
  if (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as { standalone?: boolean }).standalone
  )
    return null;
  const agent = navigator.userAgent;
  function add() {
    // 브라우저는 페이지가 즐겨찾기를 직접 넣지 못하게 막아 두어, 넓은 화면은 방법만 알려 준다.
    if (!narrow || !installPrompt) return setHelp(true);
    installPrompt.prompt();
    // 설치 요청은 한 번만 쓸 수 있다.
    installPrompt = null;
  }
  return (
    <>
      <button className="stop-button" onClick={add}>
        {name}
      </button>
      {help && (
        <Dialog title={name} onClose={() => setHelp(false)} size="xs">
          <p>
            {!narrow
              ? t(
                  "키보드에서 Ctrl + D(맥은 ⌘ + D)를 누르면 즐겨찾기에 추가돼요.",
                  "Press Ctrl + D (⌘ + D on a Mac) to bookmark this page.",
                )
              : /KAKAOTALK|Instagram|FBAN|FBAV|Line\//i.test(agent)
              ? t(
                  "지금 화면에서는 추가할 수 없어요. 메뉴에서 Safari나 Chrome으로 연 다음 다시 눌러 주세요.",
                  "It cannot be added from this app. Open the page in Safari or Chrome, then try again.",
                )
              : /iPhone|iPad|iPod/.test(agent)
                ? t(
                    "Safari의 공유 버튼을 누른 뒤 ‘홈 화면에 추가’를 골라 주세요.",
                    "Tap the Share button in Safari, then choose ‘Add to Home Screen’.",
                  )
                : t(
                    "브라우저 메뉴에서 ‘홈 화면에 추가’ 또는 ‘앱 설치’를 골라 주세요.",
                    "In the browser menu, choose ‘Add to Home screen’ or ‘Install app’.",
                  )}
          </p>
        </Dialog>
      )}
    </>
  );
}
