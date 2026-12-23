import { useRef, useState } from "react";
import { useText } from "./language";

// 음성 대신 글로 보고 싶은 사람을 위한 대본 보기. 지금 단계는 굵게 표시한다.
export function ScriptViewer({
  lines,
  current,
}: {
  lines: { heading: string; text: string }[];
  current: number;
}) {
  const t = useText(),
    dialog = useRef<HTMLDialogElement>(null),
    // 닫혀 있을 때는 대본을 그리지 않는다.
    [open, setOpen] = useState(false);
  return (
    <>
      <button
        className="script-toggle"
        aria-label={t("스크립트 보기", "View script")}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        className="script-dialog"
        aria-label={t("스크립트", "Script")}
        onClose={() => setOpen(false)}
      >
        {open && (
          <>
            {/* 닫기를 맨 위에 두어야 창이 대본 첫 줄부터 열린다. */}
            <div className="script-head">
              <h2>{t("스크립트", "Script")}</h2>
              <button
                className="stop-button"
                onClick={() => dialog.current?.close()}
              >
                {t("닫기", "Close")}
              </button>
            </div>
            <ul>
              {lines.map((line, i) => (
                <li key={i} aria-current={i === current ? "step" : undefined}>
                  <small>{line.heading}</small>
                  <p>{line.text}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </dialog>
    </>
  );
}
