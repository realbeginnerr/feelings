import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRound, searchQuotes, type Quote, type Tag } from "./domain";
import { useText, type Language } from "./language";
import { Dialog } from "./Dialog";
import { type Route } from "./navigation";
import {createReadingTracker} from './statistics';
import {useQuoteExposure} from './useQuoteExposure';
type Props = {
  quotes: Quote[];
  tags: Tag[];
  language: Language;
  route: Route;
  navigate: (route: Route, prepare?: () => void) => void;
};
type Session = {
  ids: string[];
  selected: string[];
  random: boolean;
  fallback: boolean;
  round: number;
};
const pageSize = 20;
export function Visitor({ quotes, tags, language, route, navigate }: Props) {
  const t = useText(),
    [selected, setSelected] = useState<string[]>([]),
    [session, setSession] = useState<Session | null>(null),
    [editing, setEditing] = useState(false),
    [draft, setDraft] = useState<string[]>([]),
    [manualLink, setManualLink] = useState(""),
    [toast, setToast] = useState(""),
    [index, setIndex] = useState(0),
    [listPage, setListPage] = useState(1),
    [searchPosition, setSearchPosition] = useState({ query: "", page: 1 });
  const restore = useRef<{ id?: string; y?: number } | null>(null),
    viewerY = useRef(0),
    previousPage = useRef(route.page),
    cards = useRef<HTMLElement | null>(null);
  const tracker=useRef<ReturnType<typeof createReadingTracker>|null>(null);
  const publicQuotes = quotes.filter(
    (q) => q.status === "published" && q.copyrightStatus === "approved",
  );
  const active = tags
    .filter((t) => t.isActive)
    .sort((a, b) => (a.popularityRank??Number.MAX_SAFE_INTEGER)-(b.popularityRank??Number.MAX_SAFE_INTEGER)||tagName(a).localeCompare(tagName(b), language));
  const ordered = (session?.ids || [])
    .map((id) => publicQuotes.find((q) => q.id === id))
    .filter((q): q is Quote => !!q);
  const viewing = route.page === "viewer",
    listing = route.page === "list",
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
  function tagName(tag: Tag) {
    return language === "en" ? tag.nameEn || tag.nameKo : tag.nameKo;
  }
  function toggle(id: string, list: string[], set: (ids: string[]) => void) {
    set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }
  function begin(ids = selected, random = false, repeat = false) {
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
    navigate({ page: "viewer" }, () => {
      setSelected(valid);
      setSession({
        ids: result.quotes.map((q) => q.id),
        selected: valid,
        random,
        fallback: result.fallback,
        round: repeat ? (session?.round || 1) + 1 : 1,
      });
      setIndex(0);
      setListPage(1);
      setEditing(false);
      restore.current = null;
    });
    if (repeat)
      setToast(
        t(
          "새로운 순서로 문장을 이어서 만나요.",
          "A new round of reading begins.",
        ),
      );
  }
  function openList() {
    viewerY.current = window.scrollY;
    setListPage(Math.floor(index / pageSize) + 1);
    navigate({ page: "list" });
  }
  function resume(id?: string) {
    restore.current = id ? { id } : { y: viewerY.current };
    navigate({ page: "viewer" });
  }
  useLayoutEffect(() => {
    const previous = previousPage.current;
    previousPage.current = route.page;
    if (!viewing) return;
    const target =
      restore.current || (previous === "list" ? { y: viewerY.current } : null);
    if (!target) return;
    restore.current = null;
    if (target.id)
      document
        .getElementById("quote-" + target.id)
        ?.scrollIntoView?.({ block: "start", behavior: "instant" });
    else window.scrollTo({ top: target.y || 0, left: 0, behavior: "instant" });
  }, [route.page]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (
      !viewing ||
      !cards.current ||
      typeof IntersectionObserver === "undefined"
    )
      return;
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          visible.set(
            (entry.target as HTMLElement).dataset.quoteId || "",
            entry.isIntersecting ? entry.intersectionRatio : 0,
          );
        const best = [...visible].sort((a, b) => b[1] - a[1])[0];
        if (best?.[1] > 0) {
          const position = ordered.findIndex((q) => q.id === best[0]);
          if (position >= 0) setIndex(position);
        }
      },
      { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] },
    );
    cards.current
      .querySelectorAll("[data-quote-id]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [viewing, session?.ids, quotes]);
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
      await navigator.clipboard.writeText(url);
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
  function quoteBody(q: Quote) {
    const translation = language === "en" ? q.translationEn : q.translationKo;
    return (
      <>
        <p className="quote-text" lang={q.originalLanguage || undefined}>
          {q.originalText}
        </p>
        {translation && translation !== q.originalText && (
          <p className="translation" lang={language}>
            {translation}
          </p>
        )}
        {(q.author || q.sourceTitle) && (
          <p className="source">
            {[q.author, q.sourceTitle].filter(Boolean).join(" · ")}
          </p>
        )}
        {/^https?:\/\//.test(q.sourceUrl) && (
          <a
            className="text-button"
            href={q.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("출처 보기 ↗", "View source ↗")}
          </a>
        )}
      </>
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
      {viewing || listing ? (
        <>
          <div className="viewer-toolbar">
            <div className="viewer-toolbar-inner">
              <button
                className="text-button"
                onClick={() => navigate({ page: "sentences" })}
              >
                {t("← 감정 다시 선택", "← Back to emotions")}
              </button>
              <div className="toolbar-actions">
                <button
                  className="text-button"
                  onClick={() => {
                    setDraft(session?.selected || selected);
                    setEditing(true);
                  }}
                >
                  {t("감정 변경", "Change emotions")}
                </button>
                {ordered.length > 0 && (
                  <button
                    className="text-button"
                    onClick={() => (listing ? resume() : openList())}
                  >
                    {listing
                      ? t("문장 뷰어로 돌아가기", "Back to reading")
                      : t("전체 목록", "All results")}
                  </button>
                )}
                <span aria-live="polite">
                  {listing
                    ? `${ordered.length}${t("개의 문장", " quotes")}`
                    : `${ordered.length ? Math.min(index + 1, ordered.length) : 0} / ${ordered.length}`}
                </span>
              </div>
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
                  onClick={() => {
                    setDraft(selected);
                    setEditing(true);
                  }}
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
          ) : listing ? (
            <main className="result-list">
              <h1 className="list-heading">
                {t("지금 마음에 닿는 문장들", "Words for this moment")}
              </h1>
              {ordered
                .slice((listPage - 1) * pageSize, listPage * pageSize)
                .map((q, i) => (
                  <article className="result-item" key={q.id}>
                    <span className="quote-number">
                      {String((listPage - 1) * pageSize + i + 1).padStart(
                        2,
                        "0",
                      )}
                    </span>
                    <div>
                      {quoteBody(q)}
                      {emotionLabels(q)}
                      <div className="result-actions">
                        <button
                          className="text-button"
                          onClick={() => resume(q.id)}
                        >
                          {t("이 문장 읽기", "Read this quote")}
                        </button>
                        <button
                          className="text-button"
                          onClick={() => void share(q)}
                        >
                          {t("링크 복사", "Copy link")}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              {ordered.length > pageSize && (
                <nav
                  className="pagination"
                  aria-label={t("문장 목록 페이지", "Quote list pages")}
                >
                  <button
                    className="secondary"
                    disabled={listPage === 1}
                    onClick={() => {
                      setListPage((p) => p - 1);
                      window.scrollTo({ top: 0, behavior: "instant" });
                    }}
                  >
                    {t("이전", "Previous")}
                  </button>
                  <span>
                    {listPage} / {Math.ceil(ordered.length / pageSize)}
                  </span>
                  <button
                    className="secondary"
                    disabled={listPage >= Math.ceil(ordered.length / pageSize)}
                    onClick={() => {
                      setListPage((p) => p + 1);
                      window.scrollTo({ top: 0, behavior: "instant" });
                    }}
                  >
                    {t("다음", "Next")}
                  </button>
                </nav>
              )}
            </main>
          ) : (
            <main className="reading" ref={cards}>
              {ordered.map((q, i) => (
                <article
                  className="quote-page"
                  key={q.id}
                  id={"quote-" + q.id}
                  data-quote-id={q.id}
                >
                  <div className="quote-number">
                    {String(i + 1).padStart(2, "0")}{" "}
                    <span>/ {String(ordered.length).padStart(2, "0")}</span>
                  </div>
                  <div>{quoteBody(q)}</div>
                  <div className="reading-bottom">
                    {emotionLabels(q)}
                    <button
                      className="text-button"
                      onClick={() => void share(q)}
                      aria-label={t(
                        "이 문장의 링크 복사",
                        "Copy a link to this quote",
                      )}
                    >
                      {t("링크 복사 ↗", "Copy link ↗")}
                    </button>
                  </div>
                </article>
              ))}
              <div className="next-round">
                <p className="muted">
                  {t(
                    "모든 문장을 만났어요. 새로운 순서로 이어서 읽을까요?",
                    "You have read every quote. Continue in a fresh order?",
                  )}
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
          <div className="viewer-toolbar">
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
              {found
                .slice((searchPage - 1) * pageSize, searchPage * pageSize)
                .map((q, i) => (
                  <article className="result-item" key={q.id}>
                    <span className="quote-number">
                      {String((searchPage - 1) * pageSize + i + 1).padStart(
                        2,
                        "0",
                      )}
                    </span>
                    <div>
                      {quoteBody(q)}
                      {emotionLabels(q)}
                      <div className="result-actions">
                        <button
                          className="text-button"
                          onClick={() =>
                            navigate({ page: "detail", id: q.id })
                          }
                        >
                          {t("이 문장 읽기", "Read this quote")}
                        </button>
                        <button
                          className="text-button"
                          onClick={() => void share(q)}
                        >
                          {t("링크 복사", "Copy link")}
                        </button>
                      </div>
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
          <div className="viewer-toolbar">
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
            <main className="reading" ref={cards}>
              <article className="quote-page" data-quote-id={detailQuote.id}>
                <div className="quote-number">
                  {t(
                    "당신의 마음에, 한 문장.",
                    "A little space for your mind.",
                  )}
                </div>
                <div>{quoteBody(detailQuote)}</div>
                <div className="reading-bottom">
                  {emotionLabels(detailQuote)}
                  <button
                    className="text-button"
                    onClick={() => void share(detailQuote)}
                  >
                    {t("링크 복사 ↗", "Copy link ↗")}
                  </button>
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
            <p className="intro">
              {t("잠시 마음을 들여다봐요.", "Take a moment to look within.")}
              <br />
              {t(
                "지금의 당신에게 어울리는 문장을 함께 찾아볼게요.",
                "Let’s find the words that meet you where you are.",
              )}
            </p>
          </section>
          <section className="selection" aria-labelledby="feel-label">
            <div className="section-heading">
              <h2 id="feel-label">
                {t(
                  "지금 감정에 가까운 단어들을 골라 주세요.",
                  "Choose the words closest to how you feel.",
                )}
              </h2>
              <span className="muted">
                {t(
                  "여러 개를 선택해도 괜찮아요.",
                  "You can choose more than one.",
                )}
              </span>
            </div>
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
              <span className="muted" aria-live="polite">
                {selected.length
                  ? `${selected.length}${t("개의 감정을 골랐어요.", " emotions selected.")}`
                  : t(
                      "천천히, 지금의 마음을 골라 보세요.",
                      "Take your time. There is no right answer.",
                    )}
              </span>
              <button
                className="primary"
                disabled={
                  !selected.some((id) => active.some((t) => t.id === id))
                }
                onClick={() => begin()}
              >
                {t("나에게 맞는 문장 만나기", "Find words for me")}{" "}
                <span>↗</span>
              </button>
            </div>
            <div className="random-entry">
              <button
                className="text-button"
                disabled={!publicQuotes.length}
                onClick={() => begin([], true)}
              >
                {t(
                  "감정을 고르기 어렵다면, 랜덤 문장 보기 ↗",
                  "Not sure how you feel? Explore at random ↗",
                )}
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
          <section className="closing">
            <span>
              {t("마음을 위한 작은 여백", "A little space for your mind")}
            </span>
            <p>
              {t("정답을 찾기보다,", "Less about finding answers,")}
              <br />
              {t("내 마음을 알아가는 시간.", "more about finding yourself.")}
            </p>
          </section>
        </main>
      )}
      {editing && (
        <Dialog
          title={t("지금의 감정 바꾸기", "Change how you feel")}
          onClose={() => setEditing(false)}
        >
          <p className="muted">
            {t(
              "적용하기 전까지 읽던 문장과 위치는 유지돼요.",
              "Your current reading position stays until you apply changes.",
            )}
          </p>
          {chips(draft, setDraft)}
          <div className="modal-actions">
            <button className="secondary" onClick={() => setEditing(false)}>
              {t("취소", "Cancel")}
            </button>
            <button
              className="primary"
              disabled={!draft.some((id) => active.some((t) => t.id === id))}
              onClick={() => begin(draft)}
            >
              {t("적용", "Apply")}
            </button>
          </div>
        </Dialog>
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
          <button className="secondary" onClick={() => setManualLink("")}>
            {t("닫기", "Close")}
          </button>
        </Dialog>
      )}
    </>
  );
}
