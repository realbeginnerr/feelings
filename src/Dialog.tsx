import { useEffect, useRef, type ReactNode } from "react";
import { ModalHead } from "./ModalHead";
export function Dialog({
  title,
  onClose,
  closeOutside = true,
  size,
  children,
}: {
  title: string;
  // 짧은 확인·안내 팝업은 Carbon xs 크기를 쓴다.
  size?: "xs";
  onClose: () => void;
  // 행동이 필요한 팝업은 바깥을 눌러도 닫지 않는다(Carbon).
  closeOutside?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null),
    close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement,
      overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // 입력칸, 없으면 주 버튼, 그것도 없으면 닫기 버튼에 초점을 둔다.
    (
      ref.current?.querySelector<HTMLElement>("input") ||
      ref.current?.querySelector<HTMLElement>(".modal-actions .primary") ||
      ref.current?.querySelector<HTMLElement>(".modal-close")
    )?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close.current();
      }
      if (e.key === "Tab") {
        const items = Array.from(
          ref.current?.querySelectorAll<HTMLElement>(
            "button:not(:disabled),a[href],input,select,textarea",
          ) || [],
        );
        const first = items[0],
          last = items.at(-1);
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === ref.current)
        ) {
          e.preventDefault();
          last?.focus();
        } else if (
          !e.shiftKey &&
          (document.activeElement === last ||
            document.activeElement === ref.current)
        ) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (closeOutside && e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className={`modal emotion-dialog${size ? ` ${size}` : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        ref={ref}
        tabIndex={-1}
      >
        <ModalHead title={title} onClose={onClose} />
        {children}
      </section>
    </div>
  );
}
