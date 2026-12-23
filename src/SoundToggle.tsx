import { useText } from "./language";

export function SoundToggle({
  muted,
  onToggle,
}: {
  muted: boolean;
  onToggle: () => void;
}) {
  const t = useText();
  // 아이콘은 지금 상태를, 이름은 누르면 할 일을 알려 준다.
  const label = muted
    ? t("소리 켜기", "Sound on")
    : t("소리 끄기", "Sound off");
  return (
    <button
      className="sound-toggle"
      aria-label={label}
      title={label}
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
  );
}
