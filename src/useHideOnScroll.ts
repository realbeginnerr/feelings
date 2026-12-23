import { useEffect, useState } from "react";

// 아래로 스크롤하면 true(숨김), 위로 스크롤하거나 맨 위에 있으면 false(표시).
export function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      // 손가락 떨림 같은 작은 움직임에는 바뀌지 않게 한다.
      if (Math.abs(y - last) < 8 && y > 64) return;
      setHidden(y > last && y > 64);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return hidden;
}
