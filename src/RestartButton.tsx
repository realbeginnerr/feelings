import { useRef, useState } from "react";
import { Dialog } from "./Dialog";
import { useText } from "./language";

// 처음으로 돌아가면 진행한 것이 사라지므로 먼저 묻는다(Carbon transactional modal).
export function RestartButton({
  onPause,
  onConfirm,
}: {
  // 묻는 동안 멈추고, '취소'하면 부를 '이어 하기'를 돌려준다.
  onPause: () => () => void;
  onConfirm: () => void;
}) {
  const t = useText(),
    [asking, setAsking] = useState(false),
    resume = useRef(() => {});
  const label = t("처음으로", "Start over");
  function cancel() {
    setAsking(false);
    resume.current();
  }
  return (
    <>
      <button
        className="text-button"
        onClick={() => {
          resume.current = onPause();
          setAsking(true);
        }}
      >
        {label}
      </button>
      {asking && (
        <Dialog title={label} onClose={cancel} closeOutside={false} size="xs">
          <p>
            {t(
              "처음 화면으로 돌아갈 거예요. 지금까지 진행한 것은 사라져요.",
              "You will go back to the start. Your progress will be cleared.",
            )}
          </p>
          <div className="modal-actions">
            <button type="button" className="secondary" onClick={cancel}>
              {t("취소", "Cancel")}
            </button>
            <button
              type="button"
              className="primary"
              onClick={() => {
                setAsking(false);
                onConfirm();
              }}
            >
              {label}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
