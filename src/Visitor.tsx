import { useEffect, useRef, useState } from "react";
import { createRound, searchQuotes, type Quote, type Tag } from "./domain";
import { useText, type Language } from "./language";
import { useHideOnScroll } from "./useHideOnScroll";
import { koTranslations } from "./translations";
import { Dialog } from "./Dialog";
import { SearchField } from "./SearchField";
import { splitSource, withPeriod } from "./sources";
import { routeHash, type Route } from "./navigation";
import {createReadingTracker} from './statistics';
import {useQuoteExposure} from './useQuoteExposure';
type Props = {
  quotes: Quote[];
  tags: Tag[];
  language: Language;
  route: Route;
  navigate: (route: Route, prepare?: () => void) => void;
  cheer?: boolean;
  onCheered?: () => void;
};
type Session = {
  ids: string[];
  selected: string[];
  random: boolean;
  fallback: boolean;
  round: number;
};
const pageSize = 20;
const CHEER_FIRST = "불안 없애는 문장:";
export function Visitor({
  quotes,
  tags,
  language,
  route,
  navigate,
  cheer,
  onCheered,
}: Props) {
  const t = useText(),
    [selected, setSelected] = useState<string[]>([]),
    [session, setSession] = useState<Session | null>(null),
    [manualLink, setManualLink] = useState(""),
    [toast, setToast] = useState(""),
    [searchPosition, setSearchPosition] = useState({ query: "", page: 1 });
  const cards = useRef<HTMLElement | null>(null);
  const tracker=useRef<ReturnType<typeof createReadingTracker>|null>(null);
  const publicQuotes = quotes
    .filter((q) => q.status === "published" && q.copyrightStatus === "approved")
    .map((q) =>
      q.translationKo || !koTranslations[q.id]
        ? q
        : { ...q, translationKo: koTranslations[q.id] },
    );
  // 한글 화면에서 한글이 없는 원문은 한국어 번역을 문장 자리에 대신 보여 준다.
  function shown(q: Quote) {
    const korean =
      language === "ko" &&
      !!q.translationKo &&
      !/[가-힣]/.test(q.originalText);
    return {
      korean,
      text: withPeriod(
        korean ? q.translationKo : splitSource(q.originalText).text,
      ),
      lang: korean ? "ko" : q.originalLanguage || undefined,
    };
  }
  const active = tags
    .filter((t) => t.isActive)
    .sort((a, b) => (a.popularityRank??Number.MAX_SAFE_INTEGER)-(b.popularityRank??Number.MAX_SAFE_INTEGER)||tagName(a).localeCompare(tagName(b), language));
  const ordered = (session?.ids || [])
    .map((id) => publicQuotes.find((q) => q.id === id))
    .filter((q): q is Quote => !!q);
  const viewing = route.page === "viewer",
    detail = route.page === "detail",
    searching = route.page === "search";
  const query = searching ? (route.id || "").trim() : "";
  const found = searching ? searchQuotes(publicQuotes, tags, query) : [];
  const searchPages = Math.max(1, Math.ceil(found.length / pageSize));
  const searchPage =
    searchPosition.query === query
      ? Math.min(searchPosition.page, searchPages)
      : 1;
  function turnSearchPage(page: number) {
    setSearchPosition({ query, page });
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  const detailQuote = detail
    ? publicQuotes.find((q) => q.id === route.id)
    : undefined;
  useEffect(()=>{if(detail&&!tracker.current)tracker.current=createReadingTracker()},[detail]);
  useEffect(()=>()=>tracker.current?.dispose(),[]);
  useQuoteExposure(cards,route.page+':'+(session?.ids.join(',')||route.id||''),id=>{if(!tracker.current)tracker.current=createReadingTracker();tracker.current.view(id)});
  const toolbarClass = useHideOnScroll()
    ? "viewer-toolbar hidden"
    : "viewer-toolbar";
  const searchField = (
    <SearchField
      query={query}
      onSearch={(next) => navigate({ page: "search", id: next })}
    />
  );
  function tagName(tag: Tag) {
    return language === "en" ? tag.nameEn || tag.nameKo : tag.nameKo;
  }
  function toggle(id: string, list: string[], set: (ids: string[]) => void) {
    set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }
  // first는 맨 앞에 보여 줄 문장의 id다.
  function begin(
    ids = selected,
    random = false,
    repeat = false,
    first?: string,
  ) {
    const valid = ids.filter((id) =>
      tags.some((t) => t.id === id && t.isActive),
    );
    if (!random && !valid.length) return;
    if(!repeat){tracker.current?.dispose();tracker.current=createReadingTracker();if(!random)tracker.current.selection(valid);}
    const result = createRound(
      publicQuotes,
      tags,
      valid,
      random,
      repeat ? ordered.at(-1)?.id : undefined,
    );
    const round = result.quotes.map((q) => q.id);
    navigate({ page: "viewer" }, () => {
      setSelected(valid);
      setSession({
        ids: first ? [first, ...round.filter((id) => id !== first)] : round,
        selected: valid,
        random,
        fallback: result.fallback,
        round: repeat ? (session?.round || 1) + 1 : 1,
      });
    });
    if (repeat)
      setToast(
        t(
          "새로운 순서로 문장을 이어서 만나요.",
          "A new round of reading begins.",
        ),
      );
  }
  // Step3에서 넘어오면 '불안, 두려움' 카드를 고른 것과 같이 바로 문장을 연다.
  // 첫 카드는 항상 CHEER_FIRST로 시작하는 문장이다(관리자에서 앞 문구를 고치면 여기도 고친다).
  useEffect(() => {
    if (!cheer) return;
    onCheered?.();
    // 화면 전환은 렌더가 끝난 뒤에 해야 한다.
    const first = publicQuotes.find((q) =>
      q.originalText.startsWith(CHEER_FIRST),
    )?.id;
    queueMicrotask(() => begin(["category-anxiety"], false, false, first));
  }, [cheer]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (!detail) return;
    const previous = document.title;
    document.title = detailQuote
      ? `${detailQuote.originalText.slice(0, 60)} · 칠은영쌤이필요해`
      : t(
          "문장을 찾을 수 없어요 · 칠은영쌤이필요해",
          "Quote unavailable · 칠은영쌤이필요해",
        );
    return () => {
      document.title = previous;
    };
  }, [detail, detailQuote, language]);
  async function share(q: Quote) {
    const base = new URL(import.meta.env.BASE_URL, location.origin);
    base.hash = "/quotes/" + encodeURIComponent(q.id);
    const url = base.href;
    try {
      if (!navigator.clipboard?.writeText) throw Error("clipboard unavailable");
      // 링크만 보내면 무슨 문장인지 알 수 없어, 앞부분(공백 포함 최대 50자)을 함께 담는다.
      const chars = Array.from(
        shown(q).text.replace(/\s+/g, " "),
      );
      const excerpt =
        chars.length > 50
          ? chars.slice(0, 49).join("").trimEnd() + "…"
          : chars.join("");
      await navigator.clipboard.writeText(excerpt + "\n" + url);
      setToast(t("문장 링크를 복사했어요.", "Quote link copied."));
    } catch {
      setManualLink(url);
    }
  }
  function chips(ids: string[], set: (ids: string[]) => void) {
    return (
      <div className="tag-grid">
        {active.map((tag) => (
          <button
            type="button"
            key={tag.id}
            className={"chip " + (ids.includes(tag.id) ? "selected" : "")}
            aria-pressed={ids.includes(tag.id)}
            onClick={() => toggle(tag.id, ids, set)}
          >
            {tagName(tag)}
            {ids.includes(tag.id) && <span aria-hidden="true">✓</span>}
          </button>
        ))}
      </div>
    );
  }
  function quoteBody(q: Quote, href?: string) {
    const translation = language === "en" ? q.translationEn : q.translationKo;
    const found = splitSource(q.originalText),
      // 저자 칸에 이미 같은 이름이 있으면 한 번만 보여 준다.
      source = [...new Set([q.author, q.sourceTitle, found.source])]
        .filter(Boolean)
        .join(" · "),
      url = q.sourceUrl || found.url,
      { korean, text, lang } = shown(q);
    return (
      <>
        <p className="quote-text" lang={lang}>
          {href ? (
            <a className="quote-link" href={href}>
              {text}
            </a>
          ) : (
            text
          )}
        </p>
        {!korean && translation && translation !== q.originalText && (
          <p className="translation" lang={language}>
            {translation}
          </p>
        )}
        {source && <p className="source">{source}</p>}
        {/^https?:\/\//.test(url) && (
          <a
            className="text-button"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("출처 보기 ↗", "View source ↗")}
          </a>
        )}
      </>
    );
  }
  // 글자 대신 공유(종이비행기) 아이콘만 보인다. 누르면 문장 링크를 복사한다.
  function shareButton(q: Quote) {
    const label = t("이 문장의 링크 복사", "Copy a link to this quote");
    return (
      <button
        type="button"
        className="share-button"
        aria-label={label}
        title={label}
        onClick={() => void share(q)}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M14.5 1.5L1.5 6.5l5 3 3 5 5-13zM6.5 9.5l8-8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    );
  }
  function emotionLabels(q: Quote) {
    return (
      <div className="small-tags">
        {q.emotionTagIds
          .map((id) => active.find((t) => t.id === id))
          .filter((tag): tag is Tag => !!tag)
          .map((tag) => (
            <span key={tag.id}>{tagName(tag)}</span>
          ))}
      </div>
    );
  }
  const sessionTags = (session?.selected || [])
    .map((id) => active.find((t) => t.id === id))
    .filter((tag): tag is Tag => !!tag);
  return (
    <>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      {viewing ? (
        <>
          <div className={toolbarClass}>
            <div className="viewer-toolbar-inner">
              <button
                className="text-button"
                onClick={() => navigate({ page: "sentences" })}
              >
                {t("← 감정 다시 선택", "← Back to emotions")}
              </button>
            </div>
          </div>
          <div className="session-summary">
            <div className="small-tags">
              {session?.random ? (
                <span>{t("랜덤 탐색", "Random discovery")}</span>
              ) : (
                sessionTags.map((tag) => (
                  <span key={tag.id}>{tagName(tag)}</span>
                ))
              )}
            </div>
            {session && session.round > 1 && (
              <span className="muted">
                {t("새로운 순서", "New round")} {session.round}
              </span>
            )}
          </div>
          {session?.fallback && (
            <p className="message">
              {t(
                "정확히 일치하는 문장이 없어 관련된 감정의 문장을 골랐어요.",
                "No exact matches yet. Here are quotes connected to related emotions.",
              )}
            </p>
          )}
          {!session ? (
            <main className="empty">
              <h1>
                {t(
                  "새로운 문장 탐색을 시작해 보세요.",
                  "Start a new reading session.",
                )}
              </h1>
              <button
                className="primary"
                onClick={() => navigate({ page: "sentences" })}
              >
                {t("감정 선택하기", "Choose emotions")}
              </button>
            </main>
          ) : !ordered.length ? (
            <main className="empty">
              <h1>
                {t("아직 어울리는 문장이 없어요.", "No matching quotes yet.")}
              </h1>
              <p>
                {t(
                  "다른 감정을 골라 다시 만나볼까요?",
                  "Try another emotion or explore at random.",
                )}
              </p>
              <div className="empty-actions">
                <button
                  className="primary"
                  onClick={() => navigate({ page: "sentences" })}
                >
                  {t("다른 감정 선택", "Choose other emotions")}
                </button>
                <button
                  className="secondary"
                  disabled={!publicQuotes.length}
                  onClick={() => begin([], true)}
                >
                  {t("랜덤 문장 보기", "Explore at random")}
                </button>
              </div>
            </main>
          ) : (
            <main className="reading" ref={cards}>
              {/* 화면 낭독기에 어느 화면인지 알린다. */}
              <h1 className="sr-only">{t("문장 읽기", "Reading quotes")}</h1>
              {ordered.map((q, i) => (
                <article
                  className="quote-page"
                  key={q.id}
                  id={"quote-" + q.id}
                  data-quote-id={q.id}
                >
                  <div className="reading-top">{shareButton(q)}</div>
                  <div className="quote-body">{quoteBody(q)}</div>
                  <div className="reading-bottom">{emotionLabels(q)}</div>
                </article>
              ))}
              <div className="next-round">
                <p className="muted">
                  {t("모든 문장을 다 읽었어요.", "You have read every quote.")}
                </p>
                <button
                  className="primary"
                  onClick={() => begin(session.selected, session.random, true)}
                >
                  {t("새 순서로 계속 읽기", "Continue in a new order")}{" "}
                  <span>↓</span>
                </button>
              </div>
            </main>
          )}
        </>
      ) : searching ? (
        <>
          <div className={toolbarClass}>
            <div className="viewer-toolbar-inner">
              <button
                className="text-button"
                onClick={() => navigate({ page: "sentences" })}
              >
                {t("← 감정 선택하기", "← Choose emotions")}
              </button>
              <span aria-live="polite">
                {`${found.length}${t("개의 문장", " quotes")}`}
              </span>
            </div>
          </div>
          {found.length ? (
            <main className="result-list">
              <h1 className="list-heading">
                {t(`‘${query}’ 검색 결과`, `Results for “${query}”`)}
              </h1>
              {searchField}
              {found
                .slice((searchPage - 1) * pageSize, searchPage * pageSize)
                .map((q) => (
                  <article className="result-item" key={q.id}>
                    <div
                      className="result-open"
                      onClick={(e) => {
                        const link = (e.target as HTMLElement).closest("a");
                        // 출처 링크는 원래 주소를 열고, 나머지 글은 문장 화면을 연다.
                        if (link && !link.matches(".quote-link")) return;
                        e.preventDefault();
                        navigate({ page: "detail", id: q.id });
                      }}
                    >
                      {quoteBody(q, routeHash({ page: "detail", id: q.id }))}
                      {emotionLabels(q)}
                    </div>
                  </article>
                ))}
              {searchPages > 1 && (
                <nav
                  className="pagination"
                  aria-label={t("검색 결과 페이지", "Search result pages")}
                >
                  <button
                    className="secondary"
                    disabled={searchPage === 1}
                    onClick={() => turnSearchPage(searchPage - 1)}
                  >
                    {t("이전", "Previous")}
                  </button>
                  <span>
                    {searchPage} / {searchPages}
                  </span>
                  <button
                    className="secondary"
                    disabled={searchPage === searchPages}
                    onClick={() => turnSearchPage(searchPage + 1)}
                  >
                    {t("다음", "Next")}
                  </button>
                </nav>
              )}
            </main>
          ) : (
            <main className="empty">
              <h1>
                {query
                  ? t(
                      `‘${query}’에 맞는 문장이 없어요.`,
                      `No quotes match “${query}”.`,
                    )
                  : t("검색어를 입력해 주세요.", "Enter a search term.")}
              </h1>
              <p>
                {t(
                  "다른 단어나 감정 이름으로 찾아보세요.",
                  "Try another word or an emotion name.",
                )}
              </p>
              {searchField}
              <button
                className="primary"
                onClick={() => navigate({ page: "sentences" })}
              >
                {t("감정 선택하기", "Choose emotions")}
              </button>
            </main>
          )}
        </>
      ) : detail ? (
        <>
          <div className={toolbarClass}>
            <div className="viewer-toolbar-inner">
              <button
                className="text-button"
                onClick={() => navigate({ page: "sentences" })}
              >
                {t("← 감정 선택하기", "← Choose emotions")}
              </button>
            </div>
          </div>
          {detailQuote ? (
            <main className="reading quote-detail" ref={cards}>
              <article className="quote-page" data-quote-id={detailQuote.id}>
                <div className="reading-top">{shareButton(detailQuote)}</div>
                <div className="quote-body">{quoteBody(detailQuote)}</div>
                <div className="reading-bottom">
                  {emotionLabels(detailQuote)}
                </div>
              </article>
            </main>
          ) : (
            <main className="empty">
              <h1>
                {t("문장을 찾을 수 없어요.", "This quote is unavailable.")}
              </h1>
              <p>
                {t(
                  "삭제되었거나 비공개인 문장이에요.",
                  "It may have been removed or made private.",
                )}
              </p>
              <button
                className="primary"
                onClick={() => navigate({ page: "sentences" })}
              >
                {t("다른 문장 만나기", "Discover other quotes")}
              </button>
            </main>
          )}
        </>
      ) : (
        <main>
          <section className="hero">
            <h1>
              {t(
                "지금 어떤 감정을 느끼고 있나요?",
                "How are you feeling right now?",
              )}
            </h1>
            <p className="intro" id="feel-label">
              {t(
                "지금 감정에 가까운 단어들을 골라 주세요. 여러 개를 선택해도 괜찮아요.",
                "Choose the words closest to how you feel. You can choose more than one.",
              )}
            </p>
            {searchField}
          </section>
          <section className="selection" aria-labelledby="feel-label">
            {chips(selected, setSelected)}
            {!active.length && (
              <p className="muted">
                {t(
                  "아직 등록된 감정이 없어요. 관리자가 첫 문장을 준비하고 있어요.",
                  "The first emotions and quotes are being prepared.",
                )}
              </p>
            )}
            <div className="selection-footer">
              <button
                className="primary"
                disabled={
                  !selected.some((id) => active.some((t) => t.id === id))
                }
                onClick={() => begin()}
              >
                {t("관련 문장 보기", "See related quotes")}
              </button>
            </div>
            <div className="random-entry">
              <button
                className="text-button"
                disabled={!publicQuotes.length}
                onClick={() => begin([], true)}
              >
                {t("랜덤 문장 보기", "Explore at random")}
              </button>
              {!publicQuotes.length && (
                <p className="muted">
                  {t(
                    "아직 공개된 문장이 없어요.",
                    "There are no public quotes yet.",
                  )}
                </p>
              )}
            </div>
          </section>
        </main>
      )}
      {manualLink && (
        <Dialog
          title={t("링크를 직접 복사해 주세요.", "Copy this link manually.")}
          onClose={() => setManualLink("")}
        >
          <label>
            {t("문장 링크", "Quote link")}
            <input
              readOnly
              value={manualLink}
              onFocus={(e) => e.target.select()}
              onClick={(e) => e.currentTarget.select()}
            />
          </label>
          <p className="muted">
            {t(
              "클립보드에 접근할 수 없어요. 위 주소를 선택해서 복사해 주세요.",
              "Clipboard access is unavailable. Select and copy the address above.",
            )}
          </p>
        </Dialog>
      )}
    </>
  );
}
