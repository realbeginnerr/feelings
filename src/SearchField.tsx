import { useEffect, useState } from "react";
import { useText } from "./language";

export function SearchField({
  query,
  onSearch,
}: {
  query: string;
  onSearch: (query: string) => void;
}) {
  const t = useText(),
    [value, setValue] = useState(query);
  useEffect(() => setValue(query), [query]);
  return (
    <form
      className="site-search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const next = value.trim();
        if (next) onSearch(next);
      }}
    >
      <input
        type="search"
        value={value}
        maxLength={100}
        enterKeyHint="search"
        aria-label={t("문장 검색", "Search quotes")}
        placeholder={t("검색어를 입력해 주세요.", "Enter a search term.")}
        onChange={(e) => setValue(e.target.value)}
      />
      <button type="submit" aria-label={t("검색", "Search")}>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>
    </form>
  );
}
