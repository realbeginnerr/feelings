import { useEffect } from "react";

// 다른 메뉴에 다녀와도 이어 하도록 진행 위치를 이 탭에만 잠깐 둔다. 탭을 닫으면 지워지고 어디에도 보내지 않는다.
const key = (step: string) => `counsel.progress.${step}`;

export function readProgress(step: string): number | null {
  try {
    const saved = sessionStorage.getItem(key(step));
    return saved === null ? null : Number(saved);
  } catch {
    return null;
  }
}

// position이 null이면(시작 전·마침·처음으로) 지운다.
export function useSaveProgress(step: string, position: number | null) {
  useEffect(() => {
    try {
      if (position === null) sessionStorage.removeItem(key(step));
      else sessionStorage.setItem(key(step), String(position));
    } catch {}
  }, [step, position]);
}
