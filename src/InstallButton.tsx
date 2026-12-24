import { useState } from "react";
import { Dialog } from "./Dialog";
import { useText } from "./language";

// 안드로이드·PC 크롬이 주는 설치 요청. 화면이 뜨기 전에 오므로 바로 받아 둔다.
type InstallPrompt = Event & { prompt: () => void };
let installPrompt: InstallPrompt | null = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e as InstallPrompt;
});

export function InstallButton() {
  const t = useText(),
    [help, setHelp] = useState(false);
  // 이미 홈 화면 아이콘으로 연 경우에는 보이지 않는다.
  if (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as { standalone?: boolean }).standalone
  )
    return null;
  const agent = navigator.userAgent;
  function add() {
    if (!installPrompt) return setHelp(true);
    installPrompt.prompt();
    // 설치 요청은 한 번만 쓸 수 있다.
    installPrompt = null;
  }
  return (
    <>
      <button className="stop-button" onClick={add}>
        {t("홈 화면에 추가", "Add to home screen")}
      </button>
      {help && (
        <Dialog
          title={t("홈 화면에 추가", "Add to home screen")}
          onClose={() => setHelp(false)}
          size="xs"
        >
          <p>
            {/KAKAOTALK|Instagram|FBAN|FBAV|Line\//i.test(agent)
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
