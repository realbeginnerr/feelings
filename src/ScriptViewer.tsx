import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useText } from "./language";
import { ModalHead } from "./ModalHead";

// 음성 대신 글로 보고 싶은 사람을 위한 대본 보기. 지금 단계는 굵게 표시한다.
export function ScriptViewer({
  lines,
  current,
}: {
  lines: { heading: string; title?: ReactNode; text: string; note?: string }[];
  current: number;
}) {
  const t = useText(),
    dialog = useRef<HTMLDialogElement>(null),
    // 한 번 열기 전에는 대본을 그리지 않는다. 닫히는 움직임 동안에는 남겨 둔다.
    [opened, setOpened] = useState(false);
  return (
    <>
      <button
        className="script-toggle"
        aria-label={t("스크립트 보기", "View script")}
        aria-haspopup="dialog"
        onClick={() => {
          // 먼저 그려야 열릴 때 초점이 닫기 버튼으로 간다(Carbon passive modal).
          flushSync(() => setOpened(true));
          dialog.current?.showModal();
          dialog.current!.scrollTop = 0;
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
        // 바깥의 어두운 영역을 누르면 닫는다(안쪽은 아래 div가 모두 덮는다).
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        {opened && (
          <div className="script-body">
            {/* 닫기를 맨 위에 두어야 창이 대본 첫 줄부터 열린다. */}
            <ModalHead
              title={t("스크립트", "Script")}
              onClose={() => dialog.current?.close()}
            />
            <ul>
              {lines.map((line, i) => (
                <li key={i} aria-current={i === current ? "step" : undefined}>
                  <small>{line.heading}</small>
                  {line.title && <h3>{line.title}</h3>}
                  <p>{line.text}</p>
                  {line.note && <p>{line.note}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </dialog>
    </>
  );
}
