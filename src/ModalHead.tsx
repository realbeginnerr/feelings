import { useText } from "./language";

// Carbon modal의 머리: 제목과 오른쪽 위 닫기 X(48×48, 아이콘 16).
export function ModalHead({
  title,
  id,
  onClose,
  disabled,
}: {
  title: string;
  id?: string;
  onClose: () => void;
  disabled?: boolean;
}) {
  const t = useText();
  return (
    <div className="modal-head">
      <h2 id={id}>{title}</h2>
      <button
        type="button"
        className="modal-close"
        aria-label={t("닫기", "Close")}
        disabled={disabled}
        onClick={onClose}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
    </div>
  );
}
