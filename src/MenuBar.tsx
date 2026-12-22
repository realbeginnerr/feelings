import { useText } from "./language";
import { routeHash, type Menu } from "./navigation";

export const menus: { page: Menu; ko: string; en: string }[] = [
  { page: "home", ko: "호흡", en: "Breathe" },
  { page: "senses", ko: "감각", en: "Senses" },
  { page: "cbt", ko: "CBT", en: "CBT" },
  { page: "sentences", ko: "문장", en: "Quotes" },
];

export function MenuBar({
  current,
  onSelect,
}: {
  current: Menu | null;
  onSelect: (page: Menu) => void;
}) {
  const t = useText();
  return (
    <nav className="header-menu" aria-label={t("서비스 메뉴", "Services")}>
      {menus.map((menu) => (
        <a
          key={menu.page}
          href={routeHash({ page: menu.page }) || "#"}
          aria-current={current === menu.page ? "page" : undefined}
          onClick={(e) => {
            // 새 탭으로 열기 같은 브라우저 동작은 그대로 둔다.
            if (e.ctrlKey || e.metaKey || e.shiftKey) return;
            e.preventDefault();
            onSelect(menu.page);
          }}
        >
          {t(menu.ko, menu.en)}
        </a>
      ))}
    </nav>
  );
}
