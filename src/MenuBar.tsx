import { useText } from "./language";
import { routeHash, type Menu } from "./navigation";

export const menus: { page: Menu; ko: string; en: string }[] = [
  { page: "home", ko: "Step1", en: "Step1" },
  { page: "senses", ko: "Step2", en: "Step2" },
  { page: "cbt", ko: "Step3", en: "Step3" },
  { page: "sentences", ko: "응원 문구", en: "Encouragement" },
  { page: "about", ko: "서비스 소개", en: "About" },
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
