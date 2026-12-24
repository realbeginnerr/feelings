import { useEffect, useState } from "react";
import { useText } from "./language";

const MUTED = "counsel.muted",
  HINT_CLOSED = "counsel.soundHintClosed",
  HINT_DAY = "counsel.soundHintDay";

// 저장소를 못 쓰는 브라우저에서는 이번 방문 동안만 기억한다.
function useStored(key: string) {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(key) === "1";
    } catch {
      return false;
    }
  });
  function set(next: boolean) {
    setOn(next);
    try {
      localStorage.setItem(key, next ? "1" : "0");
    } catch {}
  }
  return [on, set] as const;
}

export const useMuted = () => useStored(MUTED);

// 안내는 하루에 한 번만 띄우고, 사용자가 닫으면 다시 띄우지 않는다.
function useHint(hint: boolean, muted: boolean) {
  const [closed, setClosed] = useStored(HINT_CLOSED);
  const [due, setDue] = useState(() => {
    try {
      return localStorage.getItem(HINT_DAY) !== new Date().toDateString();
    } catch {
      return true;
    }
  });
  const open = hint && !muted && !closed && due;
  useEffect(() => {
    // 시작을 누른 뒤에는 그만해도 다시 띄우지 않는다.
    if (!hint) setDue(false);
    else if (open) {
      try {
        localStorage.setItem(HINT_DAY, new Date().toDateString());
      } catch {}
    }
  }, [hint, open]);
  return [open, () => setClosed(true)] as const;
}

export function SoundToggle({
  muted,
  onToggle,
  hint,
}: {
  muted: boolean;
  onToggle: () => void;
  // 시작 전 화면에서만 지금 소리가 켜져 있다고 알린다.
  hint: boolean;
}) {
  const t = useText();
  const [open, close] = useHint(hint, muted);
  // 아이콘은 지금 상태를, 이름은 누르면 할 일을 알려 준다.
  const label = muted
    ? t("소리 켜기", "Sound on")
    : t("소리 끄기", "Sound off");
  return (
    <>
      <button
        className="sound-toggle"
        aria-label={label}
        title={label}
        data-muted={muted}
        onClick={onToggle}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M11 5 6 9H3v6h3l5 4z" />
          <path
            d={
              muted
                ? "m16 9 6 6m0-6-6 6"
                : "M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"
            }
          />
        </svg>
      </button>
      {open && (
        <div className="toggletip">
          <span>{t("음성 안내가 켜져있어요.", "Voice guide is on.")}</span>
          <button
            type="button"
            aria-label={t("안내 닫기", "Close tip")}
            onClick={close}
          >
            {/* Carbon Close 16 */}
            <svg width="16" height="16" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
              <path d="M24 9.4 22.6 8 16 14.6 9.4 8 8 9.4l6.6 6.6L8 22.6 9.4 24l6.6-6.6 6.6 6.6 1.4-1.4-6.6-6.6z" />
            </svg>
          </button>
        </div>
      )}
    </>
  );
}
